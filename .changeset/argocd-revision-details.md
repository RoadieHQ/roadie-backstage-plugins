---
'@roadiehq/backstage-plugin-argo-cd': minor
---

Fix the ArgoCD history table:

- The Author and Message columns no longer show "Loading..." forever when ArgoCD can't return the details of one revision. A failed lookup now shows `n/a` in that row, with the error on hover, and the other rows show their details. A revision without an author or message also shows `n/a`.
- Without `argocd.revisionsToLoad`, the table now shows every revision, as documented. It used to leave out the oldest one, so an app deployed only once had no history.

The new `argocd.loadRevisionDetails` option turns the revision lookups off and leaves the Author and Message columns out.
