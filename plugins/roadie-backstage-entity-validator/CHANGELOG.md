# @roadiehq/roadie-backstage-entity-validator

## 2.9.2

### Patch Changes

- 01c2e91: Bump dependencies: `js-yaml` to `^4.3.2` and `jsonata` to `^2.2.1`. Also refresh transitive dependencies in the lockfile (isomorphic-git, @backstage/plugin-catalog-backend, multer, ip-address, dompurify, @grpc/grpc-js, markdown-it, svgo, mysql2, postcss, browserslist, node-forge, cross-spawn, ws, terser, webpack-dev-middleware).

## 2.9.1

### Patch Changes

- 00e51dc: Remove unused `@actions/core` dependency, which pulled in a vulnerable version of `undici`.

## 2.9.0

### Minor Changes

- 01b0847: Upgrade to Backstage 1.55.2

  Backstage now supports Node.js 22 and 24 only (since Backstage 1.46), and packages are compiled with an ES2023 target.

## 2.8.3

### Patch Changes

- 41bf896: Fix published types location

## 2.8.2

### Patch Changes

- 8a4aca8: adds a new optional customAnnotationSchema parameter to the validate function, allowing callers to pass a schema object directly in memory

## 2.8.1

### Patch Changes

- f59ceee: Update glob dependency.

## 2.8.0

### Minor Changes

- c2274f9: Upgrade backstage version to `1.44.2`.

## 2.7.4

### Patch Changes

- 04df71d: Use version number for the validator instead of relying to Backstage tooling

## 2.7.3

### Patch Changes

- 4e35f14: Release entity validator with correct bin path to index file

## 2.7.2

### Patch Changes

- 7ccb238: Modify bin path to point to the correct built filename

## 2.7.1

### Patch Changes

- edbd979: Publish dist folder

## 2.7.0

### Minor Changes

- f215405: Upgrade to 1.40.2

## 2.6.0

### Minor Changes

- 3bcfdc6: Loosen validation restrictions on tags, label values and name fields

## 2.5.0

### Minor Changes

- ec58273: Validate trailing slash for source-location annotations

## 2.4.14

### Patch Changes

- a83e7e9: Tidy unused plugin depdendencies.

## 2.4.13

### Patch Changes

- 2718d81: Add link to Roadie in README

## 2.4.12

### Patch Changes

- d6ae6e9: Release all packages to rollout new metadata

## 2.4.11

### Patch Changes

- a351eea: Add new Roadie Kinds to entity validator

## 2.4.10

### Patch Changes

- d02d5df: Upgrade to backstage 1.26.5

## 2.4.9

### Patch Changes

- 7cd4bdf: version upgrade to 1.25.0

## 2.4.8

### Patch Changes

- 23195a8: Version bump to backstage 1.23.3

## 2.4.7

### Patch Changes

- 6d5e4bf: Release all of the packages

## 2.4.6

### Patch Changes

- aef7096: Fix failed release

## 2.4.5

### Patch Changes

- f7287ee: Bump to backstage@1.21.1

## 2.4.4

### Patch Changes

- d60dc611: use CORE_SCHEMA when parsing catalog YAML files for validation

## 2.4.3

### Patch Changes

- 35c271aa: use CORE_SCHEMA when processing entity YAML to more closely reflect how Backstage core parses YAML

## 2.4.2

### Patch Changes

- 87f90089: Version bump to Backstage 1.20.3

## 2.4.1

### Patch Changes

- 9bb000a6: Version bump to Backstage 1.19.6

## 2.4.0

### Minor Changes

- 4fc80b5d: the validation functions return the validated entities

## 2.3.7

### Patch Changes

- c6b0af08: Bump plugins version to backstage version 1.18.3

## 2.3.6

### Patch Changes

- 0d688d09: Bump package versions to backstage version 1.17.0

## 2.3.5

### Patch Changes

- 05c0c417: Update deps to backstage 1.16.0 version

## 2.3.4

### Patch Changes

- f7e24d24: Allow for backstage default mkdocs.yaml

## 2.3.3

### Patch Changes

- edf2f0ab: Update dependencies to backstage version 1.15.0

## 2.3.2

### Patch Changes

- 608e1061: Release all

## 2.3.1

### Patch Changes

- 59179c45: Upgrade to backstage version 1.14.1

## 2.3.0

### Minor Changes

- b31391d6: Add option to specify location of the schema file.

## 2.2.7

### Patch Changes

- 85620abc: Bump packages to backstage version 1.13.0

## 2.2.6

### Patch Changes

- e331d3a1: Bump to backstage version 1.12.1

## 2.2.5

### Patch Changes

- 15bbbca3: Update depedendecy versions.

## 2.2.4

### Patch Changes

- f129477d: Upgrade to backstage 1.12.0

## 2.2.3

### Patch Changes

- ac5717e6: Update plugins to Backstage version 1.11.1

## 2.2.2

### Patch Changes

- 1599cf96: release dependabot PRs

## 2.2.1

### Patch Changes

- 6d186f0f: Bump plugin's version to backstage version 1.10.1

## 2.2.0

### Minor Changes

- 897f1e84: Add openapi and asyncapi placeholder support

## 2.1.2

### Patch Changes

- 054d585b: Bump plugin versions to be compatible by backstage 1.9.1

## 2.1.1

### Patch Changes

- 7084d814: Bump plugins version to backstage 1.8.3

## 2.1.0

### Minor Changes

- 015aebdf: Bump plugins version to be compatible by backstage 1.7

## 2.0.6

### Patch Changes

- eaa0bb2: update dependencies

## 2.0.5

### Patch Changes

- c9cfaad: Release all plugins after fixing typescript exports issue.

## 2.0.4

### Patch Changes

- 86eca6a: Update dependencies

## 2.0.3

### Patch Changes

- 16a3cbe: Fix metadata about the package

## 2.0.2

### Patch Changes

- 6b4cc16: Update dependencies
  Add package information to the package.jsons, to tell the backstage cli how to run the tests

## 2.0.1

### Patch Changes

- e81b2e4: Accept yml extenstion for mkdocs files in validation

## 2.0.0

### Major Changes

- df841f0: Update dependecies to follow latest upstream version. Removed deprecated props of type 'Entity' passed into components as it is grabbed from context instead.

## 1.3.0

### Minor Changes

- f0421b4: Bumped to the latest upstream packages versions

## 1.2.10

### Patch Changes

- f5cd7e4: Update dependencies to latest Backstage packages

## 1.2.9

### Patch Changes

- 46b19a3: Update dependencies

## 1.2.8

### Patch Changes

- c779d9e: Update dependencies

## 1.2.7

### Patch Changes

- 7da7bfe: Update dependencies

## 1.2.6

### Patch Changes

- b5db653: Update dependecies to latest packages

## 1.2.5

### Patch Changes

- a02dbf5: Migrating to TestApiProvider in the tests

## 1.2.4

### Patch Changes

- 3208f28: Add system, domain and resource validators
- 6bf4ee8: Add validation to the techdocs annotation for the catalog validator.

## 1.2.3

### Patch Changes

- a728fd1: Update underlying packages and release.
