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

import { configApiRef, useApiHolder } from '@backstage/core-plugin-api';

/**
 * Returns a function that builds the `if-none-match` header for a stored
 * ETag. It returns no header for an empty ETag, and when
 * `githubInsights.conditionalRequests` is set to false.
 */
export const useConditionalHeaders = () => {
  const configApi = useApiHolder().get(configApiRef);
  const enabled =
    configApi?.getOptionalBoolean('githubInsights.conditionalRequests') ?? true;

  return (etag: string): Record<string, string> =>
    enabled && etag ? { 'if-none-match': etag } : {};
};
