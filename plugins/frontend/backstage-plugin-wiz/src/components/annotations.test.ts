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
import { Entity } from '@backstage/catalog-model';
import { getWizEntityAnnotations, isWizAvailable } from './annotations';

const entityWith = (annotations?: Record<string, string>): Entity => ({
  apiVersion: 'backstage.io/v1alpha1',
  kind: 'Component',
  metadata: { name: 'test', annotations },
});

describe('Wiz annotations', () => {
  it.each([
    'wiz.io/project-id',
    'wiz.io/asset-id',
    'wiz.io/external-asset-id',
    'wiz.io/repository-external-id',
  ])('is available with %s', annotation => {
    expect(isWizAvailable(entityWith({ [annotation]: 'value' }))).toBe(true);
  });

  it('is not available without a Wiz annotation or with an empty value', () => {
    expect(isWizAvailable(entityWith())).toBe(false);
    expect(isWizAvailable(entityWith({ 'wiz.io/project-id': '' }))).toBe(false);
    expect(isWizAvailable(entityWith({ 'other.io/id': 'x' }))).toBe(false);
  });

  it('reads all annotations from an entity', () => {
    expect(
      getWizEntityAnnotations(
        entityWith({
          'wiz.io/project-id': 'p',
          'wiz.io/asset-id': 'a',
          'wiz.io/external-asset-id': 'e',
          'wiz.io/repository-external-id': 'org/repo',
        }),
      ),
    ).toEqual({
      projectId: 'p',
      assetId: 'a',
      externalAssetId: 'e',
      repositoryExternalId: 'org/repo',
    });
  });
});
