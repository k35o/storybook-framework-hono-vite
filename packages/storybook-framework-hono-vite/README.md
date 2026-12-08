# storybook-framework-hono-vite

`storybook-framework-hono-vite` is a Storybook framework package for rendering Hono JSX components with the Vite builder.

## Status

This package focuses on the core Storybook canvas flow:

- Hono JSX stories rendered with `hono/jsx/dom/client`
- Vite builder preset for local `.jsx` / `.tsx` files
- CSF `Meta` / `StoryObj` typing for Hono function components
- CSF Factories (CSF 4) via `definePreview`, `preview.meta()` and `meta.story()`
- Portable stories helpers via `composeStory` / `composeStories`

The initial version does not try to replicate the React-specific docs renderer stack from `@storybook/react`.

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

## Notes

- Story files and local source files are transformed to use `hono/jsx/dom`.
- Storybook manager UI and addon UI stay on Storybook's own runtime.
- If you rely on React-only docs behavior, you will need extra renderer work on top of this package.
