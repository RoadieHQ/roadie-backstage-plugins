# @roadiehq/backstage-plugin-wiz

## 2.5.0

### Minor Changes

- 049df27: Show Wiz issues for a single entity instead of a whole project. In addition to `wiz.io/project-id`, the plugins now support the `wiz.io/asset-id`, `wiz.io/external-asset-id` and `wiz.io/repository-external-id` annotations (see #2241).

  The backend resolves the annotation to Wiz entity ids (cloud resources for `external-asset-id`, version control repositories for `repository-external-id`) and returns the issues related to them. If several annotations are set, the most specific one is used: `asset-id`, `external-asset-id`, `repository-external-id`, then `project-id`.

  The backend has a new `GET /wiz-issues` route taking `projectId`, `assetId`, `externalAssetId` or `repositoryExternalId` query parameters. `GET /wiz-issues/:projectId` is unchanged, and the frontend still uses it for entities that only have `wiz.io/project-id`. Project ids in that path are now URL-encoded.

## 2.4.2

### Patch Changes

- 495f12e: Import `react-use` hooks from their individual modules (e.g. `react-use/esm/useAsync`) instead of the package root. This lets bundlers tree-shake unused hooks and avoids pulling in `react-use`'s broken type declarations for hooks these plugins don't use.
- 495f12e: Bump `@nivo/bar`, `@nivo/core` and `@nivo/line` from `^0.80.0` to `^0.83.0`. This fixes type errors in nivo's bundled declarations (missing `@types/d3-*` packages and unconstrained band/point scale generics).

## 2.4.1

### Patch Changes

- f16a4b5: Fix Wiz issue links to use the `issues#~(issue~'<issue-id>)` format so they open the issue in Wiz.

## 2.4.0

### Minor Changes

- 01b0847: Upgrade to Backstage 1.55.2

  Backstage now supports Node.js 22 and 24 only (since Backstage 1.46), and packages are compiled with an ES2023 target.

## 2.3.0

### Minor Changes

- 7be4732: Added new frontend system support

## 2.2.0

### Minor Changes

- c2274f9: Upgrade backstage version to `1.44.2`.

## 2.1.0

### Minor Changes

- f215405: Upgrade to 1.40.2

## 2.0.0

### Major Changes

- ab88aee: **BREAKING** Fixed an issue with backend plugin initialisation approach which required additional configuration for the end user.

  This fix allows plugin consumers to add the backend plugin using the new backend system, unfortunately, this breaks existing approaches as plugin consumers will have customised the backend plugin to respond on the incorrect/previous URL.

  Using v2 of the frontend (backstage-plugin-wiz) plugin requires v2 of the backend (plugin-wiz-backend) plugin.

  These changes are **required** to `packages/backend/src/index.ts`

  ```diff
  + // Install wiz backend plugin
  + backend.add(import('@roadiehq/plugin-wiz-backend'));
  - import wiz from './plugins/wiz';
  - // ...
  - async function main() {
  -   // ...
  -   const wizEnv = useHotMemoize(module, () => createEnv('wiz'));
  -
  -   const wizConfig = {
  -   clientId: config.getOptionalString('wiz.clientId'),
  -   clientSecret: config.getOptionalString('wiz.clientSecret'),
  -   tokenUrl: config.getOptionalString('wiz.tokenUrl'),
  -   apiUrl: config.getOptionalString('wiz.wizAPIUrl'),
  - };
  -
  -   const apiRouter = Router();
  -     if (wizConfig.enabled && wizConfig.clientId && wizConfig.clientSecret && wizConfig.tokenUrl && wizConfig.apiUrl) {
  -     router.use('/wiz-backend', await wiz(wizEnv));
  -   } await wiz(wizEnv));
  -   // ...
  - }
  ```

  And you can remove the previous plugin customisation file `packages/backend/src/plugins/wiz.ts`

## 1.0.9

### Patch Changes

- 9b66e34: Add links for issues, order by created date

## 1.0.8

### Patch Changes

- a83e7e9: Tidy unused plugin depdendencies.

## 1.0.7

### Patch Changes

- 07e34ae: Handle missing parameters message, remove uneeded config property. Improve description in WIZ graphs

## 1.0.6

### Patch Changes

- e890aae: Add Context to minimize number of API calls and return 500 results instead of 100

## 1.0.4

### Patch Changes

- 5f87295: Add assets folder to dist

## 1.0.3

### Patch Changes

- 85b43f7: Added WIZ logo to components, improved error response

## 1.0.2

### Patch Changes

- 7afd136: Publish backend plugin and add repository in order to display images

## 1.0.1

### Patch Changes

- e93fba4: Added pluginId in package.json

## 1.0.0

### Major Changes

- 0da30b3: Open source and release WIZ Backstage Plugin

  - Added WIZ backend plugin for handling retriving and refreshing token based on client secret and client id
  - Includes issues preview for a project, grouped by Control.
  - Adds widgets for open and resolved issues severity preview, graphs for open and resolved issues, and severity over time
