---
'storybook-framework-hono-vite': minor
---

Stop exporting what `@storybook/react-vite` does not, ahead of 1.0.

- `INTERNAL_DEFAULT_PROJECT_ANNOTATIONS` is no longer exported. Neither Storybook nor `@storybook/addon-vitest` reads it; use `setProjectAnnotations`, `composeStory` and `composeStories`.
- `HonoStoryResult` is no longer exported. Use `HonoRenderer['storyResult']`.
- `storybook-framework-hono-vite/node` no longer exports `FrameworkOptions`. Import it from `storybook-framework-hono-vite`.
