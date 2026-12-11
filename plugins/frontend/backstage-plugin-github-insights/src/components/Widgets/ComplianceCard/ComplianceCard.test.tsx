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
  licenseResponseMock,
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
        'https://api.github.com/repos/mcalus3/backstage/contents/LICENSE',
        (_, res, ctx) => res(ctx.json(licenseResponseMock)),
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
    expect(await screen.findByText('Apache License')).toBeInTheDocument();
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
        'https://api.github.com/repos/mcalus3/backstage/contents/LICENSE',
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
    expect(await screen.findByText('Apache License')).toBeInTheDocument();
  });

  it('should show the license row by default', async () => {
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

    expect(await screen.findByText('License')).toBeInTheDocument();
  });

  it('should hide the license row and skip the license request with hideLicense', async () => {
    const licenseRequested = jest.fn();
    worker.use(
      rest.get(
        'https://api.github.com/repos/mcalus3/backstage/contents/LICENSE',
        (_, res, ctx) => {
          licenseRequested();
          return res(ctx.status(404));
        },
      ),
    );

    render(
      wrapInTestApp(
        <TestApiProvider apis={apis}>
          <ThemeProvider theme={lightTheme}>
            <EntityProvider entity={entityMock}>
              <ComplianceCard hideLicense />
            </EntityProvider>
          </ThemeProvider>
        </TestApiProvider>,
      ),
    );

    expect(await screen.findByText('master')).toBeInTheDocument();
    expect(screen.queryByText('License')).not.toBeInTheDocument();
    expect(licenseRequested).not.toHaveBeenCalled();
  });
});
