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

// The id hono/css gives the element of its <Style />, where it inserts the rules. hono/css does not
// export it.
const HONO_CSS_STYLE_ID = 'hono-css';

// In the document head rather than rendered with each story: hono/css keeps inserting into the first
// sheet it finds, even after a story switch has removed its element.
const addHonoCssStyleSheet = () => {
  if (document.getElementById(HONO_CSS_STYLE_ID)) {
    return;
  }

  const style = document.createElement('style');
  style.id = HONO_CSS_STYLE_ID;
  document.head.append(style);
};

export const beforeAll = () => {
  addHonoCssStyleSheet();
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
