/*
 * Copyright 2024 Larder Software Limited
 *
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */
import fetch from 'node-fetch';
import { Config } from '@backstage/config';

export type WizEntityAnnotations = {
  projectId?: string;
  assetId?: string;
  externalAssetId?: string;
  repositoryExternalId?: string;
};

export class WizClient {
  private clientId: string;
  private clientSecret: string;
  private tokenUrl: string;
  private wizAPIUrl: string;
  private accessToken: string | null = null;
  private refreshToken: string | null = null;
  private tokenExpiresAt: number | null = null;

  constructor(config: Config) {
    this.clientId = config.getOptionalString('wiz.clientId') ?? 'clientId';
    this.clientSecret =
      config.getOptionalString('wiz.clientSecret') ?? 'clientSecret';
    this.tokenUrl = config.getOptionalString('wiz.tokenUrl') ?? 'tokenUrl';
    this.wizAPIUrl = config.getOptionalString('wiz.wizAPIUrl') ?? 'wizAPIUrl';
  }

  async fetchAccessToken() {
    const params = new URLSearchParams();
    params.append('client_id', this.clientId);
    params.append('client_secret', this.clientSecret);
    params.append('grant_type', 'client_credentials');
    params.append('audience', 'wiz-api');

    const response = await fetch(this.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params,
    });

    if (!response.ok) {
      throw new Error(`${response.status}:${response.statusText}`);
    }

    const data = await response.json();
    this.accessToken = data.access_token;
    this.refreshToken = data.refresh_token;
    this.tokenExpiresAt = Date.now() + data.expires_in * 1000;
  }

  async refreshAccessToken() {
    if (!this.refreshToken) {
      throw new Error('Refresh token not available');
    }

    const params = new URLSearchParams();
    params.append('client_id', this.clientId);
    params.append('client_secret', this.clientSecret);
    params.append('refresh_token', this.refreshToken);
    params.append('grant_type', 'client_credentials');
    params.append('audience', 'wiz-api');

    const response = await fetch(this.tokenUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
      },
      body: params,
    });

    if (!response.ok) {
      throw new Error(`Failed to refresh access token: ${response.statusText}`);
    }

    const data = await response.json();
    this.accessToken = data.access_token;
    this.refreshToken = data.refresh_token;
    this.tokenExpiresAt = Date.now() + data.expires_in * 1000;
  }

  async ensureValidToken() {
    if (
      !this.accessToken ||
      (this.tokenExpiresAt && Date.now() >= this.tokenExpiresAt)
    ) {
      await this.refreshAccessToken();
    }
  }

  async getIssues(filterBy: Record<string, unknown>) {
    try {
      await this.ensureValidToken();

      const query = `
    query IssuesTable($filterBy: IssueFilters, $first: Int, $after: String, $orderBy: IssueOrder) {
      issues: issuesV2(filterBy: $filterBy, first: $first, after: $after, orderBy: $orderBy) {
        nodes {
          id
          sourceRule {
            __typename
            ... on Control {
              id
              name
              controlDescription: description
              securitySubCategories {
                title
                category {
                  name
                  framework {
                    name
                  }
                }
              }
              risks
            }
          }
          createdAt
          updatedAt
          type
          resolvedAt
          status
          severity
          entitySnapshot {
            id
            type
            name
            status
            createdAt
          }
        }
        pageInfo {
          hasNextPage
          endCursor
        }
      }
    }
  `;

      const options = {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${this.accessToken}`,
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          query,
          variables: {
            first: 500,
            filterBy,
            orderBy: { direction: 'DESC', field: 'CREATED_AT' },
          },
        }),
      };

      const response = await fetch(this.wizAPIUrl, options);

      if (!response.ok) {
        const errorMessage = `${response.status} ${response.statusText}`;
        const errorBody = await response.json().catch(() => null);

        throw new Error(
          errorBody?.errors[0].message
            ? `${errorBody.errors[0].message}`
            : errorMessage,
        );
      }
      return response.json();
    } catch (error: any) {
      throw new Error(
        error.message || 'An error occurred while fetching project issues.',
      );
    }
  }

  async getIssuesForProject(projectId: string) {
    return this.getIssues({ project: [projectId] });
  }

  /**
   * Runs a Wiz GraphQL resource lookup and returns the matching resources.
   */
  private async lookupResources(
    field: 'cloudResources' | 'versionControlResources',
    filterType: 'CloudResourceFilters' | 'VersionControlResourceFilters',
    filterBy: Record<string, unknown>,
  ): Promise<Array<{ id: string; name: string }>> {
    await this.ensureValidToken();

    const query = `
      query ResourceIds($filterBy: ${filterType}, $first: Int) {
        ${field}(filterBy: $filterBy, first: $first) {
          nodes {
            id
            name
          }
        }
      }
    `;

    const response = await fetch(this.wizAPIUrl, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.accessToken}`,
        Accept: 'application/json',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ query, variables: { first: 500, filterBy } }),
    });

    const body = await response.json().catch(() => null);
    if (!response.ok || body?.errors) {
      throw new Error(
        body?.errors?.[0]?.message ??
          `${response.status} ${response.statusText}`,
      );
    }
    return body.data[field].nodes;
  }

  /**
   * Returns issues related to a single Wiz entity annotation. When several
   * annotations are given, the most specific one wins:
   * assetId > externalAssetId > repositoryExternalId > projectId.
   *
   * Returns `undefined` when none of the annotations is given.
   */
  async getIssuesForEntity(annotations: WizEntityAnnotations) {
    const { assetId, externalAssetId, repositoryExternalId, projectId } =
      annotations;

    let entityIds: string[];
    if (assetId) {
      entityIds = [assetId];
    } else if (externalAssetId) {
      const resources = await this.lookupResources(
        'cloudResources',
        'CloudResourceFilters',
        { providerUniqueId: [externalAssetId] },
      );
      entityIds = resources.map(resource => resource.id);
    } else if (repositoryExternalId) {
      // `search` is a substring match, so keep exact repository matches only.
      const repositoryName = repositoryExternalId.toLowerCase();
      const repositories = await this.lookupResources(
        'versionControlResources',
        'VersionControlResourceFilters',
        { search: repositoryExternalId, type: ['REPOSITORY'] },
      );
      entityIds = repositories
        .filter(repo => repo.name.toLowerCase() === repositoryName)
        .map(repo => repo.id);
    } else if (projectId) {
      return this.getIssuesForProject(projectId);
    } else {
      return undefined;
    }

    if (entityIds.length === 0) {
      // An empty `ids` filter would match every issue, so short-circuit.
      return { data: { issues: { nodes: [] } } };
    }
    return this.getIssues({ relatedEntity: { ids: entityIds } });
  }
}
