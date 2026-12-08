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
import { AnyApiRef } from '@backstage/core-plugin-api';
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

const wrapper = ({ children }: PropsWithChildren<{}>) => (
  <TestApiProvider apis={apis}>
    <EntityProvider entity={entityMock}>{children}</EntityProvider>
  </TestApiProvider>
);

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
});
