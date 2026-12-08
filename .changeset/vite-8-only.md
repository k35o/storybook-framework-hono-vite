---
'storybook-framework-hono-vite': minor
---

Require Vite 8.

- Requires Vite 8: `peerDependencies.vite` is now `^8.0.0`. The Hono JSX transform runs only on Vite's `transformWithOxc`, and the `transformWithEsbuild` fallback for Vite 6 and 7 is gone. Stay on 0.3.x for Vite 6 or 7.
