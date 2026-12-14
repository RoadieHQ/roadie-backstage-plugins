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
import { Entity } from '@backstage/catalog-model';
import { useApi } from '@backstage/core-plugin-api';
import { Octokit } from '@octokit/rest';
import { OctokitResponse } from '@octokit/types';
import useAsync from 'react-use/esm/useAsync';
import { useProjectEntity } from './useProjectEntity';
import { useEntityGithubScmIntegration } from './useEntityGithubScmIntegration';
import { useStore } from '../components/store';
import { scmAuthApiRef } from '@backstage/integration-react';

export const NO_LICENSE_MSG = 'No license file found';

export const useProtectedBranches = (
  entity: Entity,
): { branches?: []; error?: Error; loading: boolean } => {
  const auth = useApi(scmAuthApiRef);
  const { baseUrl, hostname } = useEntityGithubScmIntegration(entity);
  const { owner, repo } = useProjectEntity(entity);

  const { state: branches, setState: setBranches } = useStore(
    state => state.branches,
  );

  const { value, loading, error } = useAsync(async (): Promise<any> => {
    let result;
    try {
      const { token } = await auth.getCredentials({
        url: `https://${hostname}/${owner}/${repo}`,
        additionalScope: {
          customScopes: {
            github: ['repo'],
          },
        },
      });

      const octokit = new Octokit({ auth: token });

      const response = await octokit.request(
        'GET /repos/{owner}/{repo}/branches',
        {
          headers: {
            'if-none-match': branches.etag,
          },
          baseUrl,
          owner,
          repo,
          protected: true,
        },
      );

      result = { data: response.data, etag: response.headers.etag ?? '' };
    } catch (e: any) {
      if (e.status === 304) {
        result = branches;
      }
    }
    return result;
  }, [baseUrl]);

  if (value) {
    setBranches(value);
  }

  return {
    branches: value ? value?.data : undefined,
    loading,
    error,
  };
};

type RepoLicense = {
  key?: string;
  name?: string;
  spdx_id?: string | null;
} | null;

/**
 * The text shown for the license GitHub detected, e.g. "MIT License (MIT)".
 * GitHub reports a license file it cannot classify as `other` with the SPDX id
 * `NOASSERTION`.
 */
const formatLicense = (license: RepoLicense | undefined): string => {
  if (!license) {
    return NO_LICENSE_MSG;
  }
  const { key, name, spdx_id: spdxId } = license;
  if (key === 'other' || spdxId === 'NOASSERTION') {
    return 'Custom license';
  }
  if (name && spdxId) {
    return `${name} (${spdxId})`;
  }
  return name ?? spdxId ?? 'Custom license';
};

export const useRepoLicence = (
  entity: Entity,
): { license?: string; error?: Error; loading: boolean } => {
  const auth = useApi(scmAuthApiRef);
  const { baseUrl, hostname } = useEntityGithubScmIntegration(entity);
  const { owner, repo } = useProjectEntity(entity);

  const { state: license, setState: setLicense } = useStore(
    state => state.license,
  );

  const { value, loading, error } = useAsync(async (): Promise<any> => {
    const { token } = await auth.getCredentials({
      url: `https://${hostname}/${owner}/${repo}`,
      additionalScope: {
        customScopes: {
          github: ['repo'],
        },
      },
    });

    const octokit = new Octokit({ auth: token });

    // The repository's `license` is what GitHub detected from whichever file
    // holds it (LICENSE, LICENSE.md, COPYING, ...). It is null for a repository
    // without one, so a missing license is not a 404.
    try {
      const response = (await octokit.request('GET /repos/{owner}/{repo}', {
        headers: {
          'if-none-match': license.etag,
        },
        baseUrl,
        owner,
        repo,
      })) as OctokitResponse<{ license?: RepoLicense }>;

      return {
        etag: response.headers.etag ?? '',
        data: formatLicense(response.data.license),
      };
    } catch (e: any) {
      if (e.status === 304) {
        return license;
      }
      throw e;
    }
  }, [baseUrl]);

  if (value) {
    setLicense(value);
  }

  return {
    license: value ? value?.data : undefined,
    loading,
    error,
  };
};
