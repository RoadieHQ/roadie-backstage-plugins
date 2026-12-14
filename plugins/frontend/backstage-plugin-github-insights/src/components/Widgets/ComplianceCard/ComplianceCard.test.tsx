/*
 * Copyright 2025 Larder Software Limited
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

import { render, screen } from '@testing-library/react';
import { AnyApiRef } from '@backstage/core-plugin-api';
import { ConfigReader } from '@backstage/core-app-api';
import { rest } from 'msw';
import {
  setupRequestMockHandlers,
  TestApiProvider,
  wrapInTestApp,
} from '@backstage/test-utils';
import { setupServer } from 'msw/node';
import {
  branchesResponseMock,
  entityMock,
  repoResponseMock,
} from '../../../mocks/mocks';
import { ThemeProvider } from '@material-ui/core';
import { lightTheme } from '@backstage/theme';
import ComplianceCard from '.';
import { EntityProvider } from '@backstage/plugin-catalog-react';
import {
  scmAuthApiRef,
  ScmIntegrationsApi,
  scmIntegrationsApiRef,
} from '@backstage/integration-react';
import { defaultIntegrationsConfig } from '../../../mocks/scmIntegrationsApiMock';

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

describe('ComplianceCard', () => {
  const worker = setupServer();
  setupRequestMockHandlers(worker);

  beforeEach(() => {
    worker.use(
      rest.get(
        'https://api.github.com/repos/mcalus3/backstage',
        (_, res, ctx) => res(ctx.json(repoResponseMock)),
      ),
      rest.get(
        'https://api.github.com/repos/mcalus3/backstage/branches',
        (_, res, ctx) => res(ctx.json(branchesResponseMock)),
      ),
    );
  });

  it('should display a card with the data from the requests', async () => {
    render(
      wrapInTestApp(
        <TestApiProvider apis={apis}>
          <ThemeProvider theme={lightTheme}>
            <EntityProvider entity={entityMock}>
              <ComplianceCard />
            </EntityProvider>
          </ThemeProvider>
        </TestApiProvider>,
      ),
    );

    expect(await screen.findByText('master')).toBeInTheDocument();
    expect(
      await screen.findByText('Apache License 2.0 (Apache-2.0)'),
    ).toBeInTheDocument();
    expect(mockScmAuth.getCredentials).toHaveBeenCalledWith(
      expect.objectContaining({ url: 'https://github.com/mcalus3/backstage' }),
    );
    expect(mockScmAuth.getCredentials).not.toHaveBeenCalledWith(
      expect.objectContaining({ url: 'https://github.com/' }),
    );
  });
  it('should display card with data from state on second render', async () => {
    const { rerender } = render(
      wrapInTestApp(
        <TestApiProvider apis={apis}>
          <ThemeProvider theme={lightTheme}>
            <EntityProvider entity={entityMock}>
              <ComplianceCard />
            </EntityProvider>
          </ThemeProvider>
        </TestApiProvider>,
      ),
    );

    worker.use(
      rest.get(
        'https://api.github.com/repos/mcalus3/backstage',
        (_, res, ctx) => res(ctx.status(304)),
      ),
      rest.get(
        'https://api.github.com/repos/mcalus3/backstage/branches',
        (_, res, ctx) => res(ctx.status(304)),
      ),
    );

    rerender(
      wrapInTestApp(
        <TestApiProvider apis={apis}>
          <ThemeProvider theme={lightTheme}>
            <EntityProvider entity={entityMock}>
              <ComplianceCard />
            </EntityProvider>
          </ThemeProvider>
        </TestApiProvider>,
      ),
    );

    expect(await screen.findByText('master')).toBeInTheDocument();
    expect(
      await screen.findByText('Apache License 2.0 (Apache-2.0)'),
    ).toBeInTheDocument();
  });

  describe('license', () => {
    afterEach(() => worker.events.removeAllListeners());

    const renderCard = () =>
      render(
        wrapInTestApp(
          <TestApiProvider apis={apis}>
            <ThemeProvider theme={lightTheme}>
              <EntityProvider entity={entityMock}>
                <ComplianceCard />
              </EntityProvider>
            </ThemeProvider>
          </TestApiProvider>,
        ),
      );

    const respondWithLicense = (license: object | null) =>
      worker.use(
        rest.get(
          'https://api.github.com/repos/mcalus3/backstage',
          (_, res, ctx) => res(ctx.json({ ...repoResponseMock, license })),
        ),
      );

    it('shows the license GitHub detected, whatever the file is called', async () => {
      // The repository endpoint names the license of a LICENSE.md, COPYING or
      // UNLICENSE file as well; no request is made for a particular file.
      const requested: string[] = [];
      worker.events.on('request:start', req => {
        requested.push(req.url.pathname);
      });
      respondWithLicense({
        key: 'mit',
        name: 'MIT License',
        spdx_id: 'MIT',
      });

      renderCard();

      expect(await screen.findByText('MIT License (MIT)')).toBeInTheDocument();
      expect(requested).toContain('/repos/mcalus3/backstage');
      expect(requested).not.toContain(
        '/repos/mcalus3/backstage/contents/LICENSE',
      );
    });

    it('says a license file GitHub cannot classify is a custom license', async () => {
      respondWithLicense({
        key: 'other',
        name: 'Other',
        spdx_id: 'NOASSERTION',
      });

      renderCard();

      expect(await screen.findByText('Custom license')).toBeInTheDocument();
    });

    it('says so when the repository has no license file', async () => {
      respondWithLicense(null);

      renderCard();

      expect(
        await screen.findByText('No license file in repo'),
      ).toBeInTheDocument();
    });

    it('shows the error when the repository cannot be read', async () => {
      worker.use(
        rest.get(
          'https://api.github.com/repos/mcalus3/backstage',
          (_, res, ctx) =>
            res(ctx.status(500), ctx.json({ message: 'Server exploded' })),
        ),
      );

      renderCard();

      expect(
        await screen.findByText(/Error occurred while fetching data/),
      ).toBeInTheDocument();
      expect(screen.getByText(/Server exploded/)).toBeInTheDocument();
    });
  });
});
