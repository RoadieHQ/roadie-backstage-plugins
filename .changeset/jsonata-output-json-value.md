---
'@roadiehq/scaffolder-backend-module-utils': patch
---

Type the `roadiehq:utils:jsonata` action output as `JsonValue` instead of `unknown`, so apps that type-check their dependencies (`skipLibCheck: false`) no longer fail with TS2344 (#2347).
