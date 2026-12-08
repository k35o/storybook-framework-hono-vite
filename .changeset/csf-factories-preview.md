---
'storybook-framework-hono-vite': patch
---

Make `definePreview` create a CSF Factories (CSF 4) preview, so stories can be written with `preview.meta()` and `meta.story()` ([#250](https://github.com/k35o/storybook-framework-hono-vite/issues/250)). It used to return its input unchanged: `preview.meta` was undefined, and since Storybook reads a `definePreview` preview through its composed annotations alone, every story lost the Hono renderer.

- The preview includes the Hono renderer annotations. List the addons whose preview annotations you use in its `addons`, such as `addons: [addonA11y()]`: a CSF Factories preview does not load them from `main.ts`.
