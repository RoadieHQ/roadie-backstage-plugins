---
'@roadiehq/plugin-wiz-backend': minor
'@roadiehq/backstage-plugin-wiz': minor
---

Show Wiz issues for a single entity instead of a whole project. In addition to `wiz.io/project-id`, the plugins now support the `wiz.io/asset-id`, `wiz.io/external-asset-id` and `wiz.io/repository-external-id` annotations (see #2241).

The backend resolves the annotation to Wiz entity ids (cloud resources for `external-asset-id`, version control repositories for `repository-external-id`) and returns the issues related to them. If several annotations are set, the most specific one is used: `asset-id`, `external-asset-id`, `repository-external-id`, then `project-id`.

The backend has a new `GET /wiz-issues` route taking `projectId`, `assetId`, `externalAssetId` or `repositoryExternalId` query parameters. `GET /wiz-issues/:projectId` is unchanged, and the frontend still uses it for entities that only have `wiz.io/project-id`. Project ids in that path are now URL-encoded.
