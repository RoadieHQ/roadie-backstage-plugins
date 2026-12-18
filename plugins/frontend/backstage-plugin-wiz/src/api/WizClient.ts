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
import { WizAPI, WizEntityAnnotations } from './WizAPI';
import { DiscoveryApi, FetchApi } from '@backstage/core-plugin-api';

export type Options = {
  discoveryApi: DiscoveryApi;
  fetchApi: FetchApi;
};

export class WizClient implements WizAPI {
  private readonly discoveryApi: DiscoveryApi;
  private fetchApi: FetchApi;

  constructor(options: Options) {
    this.discoveryApi = options.discoveryApi;
    this.fetchApi = options.fetchApi;
  }

  async fetchIssuesForProject(projectId: string): Promise<any> {
    return this.fetchIssues(`/wiz-issues/${encodeURIComponent(projectId)}`);
  }

  async fetchIssuesForEntity(annotations: WizEntityAnnotations): Promise<any> {
    const { projectId, assetId, externalAssetId, repositoryExternalId } =
      annotations;
    // Only a project id: keep using the original route, which also works
    // against older versions of the Wiz backend plugin.
    if (projectId && !assetId && !externalAssetId && !repositoryExternalId) {
      return this.fetchIssuesForProject(projectId);
    }

    const query = new URLSearchParams();
    Object.entries(annotations).forEach(([key, value]) => {
      if (value) {
        query.set(key, value);
      }
    });
    return this.fetchIssues(`/wiz-issues?${query.toString()}`);
  }

  private async fetchIssues(path: string): Promise<any> {
    const baseUrl = await this.discoveryApi.getBaseUrl('wiz');

    try {
      const response = await this.fetchApi.fetch(`${baseUrl}${path}`);

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(`${errorData.error}`);
      }

      const payload = await response.json();

      if (payload.error) {
        throw new Error(`${payload.error}`);
      }
      return payload.data.issues.nodes;
    } catch (error: any) {
      throw new Error(`${error.message}`);
    }
  }
}
