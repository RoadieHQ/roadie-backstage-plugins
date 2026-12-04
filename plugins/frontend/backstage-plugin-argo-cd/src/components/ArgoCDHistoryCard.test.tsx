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
import { configApiRef, errorApiRef } from '@backstage/core-plugin-api';
import { EntityProvider } from '@backstage/plugin-catalog-react';
import { renderInTestApp, TestApiProvider } from '@backstage/test-utils';
import { fireEvent, screen } from '@testing-library/react';
import { argoCDApiRef } from '../api';
import { getEntityStub, getResponseStub } from '../mocks/mocks';
import { ArgoCDHistoryCard } from './ArgoCDHistoryCard';

const secondRevision = 'a1b2c3d4e5f60718293a4b5c6d7e8f9012345678';

// Two deployments, so a failed lookup for one can be told apart from the other
const appDetails = {
  ...getResponseStub,
  status: {
    ...getResponseStub.status,
    history: [
      ...getResponseStub.status.history,
      {
        ...getResponseStub.status.history[0],
        id: 1,
        revision: secondRevision,
        deployStartedAt: '2020-11-19T10:00:00Z',
        deployedAt: '2020-11-19T10:00:05Z',
      },
    ],
  },
};

const renderCard = (
  getRevisionDetails: jest.Mock,
  argocd: { revisionsToLoad?: number; loadRevisionDetails?: boolean } = {},
) =>
  renderInTestApp(
    <TestApiProvider
      apis={[
        [configApiRef, new ConfigReader({ argocd })],
        [errorApiRef, { post: jest.fn(), error$: jest.fn() }],
        [
          argoCDApiRef,
          {
            getAppDetails: jest.fn().mockResolvedValue(appDetails),
            getRevisionDetails,
          },
        ],
      ]}
    >
      <EntityProvider entity={getEntityStub}>
        <ArgoCDHistoryCard />
      </EntityProvider>
    </TestApiProvider>,
  );

describe('ArgoCDHistoryCard', () => {
  it('shows the author and message of every revision by default', async () => {
    const getRevisionDetails = jest.fn(async ({ revisionID }) => ({
      author: `author of ${revisionID.slice(0, 7)}`,
      message: `message of ${revisionID.slice(0, 7)}`,
      date: '2020-11-18T16:47:04Z',
    }));
    await renderCard(getRevisionDetails);

    expect(await screen.findByText('author of 6bed858')).toBeInTheDocument();
    expect(screen.getByText('message of a1b2c3d')).toBeInTheDocument();
    expect(screen.getByText('Author')).toBeInTheDocument();
    expect(screen.getByText('Message')).toBeInTheDocument();
  });

  it('loads only the newest revisions when revisionsToLoad is set', async () => {
    const getRevisionDetails = jest.fn().mockResolvedValue({
      author: 'Jane Doe',
      message: 'Update guestbook',
      date: '2020-11-19T10:00:05Z',
    });
    await renderCard(getRevisionDetails, { revisionsToLoad: 1 });

    expect(await screen.findByText(secondRevision)).toBeInTheDocument();
    expect(
      screen.queryByText(getResponseStub.status.history[0].revision),
    ).not.toBeInTheDocument();
    expect(getRevisionDetails).toHaveBeenCalledTimes(1);
  });

  it('shows n/a for a revision whose details have no author or message', async () => {
    await renderCard(jest.fn().mockResolvedValue({}));

    expect(await screen.findAllByText('n/a')).toHaveLength(4);
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    // Nothing failed, so there is no error to show on hover
    expect(
      screen.queryByTitle(/Could not load the revision details/),
    ).not.toBeInTheDocument();
  });

  it('shows n/a for a revision whose details fail to load, and the details of the others', async () => {
    const getRevisionDetails = jest.fn(async ({ revisionID }) => {
      if (revisionID === secondRevision) {
        throw new Error('revision not found');
      }
      return {
        author: 'Jane Doe',
        message: 'Update guestbook',
        date: '2020-11-18T16:47:04Z',
      };
    });
    await renderCard(getRevisionDetails);

    expect(await screen.findByText('Jane Doe')).toBeInTheDocument();
    expect(screen.getByText('Update guestbook')).toBeInTheDocument();
    expect(screen.getAllByText('n/a')).toHaveLength(2);
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
  });

  it('shows the error of a failed lookup when hovering over its n/a', async () => {
    const getRevisionDetails = jest.fn(async ({ revisionID }) => {
      if (revisionID === secondRevision) {
        throw new Error('failed to fetch data, status 500: Internal Error');
      }
      return {
        author: 'Jane Doe',
        message: 'Update guestbook',
        date: '2020-11-18T16:47:04Z',
      };
    });
    await renderCard(getRevisionDetails);

    const error =
      'Could not load the revision details: failed to fetch data, status 500: Internal Error';
    // Author and Message of the failed row; not the row that loaded
    expect(await screen.findAllByTitle(error)).toHaveLength(2);
    expect(screen.getByText('Jane Doe')).not.toHaveAttribute('title');

    fireEvent.mouseOver(screen.getAllByText('n/a')[0]);
    expect(await screen.findByRole('tooltip')).toHaveTextContent(error);
  });

  it('skips the revision details and their columns when loadRevisionDetails is false', async () => {
    const getRevisionDetails = jest.fn();
    await renderCard(getRevisionDetails, { loadRevisionDetails: false });

    expect(await screen.findByText(secondRevision)).toBeInTheDocument();
    expect(screen.getByText('Took 00:00:05')).toBeInTheDocument();
    expect(screen.queryByText('Author')).not.toBeInTheDocument();
    expect(screen.queryByText('Message')).not.toBeInTheDocument();
    expect(screen.queryByText('Loading...')).not.toBeInTheDocument();
    expect(getRevisionDetails).not.toHaveBeenCalled();
  });
});
