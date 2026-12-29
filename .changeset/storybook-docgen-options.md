---
'storybook-framework-hono-vite': patch
---

Fix Storybook failing to load the framework with Storybook 11.0.4 or later, which removed an internal function that the framework imported.

- Requires Storybook 11.0.4 or later: `peerDependencies.storybook` and `peerDependencies.@storybook/react` are now `^11.0.4`.
