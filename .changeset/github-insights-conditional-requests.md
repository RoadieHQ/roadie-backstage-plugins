---
'@roadiehq/backstage-plugin-github-insights': minor
---

Stop sending an empty `if-none-match` header on the first request, and add a `githubInsights.conditionalRequests` config option. Set it to `false` to never send `if-none-match`, for apps that treat a `304 Not Modified` response as an error. It defaults to `true`.
