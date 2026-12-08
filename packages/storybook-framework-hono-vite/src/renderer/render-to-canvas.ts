import { ErrorBoundary } from 'hono/jsx/dom';
import { createRoot, type Root } from 'hono/jsx/dom/client';
import { Fragment, jsx } from 'hono/jsx/dom/jsx-runtime';
import type { RenderToCanvas } from 'storybook/internal/types';
import { safeFlushSync } from './flush-sync.js';
import type { HonoRenderer } from './index.js';

const roots = new WeakMap<HTMLElement, Root>();

const toError = (error: unknown) => {
  if (error instanceof Error) {
    return error;
  }

  if (typeof error === 'string') {
    return new Error(error);
  }

  return new Error('Unknown Hono render error');
};

const getRoot = (canvasElement: HTMLElement, forceRemount: boolean) => {
  if (forceRemount) {
    roots.get(canvasElement)?.unmount();
    roots.delete(canvasElement);
  }

  let root = roots.get(canvasElement);

  if (!root) {
    root = createRoot(canvasElement);
    roots.set(canvasElement, root);
  }

  return root;
};

export const renderToCanvas: RenderToCanvas<HonoRenderer> = async (
  { forceRemount, showException, showMain, storyContext, unboundStoryFn },
  canvasElement,
) => {
  const root = getRoot(canvasElement, forceRemount);
  // Portable stories render without the ErrorBoundary, so that a test fails on a rendering error.
  const isPortableStory = storyContext.parameters.__isPortableStory === true;
  let failed = false;
  const story = jsx(unboundStoryFn, storyContext);

  // Only the first render of a root is synchronous; flushSync applies later ones before returning.
  safeFlushSync(() => {
    root.render(
      isPortableStory
        ? story
        : jsx(
            ErrorBoundary,
            {
              // An empty fragment rather than null: Hono rethrows the error when the fallback is
              // falsy.
              fallback: jsx(Fragment, {}),
              onError: (error: unknown) => {
                failed = true;
                showException(toError(error));
              },
              children: story,
            },
            storyContext.id,
          ),
    );
  });

  if (!failed) {
    showMain();
  }

  return async () => {
    roots.get(canvasElement)?.unmount();
    roots.delete(canvasElement);
  };
};
