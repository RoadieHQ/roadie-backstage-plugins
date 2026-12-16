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
import { ConfigReader } from '@backstage/config';
import { WizClient } from './WizClient';

jest.mock('node-fetch');
const fetchMock = fetch as unknown as jest.Mock;

const jsonResponse = (body: unknown) => ({
  ok: true,
  status: 200,
  statusText: 'OK',
  json: async () => body,
});

const issuesResponse = jsonResponse({
  data: { issues: { nodes: [{ id: 'issue-1' }] } },
});

/** Variables of every GraphQL call made so far (token calls excluded). */
const graphqlCalls = () =>
  fetchMock.mock.calls
    .filter(([url]) => url === 'https://api.wiz.test/graphql')
    .map(([, options]) => {
      const { query, variables } = JSON.parse(options.body);
      return { query: query as string, variables };
    });

describe('WizClient', () => {
  let client: WizClient;

  beforeEach(() => {
    fetchMock.mockReset();
    client = new WizClient(
      new ConfigReader({
        wiz: {
          clientId: 'id',
          clientSecret: 'secret',
          tokenUrl: 'https://auth.wiz.test/token',
          wizAPIUrl: 'https://api.wiz.test/graphql',
        },
      }),
    );
    // Token request first, then whatever each test queues up.
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ access_token: 'token', expires_in: 3600 }),
    );
    return client.fetchAccessToken();
  });

  it('filters by project for a project id', async () => {
    fetchMock.mockResolvedValueOnce(issuesResponse);

    await client.getIssuesForEntity({ projectId: 'project-1' });

    expect(graphqlCalls()).toHaveLength(1);
    expect(graphqlCalls()[0].variables.filterBy).toEqual({
      project: ['project-1'],
    });
  });

  it('uses an asset id directly as the related entity id', async () => {
    fetchMock.mockResolvedValueOnce(issuesResponse);

    await client.getIssuesForEntity({ assetId: 'asset-1' });

    expect(graphqlCalls()).toHaveLength(1);
    expect(graphqlCalls()[0].variables.filterBy).toEqual({
      relatedEntity: { ids: ['asset-1'] },
    });
  });

  it('resolves an external asset id through cloud resources', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          data: { cloudResources: { nodes: [{ id: 'cloud-1', name: 'vm' }] } },
        }),
      )
      .mockResolvedValueOnce(issuesResponse);

    await client.getIssuesForEntity({ externalAssetId: 'arn:aws:vm' });

    const [lookup, issues] = graphqlCalls();
    expect(lookup.query).toContain('cloudResources');
    expect(lookup.variables.filterBy).toEqual({
      providerUniqueId: ['arn:aws:vm'],
    });
    expect(issues.variables.filterBy).toEqual({
      relatedEntity: { ids: ['cloud-1'] },
    });
  });

  it('resolves a repository to its exact match only', async () => {
    fetchMock
      .mockResolvedValueOnce(
        jsonResponse({
          data: {
            versionControlResources: {
              nodes: [
                { id: 'repo-1', name: 'My-Org/my-repo' },
                { id: 'repo-2', name: 'my-org/my-repo-other' },
              ],
            },
          },
        }),
      )
      .mockResolvedValueOnce(issuesResponse);

    await client.getIssuesForEntity({
      repositoryExternalId: 'my-org/my-repo',
    });

    const [lookup, issues] = graphqlCalls();
    expect(lookup.variables.filterBy).toEqual({
      search: 'my-org/my-repo',
      type: ['REPOSITORY'],
    });
    expect(issues.variables.filterBy).toEqual({
      relatedEntity: { ids: ['repo-1'] },
    });
  });

  it('returns no issues, without querying, when nothing resolves', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ data: { versionControlResources: { nodes: [] } } }),
    );

    const result = await client.getIssuesForEntity({
      repositoryExternalId: 'my-org/missing',
    });

    expect(result).toEqual({ data: { issues: { nodes: [] } } });
    expect(graphqlCalls()).toHaveLength(1);
  });

  it('prefers the most specific annotation', async () => {
    fetchMock.mockResolvedValueOnce(issuesResponse);

    await client.getIssuesForEntity({
      projectId: 'project-1',
      repositoryExternalId: 'my-org/my-repo',
      assetId: 'asset-1',
    });

    expect(graphqlCalls()[0].variables.filterBy).toEqual({
      relatedEntity: { ids: ['asset-1'] },
    });
  });

  it('returns undefined when no annotation is given', async () => {
    expect(await client.getIssuesForEntity({})).toBeUndefined();
    expect(graphqlCalls()).toHaveLength(0);
  });

  it('surfaces GraphQL errors from a lookup', async () => {
    fetchMock.mockResolvedValueOnce(
      jsonResponse({ errors: [{ message: 'bad filter' }] }),
    );

    await expect(
      client.getIssuesForEntity({ externalAssetId: 'x' }),
    ).rejects.toThrow('bad filter');
  });
});
