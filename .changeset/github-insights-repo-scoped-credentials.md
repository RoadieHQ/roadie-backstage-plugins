---
'@roadiehq/backstage-plugin-github-insights': patch
---

Request SCM credentials for the entity's repository (`https://<host>/<owner>/<repo>`) instead of the host root. A `ScmAuthApi` that picks a token per repository or organization, such as one backed by GitHub App installations in several organizations, can now return a token that reaches the repository.
