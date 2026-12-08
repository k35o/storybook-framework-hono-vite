import { css } from 'hono/css';
import { render } from 'hono/jsx/dom';
import { within } from 'storybook/test';
import { expect, it } from 'vitest';
import * as entryPreview from './entry-preview.js';

it('styles a component that uses hono/css without a <Style /> of its own', () => {
  entryPreview.beforeAll();
  const container = document.createElement('div');
  document.body.append(container);

  render(
    <p
      class={css`
        color: rgb(255, 0, 0);
      `}
    >
      styled
    </p>,
    container,
  );

  expect(getComputedStyle(within(container).getByText('styled')).color).toBe('rgb(255, 0, 0)');
  container.remove();
});
