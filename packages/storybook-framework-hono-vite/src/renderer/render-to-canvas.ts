import { Context } from 'hono';
import { ErrorBoundary } from 'hono/jsx/dom';
import { createRoot, type Root } from 'hono/jsx/dom/client';
import { Fragment, jsx } from 'hono/jsx/dom/jsx-runtime';
import { RequestContext } from 'hono/jsx-renderer';
import { getPath } from 'hono/utils/url';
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

const toRequest = (request: unknown) => {
  if (request instanceof Request) {
    return request;
  }

  if (typeof request === 'string' || request instanceof URL) {
    return new Request(new URL(request, 'http://localhost'));
  }

  throw new TypeError('parameters.hono.request must be a URL string, a URL or a Request.');
};

// Without a path, `c.req.path` is "/"; Hono's app passes the path it routes by.
const createRequestContext = (request: unknown) => {
  const req = toRequest(request);

  return new Context(req, { env: undefined, path: getPath(req) });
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
  const request: unknown = storyContext.parameters.hono?.request;
  const story =
    request === undefined
      ? jsx(unboundStoryFn, storyContext)
      : jsx(RequestContext.Provider, {
          value: createRequestContext(request),
          children: jsx(unboundStoryFn, storyContext),
        });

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
