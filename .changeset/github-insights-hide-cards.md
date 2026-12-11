---
'@roadiehq/backstage-plugin-github-insights': minor
---

Add `hideEnvironments` and `hideLicense` options to the GitHub Insights page, and `hideLicense` to the compliance card. They hide the environments card and the license row and skip their requests, for GitHub Enterprise setups where the token can't read those endpoints or repositories commonly have no `LICENSE` file. Set them as props on `InsightsPage` and `ComplianceCard`, or in the new frontend system as `config` of the `entity-content:code-insights` and `entity-card:code-insights/compliance` extensions. Defaults are unchanged.
