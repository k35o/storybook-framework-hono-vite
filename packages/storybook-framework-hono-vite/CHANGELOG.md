# storybook-framework-hono-vite

## 0.5.1

### Patch Changes

- Fix Storybook failing to load the framework with Storybook 11.0.4 or later, which removed an internal function that the framework imported.

  - Requires Storybook 11.0.4 or later: `peerDependencies.storybook` and `peerDependencies.@storybook/react` are now `^11.0.4`.

## 0.5.0

### Minor Changes

- Show the props of a story's component in the Docs args table and Controls, read from its TypeScript types with the docgen of `@storybook/react`, when the project installs `@storybook/react`. It is an optional peer dependency, and docgen needs TypeScript 6, or 7.1 or later.

- Apply the Hono updates caused by a `storybook/test` event before the event call returns, so a play function can assert on the DOM right after `fireEvent` or `userEvent`.

- Add the style sheet of `hono/css` to the preview, so components styled with `css` need no `<Style />` in a decorator.

- Render the story function and each decorator as a Hono component, so Hono hooks such as `useState` work in `render` and in decorators.

- Render stories inline in docs pages, as `@storybook/react` does, instead of in iframes 100px high by default.

- Remove the plugins of `honox()` from the Vite config of Storybook, so `storybook dev` and `storybook build` work with a `vite.config` that adds `honox()`. Vitest runs the stories with the `vite.config` as it is, so leave `honox()` out there.

- Add `parameters.hono.request`, a URL or a `Request` whose context `useRequestContext()` from `hono/jsx-renderer` returns in the story and its decorators. `HonoParameters` and `HonoTypes` type it in CSF Factories.

- Show a story that renders its component with the args as that JSX element in Show code and the Code panel, following the controls. A story with its own render, or with an arg that holds JSX, keeps showing the code of the story.

### Patch Changes

- Explain a rendering error of a story whose component or render function is async, which Hono cannot render in the browser, and point to loaders instead.

- Report an error thrown while rendering a story once, without rejecting the render, and apply a re-render before the render resolves.

## 0.4.0

### Minor Changes

- Support Hono 5.

  - Requires Hono 5: `peerDependencies.hono` is now `^5.0.0`. Stay on 0.3.x for Hono 4.

- Remove `parameters.hono.rootOptions`, with the `HonoParameters` and `HonoTypes` types.

  - `rootOptions` was passed to `createRoot` from `hono/jsx/dom/client`, which supports no options and only logs "createRoot options are not supported yet". Drop `parameters.hono` from your stories and previews.
  - `HonoTypes` only added `HonoParameters` to `HonoRenderer`, so use `HonoRenderer` instead.

- Stop exporting what `@storybook/react-vite` does not, ahead of 1.0.

  - `INTERNAL_DEFAULT_PROJECT_ANNOTATIONS` is no longer exported. Neither Storybook nor `@storybook/addon-vitest` reads it; use `setProjectAnnotations`, `composeStory` and `composeStories`.
  - `HonoStoryResult` is no longer exported. Use `HonoRenderer['storyResult']`.
  - `storybook-framework-hono-vite/node` no longer exports `FrameworkOptions`. Import it from `storybook-framework-hono-vite`.

- Require Vite 8.

  - Requires Vite 8: `peerDependencies.vite` is now `^8.0.0`. The Hono JSX transform runs only on Vite's `transformWithOxc`, and the `transformWithEsbuild` fallback for Vite 6 and 7 is gone. Stay on 0.3.x for Vite 6 or 7.

### Patch Changes

- Depend on `@storybook/builder-vite` `^11.0.0` instead of exactly 11.0.0. With the pinned version, `storybook doctor` reported the package as incompatible with every Storybook release after 11.0.0.

