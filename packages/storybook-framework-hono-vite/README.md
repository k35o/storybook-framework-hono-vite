# storybook-framework-hono-vite

A Storybook framework for components written in Hono JSX, such as the components and islands of a HonoX app. Stories render in the browser with `hono/jsx/dom`, on top of Storybook's Vite builder.

This is a community project and is not affiliated with the Hono or Storybook teams.

## Features

- Renders Hono JSX components and HonoX islands with `hono/jsx/dom/client`, with Hono hooks such as `useState` working in `render` and in decorators
- Compiles local `.jsx` / `.tsx` files with the Hono JSX runtime, with no extra Vite config
- `Meta` / `StoryObj` types for Hono function components
- CSF Factories (CSF 4) via `definePreview`, `preview.meta()` and `meta.story()`
- `useRequestContext()` in stories, for the request that `parameters.hono.request` names
- `hono/css` with no `<Style />` in your stories
- Works with a `vite.config.ts` that adds `honox()`
- Docs pages that render stories inline, show them as JSX in Show code, and read props from TypeScript types with `@storybook/react` installed
- Play functions, `storybook/test` and `@storybook/addon-vitest`
- Portable stories via `composeStory` / `composeStories`

## Requirements

| Package   | Version |
| --------- | ------- |
| storybook | 11      |
| hono      | 5       |
| vite      | 8       |
| Node.js   | 22.12+  |

## Install

```sh
pnpm add -D storybook-framework-hono-vite storybook vite hono
```

## Configure Storybook

`.storybook/main.ts`

```ts
import type { StorybookConfig } from 'storybook-framework-hono-vite';

const config: StorybookConfig = {
  framework: {
    name: 'storybook-framework-hono-vite',
    options: {},
  },
  stories: ['../src/**/*.stories.@(ts|tsx|js|jsx)'],
};

export default config;
```

To make TypeScript understand Hono JSX, set `jsxImportSource` in your app `tsconfig.json`.

```json
{
  "compilerOptions": {
    "jsx": "react-jsx",
    "jsxImportSource": "hono/jsx/dom"
  }
}
```

## Example

`src/Button.tsx`

```tsx
export interface ButtonProps {
  label: string;
}

export const Button = ({ label }: ButtonProps) => {
  return <button type="button">{label}</button>;
};
```

`src/Button.stories.tsx`

```tsx
import type { Meta, StoryObj } from 'storybook-framework-hono-vite';
import { Button } from './Button';

const meta = {
  component: Button,
  args: {
    label: 'Hello Hono',
  },
} satisfies Meta<typeof Button>;

export default meta;

type Story = StoryObj<typeof meta>;

export const Primary: Story = {};
```

## CSF Factories

To write stories in CSF Factories (CSF 4), default-export `definePreview` from the preview.

`.storybook/preview.tsx`

```tsx
import addonA11y from '@storybook/addon-a11y';
import { definePreview } from 'storybook-framework-hono-vite';

export default definePreview({
  addons: [addonA11y()],
});
```

A CSF Factories preview only loads the annotations it is given, so list in `addons` the addons whose preview annotations you use, in addition to `addons` in `main.ts`.

`src/Button.stories.tsx`

```tsx
import preview from '../.storybook/preview';
import { Button } from './Button';

const meta = preview.meta({
  component: Button,
  args: {
    label: 'Hello Hono',
  },
});

export const Primary = meta.story();
```

## Request context

`useRequestContext()` from `hono/jsx-renderer` returns the context of the request in `parameters.hono.request`: a URL string, a `URL` or a `Request`. A URL string is resolved against `http://localhost`.

```tsx
export const Active: Story = {
  parameters: {
    hono: { request: '/?filter=active' },
  },
};
```

No app handles the request, so `c.req` reads it, but `c.env` is `undefined` and there are no route parameters or values that middleware sets with `c.set()`. Pass those to the component as props.

## Styles with `hono/css`

Components styled with `css` from `hono/css` need no `<Style />` in your stories: the framework adds to the preview the style element that `hono/css` inserts its rules into.

A context made with `createCssContext({ id })` inserts its rules into the style element with that id. Add it to `.storybook/preview-head.html`:

```html
<style id="my-css"></style>
```

## Loading data

Hono cannot render async components in the browser. Load the data in the loaders of the story and pass it from `context.loaded` to a sync component:

```tsx
import type { Meta, StoryObj } from 'storybook-framework-hono-vite';
import { fetchTasks } from './api';
import { TaskList } from './TaskList';

const meta = {
  loaders: [async () => ({ tasks: await fetchTasks() })],
  render: (_args, { loaded }) => <TaskList tasks={loaded.tasks} />,
} satisfies Meta;

export default meta;

export const Default: StoryObj<typeof meta> = {};
```

A story whose component or render function is async fails with an error that says so.

## Show code

Show code and the Code panel show a story that renders its component with its args as that JSX element, such as `<Badge label="done" />`, and follow the controls. A function arg, such as an action from `fn()`, shows as `() => {}`.

A story with its own `render`, or with an arg that holds JSX, shows the code of the story instead.

## Props from TypeScript types

Install `@storybook/react` to show the type of each prop, whether it is required, its default value, and its JSDoc in the Docs args table and Controls. Storybook reads them from the TypeScript types of the component with the docgen of `@storybook/react`, which reads Hono components as well. It needs TypeScript 6, or 7.1 or later.

```sh
pnpm add -D @storybook/react
```

Without it, Controls are inferred from the values in `args`, so give each prop you want to control a value in `args`.

## Use with HonoX

Storybook removes the plugins of `honox()` from its Vite config, so `storybook dev` and `storybook build` work with your app's `vite.config.ts` as it is.

`@storybook/addon-vitest` runs the stories with `vite.config.ts` as it is, where the dev server of `honox()` takes over the requests for the test files. Vitest sets `VITEST=true`, so leave `honox()` out there:

```ts
export default defineConfig({
  plugins: process.env.VITEST === 'true' ? [] : [honox()],
});
```

## Limitations

Stories render on the client with `hono/jsx/dom`, not with Hono's server renderer.

- Async components and async render functions do not render. See [Loading data](#loading-data).
- `useRequestContext()` returns a context that no app has handled. See [Request context](#request-context).

## Versioning

storybook-framework-hono-vite follows semantic versioning on its own, apart from the version of Storybook.

- A release that drops a major version of Storybook, Hono or Vite, or raises the minimum version of Node.js, is a major release.
- A release that adds a new major version of Storybook, Hono or Vite is a minor release.
