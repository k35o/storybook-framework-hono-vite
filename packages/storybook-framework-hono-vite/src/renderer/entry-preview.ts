import { flushSync } from 'hono/jsx/dom';
import { enhanceArgTypes } from 'storybook/internal/docs-tools';
import { configure } from 'storybook/test';
import { applyDecorators } from './apply-decorators.js';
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
    eventWrapper: (callback) => {
      let result: unknown;
      flushSync(() => {
        result = callback();
      });
      return result;
    },
  });
};

export { applyDecorators, mount, render, renderToCanvas };