- Make `definePreview` create a CSF Factories (CSF 4) preview, so stories can be written with `preview.meta()` and `meta.story()` ([#250](https://github.com/k35o/storybook-framework-hono-vite/issues/250)). It used to return its input unchanged: `preview.meta` was undefined, and since Storybook reads a `definePreview` preview through its composed annotations alone, every story lost the Hono renderer.

  - The preview includes the Hono renderer annotations. List the addons whose preview annotations you use in its `addons`, such as `addons: [addonA11y()]`: a CSF Factories preview does not load them from `main.ts`.

- Add HonoX and the Storybook integration catalog keyword to the package metadata, and document HonoX setup and the current limitations in the README.

## 0.3.0

### Minor Changes

- Support Storybook 11.

  - Requires Storybook 11: `peerDependencies.storybook` is now `^11.0.0-0`, which also accepts Storybook 11 prereleases. Stay on 0.2.x for Storybook 10.
  - Requires Vite 6.3 or later: the `vite` peer range is now `^6.3.0 || ^7.0.0 || ^8.0.0`, because Storybook 11's Vite builder drops Vite 5.
  - Requires Node.js 22.12 or later (`engines.node` is `>=22.12.0`), matching Storybook 11's own requirement.

## 0.2.2

### Patch Changes

- Switch release automation from changesets/action to pnpm-release-action (pnpm built-in release management). No runtime changes.

## 0.2.1

### Patch Changes

- [#29](https://github.com/k35o/storybook-framework-hono-vite/pull/29) [`ed487e2`](https://github.com/k35o/storybook-framework-hono-vite/commit/ed487e2f9c1516952ac10d80fe7969d3eae6422c) Thanks [@k35o](https://github.com/k35o)! - Add `storybook.displayName` metadata to package.json so the package shows a friendly name ("Hono (Vite)") in the Storybook integration catalog.

- [#31](https://github.com/k35o/storybook-framework-hono-vite/pull/31) [`d1f56f7`](https://github.com/k35o/storybook-framework-hono-vite/commit/d1f56f7df445e58471ed3104d12cab9a7bb40117) Thanks [@k35o](https://github.com/k35o)! - Prefer Vite 8's `transformWithOxc` for the Hono JSX transform, falling back to `transformWithEsbuild` on Vite 5/6/7. This removes the `transformWithEsbuild` deprecation warning emitted on every transform under Vite 8 while keeping the existing `vite` peer dependency range (`^5 || ^6 || ^7 || ^8`).

## 0.2.0

### Minor Changes

- [#3](https://github.com/k35o/storybook-framework-hono-vite/pull/3) [`3e6171b`](https://github.com/k35o/storybook-framework-hono-vite/commit/3e6171bf2d1f008fdd2901136e11c64532e5cfef) Thanks [@k35o](https://github.com/k35o)! - Close three ergonomic gaps against `@storybook/react-vite`:

  - Re-export `ArgTypes` from the framework entry, matching react-vite's `public-types.ts`.
  - Apply `AddMocks<TArgs, DefaultArgs>` inside `StoryObj`, so `fn()` passed in meta `args` keeps its mock type (`.mock`, `.mockReturnValue`, …) in story `play` callbacks.
  - Key the runtime `ErrorBoundary` on `storyContext.id` so it resets between stories instead of sticking in the fallback state after a thrown story.

- [#3](https://github.com/k35o/storybook-framework-hono-vite/pull/3) [`4359004`](https://github.com/k35o/storybook-framework-hono-vite/commit/435900435109d806b71000d7f98ca6bd201b8abc) Thanks [@k35o](https://github.com/k35o)! - Narrow `HonoRenderer['storyResult']` to `JSX.Element | null` so decorators can use `<Story />` JSX directly, matching `@storybook/react-vite`. `mount` also accepts the same type. Decorators that returned raw strings, numbers, or arrays (previously allowed via `Child`) must now return JSX.

## 0.1.0

### Minor Changes

- [`00aee32`](https://github.com/k35o/storybook-framework-hono-vite/commit/00aee32505d60a29d300f5321c406524bfa3fc58) Thanks [@k35o](https://github.com/k35o)! - Initial release: Storybook framework for Hono JSX with the Vite builder.
