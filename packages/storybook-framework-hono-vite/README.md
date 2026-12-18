# storybook-framework-hono-vite

A Storybook framework for components written in Hono JSX, such as the components and islands of a HonoX app. Stories render in the browser with `hono/jsx/dom`, on top of Storybook's Vite builder.

This is a community project and is not affiliated with the Hono or Storybook teams.

## Features

- Renders Hono JSX components and HonoX islands with `hono/jsx/dom/client`
- Compiles local `.jsx` / `.tsx` files with the Hono JSX runtime, with no extra Vite config
- `Meta` / `StoryObj` types for Hono function components
- Props in the Docs args table and Controls read from TypeScript types, with `@storybook/react` installed
- CSF Factories (CSF 4) via `definePreview`, `preview.meta()` and `meta.story()`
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

## Props from TypeScript types

Install `@storybook/react` to show the type of each prop, whether it is required, its default value, and its JSDoc in the Docs args table and Controls. Storybook reads them from the TypeScript types of the component with the docgen of `@storybook/react`, which reads Hono components as well. It needs TypeScript 6, or 7.1 or later.

```sh
pnpm add -D @storybook/react
```

Without it, Controls are inferred from the values in `args`, so give each prop you want to control a value in `args`.

## Use with HonoX

Storybook loads your app's `vite.config.ts`. Load the `honox()` plugin only for the app: with it, stories fail to load. Storybook sets `STORYBOOK=true` and Vitest sets `VITEST=true`, so gate the plugin on them.

```ts
const isAppRuntime = process.env.STORYBOOK !== 'true' && process.env.VITEST !== 'true';

export default defineConfig({
  plugins: isAppRuntime ? [honox()] : [],
});
```

## Limitations

Stories render on the client with `hono/jsx/dom`, not with Hono's server renderer.

- Async components and server-only APIs such as `useRequestContext()` do not render. Write stories for a synchronous component that takes the data as props.
- `hono/css` needs `<Style />` in the canvas. Render `<Style />` from `hono/css` in a decorator.
- The React-specific docs features of `@storybook/react` are not reproduced.
