---
'storybook-framework-hono-vite': minor
---

Remove the plugins of `honox()` from the Vite config of Storybook, so `storybook dev` and `storybook build` work with a `vite.config` that adds `honox()`. Vitest runs the stories with the `vite.config` as it is, so leave `honox()` out there.
