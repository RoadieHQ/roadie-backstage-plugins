---
'@roadiehq/backstage-plugin-github-insights': minor
---

The Compliance card reads the repository's license from the `license` field of `GET /repos/{owner}/{repo}`, which GitHub detects from any license file (`LICENSE`, `LICENSE.md`, `COPYING`, ...), and shows its name and SPDX id, for example "MIT License (MIT)". It no longer requests `contents/LICENSE`, so a repository without a license file no longer causes a 404, and a license file GitHub cannot classify shows as "Custom license". A repository without one shows "No license file in repo". A failed request is now reported in the card instead of being ignored.
