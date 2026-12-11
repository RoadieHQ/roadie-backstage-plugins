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
import { renderHook } from '@testing-library/react';
import { ConfigReader } from '@backstage/core-app-api';
import { configApiRef } from '@backstage/core-plugin-api';
import { TestApiProvider } from '@backstage/test-utils';
import { useConditionalHeaders } from './useConditionalHeaders';

const render = (config?: object) => {
  const wrapper = ({ children }: PropsWithChildren<{}>) =>
    config ? (
      <TestApiProvider apis={[[configApiRef, new ConfigReader(config)]]}>
        {children}
      </TestApiProvider>
    ) : (
      <TestApiProvider apis={[]}>{children}</TestApiProvider>
    );
  return renderHook(() => useConditionalHeaders(), { wrapper }).result.current;
};

describe('useConditionalHeaders', () => {
  it('sends the stored ETag', () => {
    expect(render()('"abc"')).toEqual({ 'if-none-match': '"abc"' });
  });

  it('sends nothing for an empty ETag', () => {
    expect(render()('')).toEqual({});
  });

  it('sends the stored ETag when conditional requests are enabled', () => {
    const headers = render({ githubInsights: { conditionalRequests: true } });
    expect(headers('"abc"')).toEqual({ 'if-none-match': '"abc"' });
  });

  it('sends nothing when conditional requests are disabled', () => {
    const headers = render({ githubInsights: { conditionalRequests: false } });
    expect(headers('"abc"')).toEqual({});
  });
});
