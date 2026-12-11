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

import { PropsWithChildren } from 'react';
import { renderHook, waitFor } from '@testing-library/react';
import { ConfigReader } from '@backstage/core-app-api';
import { AnyApiRef, configApiRef } from '@backstage/core-plugin-api';
import { EntityProvider } from '@backstage/plugin-catalog-react';
import {
  scmAuthApiRef,
  ScmIntegrationsApi,
  scmIntegrationsApiRef,
} from '@backstage/integration-react';
import {
  setupRequestMockHandlers,
  TestApiProvider,
} from '@backstage/test-utils';
import { rest } from 'msw';
import { setupServer } from 'msw/node';
import { entityMock } from '../mocks/mocks';
import { defaultIntegrationsConfig } from '../mocks/scmIntegrationsApiMock';
import { useContributor } from './useContributor';

const mockScmAuth = {
  getCredentials: jest.fn(async () => ({ token: 'test-token' })),
};

const apis: [AnyApiRef, Partial<unknown>][] = [
  [scmAuthApiRef, mockScmAuth],
  [
    scmIntegrationsApiRef,
    ScmIntegrationsApi.fromConfig(
      ConfigReader.fromConfigs([
        {
          context: 'unit-test',
          data: defaultIntegrationsConfig,
        },
      ]),
    ),
  ],
];

const makeWrapper =
  (config: object = {}) =>
  ({ children }: PropsWithChildren<{}>) =>
    (
      <TestApiProvider
        apis={[...apis, [configApiRef, new ConfigReader(config)]]}
      >
        <EntityProvider entity={entityMock}>{children}</EntityProvider>
      </TestApiProvider>
    );

const wrapper = makeWrapper();

describe('useContributor', () => {
  const worker = setupServer();
  setupRequestMockHandlers(worker);

  it("requests credentials for the entity's repository", async () => {
    worker.use(
      rest.get('https://api.github.com/users/octocat', (_, res, ctx) =>
        res(ctx.json({ login: 'octocat', name: 'The Octocat' })),
      ),
    );

    const { result } = renderHook(() => useContributor('octocat'), {
      wrapper,
    });

    await waitFor(() =>
      expect(result.current.contributor?.login).toBe('octocat'),
    );
    expect(mockScmAuth.getCredentials).toHaveBeenCalledWith(
      expect.objectContaining({ url: 'https://github.com/mcalus3/backstage' }),
    );
  });

  describe('conditional requests', () => {
    const requestHeaders: Array<string | null> = [];
    const respond = (status: number) =>
      worker.use(
        rest.get('https://api.github.com/users/etag-user', (req, res, ctx) => {
          requestHeaders.push(req.headers.get('if-none-match'));
          return status === 304
            ? res(ctx.status(304))
            : res(
                ctx.set('etag', '"abc"'),
                ctx.json({ login: 'etag-user', name: 'Etag User' }),
              );
        }),
      );

    beforeEach(() => {
      requestHeaders.length = 0;
    });

    it('omits if-none-match on the first request, then sends the stored ETag', async () => {
      respond(200);
      const first = renderHook(() => useContributor('etag-user'), { wrapper });
      await waitFor(() =>
        expect(first.result.current.contributor?.login).toBe('etag-user'),
      );
      expect(requestHeaders).toEqual([null]);

      respond(304);
      const second = renderHook(() => useContributor('etag-user'), {
        wrapper,
      });
      await waitFor(() =>
        expect(second.result.current.contributor?.login).toBe('etag-user'),
      );
      expect(second.result.current.error).toBeUndefined();
      expect(requestHeaders).toEqual([null, '"abc"']);
    });

    it('never sends if-none-match when conditionalRequests is false', async () => {
      respond(200);
      const seed = renderHook(() => useContributor('etag-user'), { wrapper });
      await waitFor(() =>
        expect(seed.result.current.contributor?.login).toBe('etag-user'),
      );
      requestHeaders.length = 0;

      const { result } = renderHook(() => useContributor('etag-user'), {
        wrapper: makeWrapper({
          githubInsights: { conditionalRequests: false },
        }),
      });
      await waitFor(() => expect(requestHeaders).toHaveLength(1));
      await waitFor(() =>
        expect(result.current.contributor?.login).toBe('etag-user'),
      );
      expect(requestHeaders).toEqual([null]);
    });
  });
});
