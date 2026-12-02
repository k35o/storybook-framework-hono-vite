---
'storybook-framework-hono-vite': minor
---

Support Storybook 11.

- Requires Storybook 11: `peerDependencies.storybook` is now `^11.0.0-0`, which also accepts Storybook 11 prereleases. Stay on 0.2.x for Storybook 10.
- Requires Vite 6.3 or later: the `vite` peer range is now `^6.3.0 || ^7.0.0 || ^8.0.0`, because Storybook 11's Vite builder drops Vite 5.
- Requires Node.js 22.12 or later (`engines.node` is `>=22.12.0`), matching Storybook 11's own requirement.
