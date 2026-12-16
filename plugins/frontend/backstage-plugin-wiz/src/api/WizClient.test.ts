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
import { WizClient } from './WizClient';

describe('WizClient', () => {
  const fetch = jest.fn();
  const client = new WizClient({
    discoveryApi: { getBaseUrl: async () => 'http://backend/api/wiz' },
    fetchApi: { fetch },
  });

  beforeEach(() => {
    fetch.mockReset();
    fetch.mockResolvedValue({
      ok: true,
      json: async () => ({ data: { issues: { nodes: [{ id: '1' }] } } }),
    });
  });

  it('uses the original route for a project id only', async () => {
    await client.fetchIssuesForEntity({ projectId: 'abc-123' });

    expect(fetch).toHaveBeenCalledWith(
      'http://backend/api/wiz/wiz-issues/abc-123',
    );
  });

  it('encodes project ids in the path', async () => {
    await client.fetchIssuesForProject('a/b');

    expect(fetch).toHaveBeenCalledWith(
      'http://backend/api/wiz/wiz-issues/a%2Fb',
    );
  });

  it('sends the other annotations as query parameters', async () => {
    const issues = await client.fetchIssuesForEntity({
      repositoryExternalId: 'my-org/my-repo',
    });

    expect(fetch).toHaveBeenCalledWith(
      'http://backend/api/wiz/wiz-issues?repositoryExternalId=my-org%2Fmy-repo',
    );
    expect(issues).toEqual([{ id: '1' }]);
  });

  it('skips empty annotations', async () => {
    await client.fetchIssuesForEntity({
      projectId: 'abc',
      assetId: 'asset-1',
      externalAssetId: undefined,
    });

    expect(fetch).toHaveBeenCalledWith(
      'http://backend/api/wiz/wiz-issues?projectId=abc&assetId=asset-1',
    );
  });

  it('throws the backend error message', async () => {
    fetch.mockResolvedValue({
      ok: false,
      json: async () => ({ error: 'boom' }),
    });

    await expect(client.fetchIssuesForEntity({ assetId: 'x' })).rejects.toThrow(
      'boom',
    );
  });
});
