import { enhanceArgTypes } from 'storybook/internal/docs-tools';
import { configure } from 'storybook/test';
import { applyDecorators } from './apply-decorators.js';
import { safeFlushSync } from './flush-sync.js';
import { mount } from './mount.js';
import { render } from './render.js';
import { renderToCanvas } from './render-to-canvas.js';

export const argTypesEnhancers = [enhanceArgTypes];

export const parameters = {
  renderer: 'hono',
  docs: {
    story: { inline: true },
  },
};

export const beforeAll = () => {
  configure({
    eventWrapper: safeFlushSync,
  });
};

export { applyDecorators, mount, render, renderToCanvas };
