import { flushSync } from 'hono/jsx/dom';

// Hono's flushSync leaves its update queue open when the callback throws, and every later update
// outside flushSync then waits in that queue forever. The error is rethrown after flushSync instead.
export const safeFlushSync = (callback: () => unknown): unknown => {
  let result: unknown;
  let thrown: { error: unknown } | undefined;

  flushSync(() => {
    try {
      result = callback();
    } catch (error) {
      thrown = { error };
    }
  });

  if (thrown) {
    throw thrown.error;
  }

  return result;
};
