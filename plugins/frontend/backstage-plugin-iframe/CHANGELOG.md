# @roadiehq/backstage-plugin-iframe

## 1.9.0

### Minor Changes

- eaa3073: Add an `allowFullScreen` option to iframe cards and content.

## 1.8.0

### Minor Changes

- 01b0847: Upgrade to Backstage 1.55.2

  Backstage now supports Node.js 22 and 24 only (since Backstage 1.46), and packages are compiled with an ES2023 target.

## 1.7.0

### Minor Changes

- f1b9239: Add the `wrapAnnotationFromConfig(config, configKey, suffix?)` helper — a
  factory variant of `wrapAnnotation` that reads the URL prefix from a
  frontend-visible config key at call time. Useful when the iframe host
  should vary per environment (dev/staging/prod) without recompiling. Call
  it from a component that has `useApi(configApiRef)` available and pass
  the resulting transform to `EntityIFrameCard`. The configured key must be
  declared with `@visibility: frontend` in `config.d.ts` so the value
  reaches the browser bundle.
- 21ec753: Add an optional `transform` prop for `EntityIFrameCard` / `IFrameCard` when
  using `srcFromAnnotation`. The function receives the raw annotation value
  plus the entity and returns the final iframe `src`, so annotations can
  store a bare identifier (e.g. a dashboard id) instead of a full URL. Two
  helper builders are exported: `wrapAnnotation(prefix, suffix?)` for
  prefix/suffix wrapping and `intoTemplate('https://host/foo/${value}/extra')`
  for embedding the value as a substring. The transformed URL still goes
  through the existing https-only and `iframe.allowList` checks.

## 1.6.1

### Patch Changes

- a04a7f6: Move `msw` from production dependencies to dev dependencies.

## 1.6.0

### Minor Changes

- c2274f9: Upgrade backstage version to `1.44.2`.

## 1.5.0

### Minor Changes

- f215405: Upgrade to 1.40.2

## 1.4.4

### Patch Changes

- a83e7e9: Tidy unused plugin depdendencies.

## 1.4.3

### Patch Changes

- 6847280: added keywords to all plugins

## 1.4.2

### Patch Changes

- 2718d81: Add link to Roadie in README

## 1.4.1

### Patch Changes

- d6ae6e9: Release all packages to rollout new metadata

## 1.4.0

### Minor Changes

- 8e3bc52: Allow constructing iframe src from a string with multiple replacements

## 1.3.17

### Patch Changes

- d02d5df: Upgrade to backstage 1.26.5

## 1.3.16

### Patch Changes

- 7cd4bdf: version upgrade to 1.25.0

## 1.3.15

### Patch Changes

- 23195a8: Version bump to backstage 1.23.3

## 1.3.14

### Patch Changes

- 6d5e4bf: Release all of the packages

## 1.3.13

### Patch Changes

- aef7096: Fix failed release

## 1.3.12

### Patch Changes

- f7287ee: Bump to backstage@1.21.1
- 84f7e01: Bump dependencies to match

## 1.3.11

### Patch Changes

- 87f90089: Version bump to Backstage 1.20.3

## 1.3.10

### Patch Changes

- 9bb000a6: Version bump to Backstage 1.19.6

## 1.3.9

### Patch Changes

- c6b0af08: Bump plugins version to backstage version 1.18.3

## 1.3.8

### Patch Changes

- 0d688d09: Bump package versions to backstage version 1.17.0

## 1.3.7

### Patch Changes

- 05c0c417: Update deps to backstage 1.16.0 version

## 1.3.6

### Patch Changes

- edf2f0ab: Update dependencies to backstage version 1.15.0

## 1.3.5

### Patch Changes

- 608e1061: Release all

## 1.3.4

### Patch Changes

- 59179c45: Upgrade to backstage version 1.14.1

## 1.3.3

### Patch Changes

- 85620abc: Bump packages to backstage version 1.13.0

## 1.3.2

### Patch Changes

- e331d3a1: Bump to backstage version 1.12.1

## 1.3.1

### Patch Changes

- f129477d: Upgrade to backstage 1.12.0

## 1.3.0

### Minor Changes

- c02204ef: Add possibility to configure IFrame as a Page component.

## 1.2.7

### Patch Changes

- ac5717e6: Update plugins to Backstage version 1.11.1

## 1.2.6

### Patch Changes

- 1599cf96: release dependabot PRs

## 1.2.5

### Patch Changes

- 3a870726: Bump the `msw` dependency to `^1.0.1`

## 1.2.4

### Patch Changes

- 6d186f0f: Bump plugin's version to backstage version 1.10.1

## 1.2.3

### Patch Changes

- 054d585b: Bump plugin versions to be compatible by backstage 1.9.1

## 1.2.2

### Patch Changes

- 4c0f3341: passing `classes` prop down to elements

## 1.2.1

### Patch Changes

- 7084d814: Bump plugins version to backstage 1.8.3

## 1.2.0

### Minor Changes

- 015aebdf: Bump plugins version to be compatible by backstage 1.7

## 1.1.2

### Patch Changes

- eaa0bb2: update dependencies

## 1.1.1

### Patch Changes

- 151b46b: bump to latest backstage package versions

## 1.1.0

### Minor Changes

- 5c74a26: Allow iframe component card to read src from an entity annotation. The card now supports the property `srcFromAnnotation`.

## 1.0.5

### Patch Changes

- c9cfaad: Release all plugins after fixing typescript exports issue.

## 1.0.4

### Patch Changes

- 86eca6a: Update dependencies

## 1.0.3

### Patch Changes

- 6b4cc16: Update dependencies
  Add package information to the package.jsons, to tell the backstage cli how to run the tests

## 1.0.2

### Patch Changes

- 8b334b5: Adding HomePage card
