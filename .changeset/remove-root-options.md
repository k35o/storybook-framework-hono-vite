---
'storybook-framework-hono-vite': minor
---

Remove `parameters.hono.rootOptions`, with the `HonoParameters` and `HonoTypes` types.

- `rootOptions` was passed to `createRoot` from `hono/jsx/dom/client`, which supports no options and only logs "createRoot options are not supported yet". Drop `parameters.hono` from your stories and previews.
- `HonoTypes` only added `HonoParameters` to `HonoRenderer`, so use `HonoRenderer` instead.
