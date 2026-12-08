/*
 * Copyright 2026 Larder Software Limited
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

import { ConfigReader } from '@backstage/core-app-api';
import { setupRequestMockHandlers } from '@backstage/test-utils';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import { GithubClient } from './GithubClient';

const fileResponse = (apiBaseUrl: string) => ({
  content: Buffer.from('# Hello').toString('base64'),
  url: `${apiBaseUrl}/repos/my-org/my-repo/contents/docs/index.md?ref=main`,
});

describe('GithubClient', () => {
  const worker = setupServer();
  setupRequestMockHandlers(worker);

  const createClient = () => {
    const scmAuthApi = {
      getCredentials: jest.fn(async () => ({
        token: 'test-token',
        headers: {},
      })),
    };
    const client = new GithubClient({
      configApi: new ConfigReader({
        integrations: {
          github: [
            {
              host: 'ghe.example.com',
              apiBaseUrl: 'https://ghe.example.com/api/v3',
            },
          ],
        },
      }),
      scmAuthApi,
    });
    return { client, scmAuthApi };
  };

  it('requests credentials for the repository it reads from', async () => {
    const apiBaseUrl = 'https://ghe.example.com/api/v3';
    worker.use(
      rest.get(
        `${apiBaseUrl}/repos/my-org/my-repo/contents/docs/index.md`,
        (_, res, ctx) => res(ctx.json(fileResponse(apiBaseUrl))),
      ),
    );
    const { client, scmAuthApi } = createClient();

    const { content } = await client.getContent({
      owner: 'my-org',
      repo: 'my-repo',
      path: 'docs/index.md',
      hostname: 'ghe.example.com',
    });

    expect(content).toBe('# Hello');
    expect(scmAuthApi.getCredentials).toHaveBeenCalledWith(
      expect.objectContaining({
        url: 'https://ghe.example.com/my-org/my-repo',
      }),
    );
  });

  it('requests github.com credentials when no hostname is given', async () => {
    const apiBaseUrl = 'https://api.github.com';
    worker.use(
      rest.get(
        `${apiBaseUrl}/repos/my-org/my-repo/contents/docs/index.md`,
        (_, res, ctx) => res(ctx.json(fileResponse(apiBaseUrl))),
      ),
    );
    const { client, scmAuthApi } = createClient();

    await client.getContent({
      owner: 'my-org',
      repo: 'my-repo',
      path: 'docs/index.md',
    });

    expect(scmAuthApi.getCredentials).toHaveBeenCalledWith(
      expect.objectContaining({ url: 'https://github.com/my-org/my-repo' }),
    );
  });
});
