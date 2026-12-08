import { useState } from 'hono/jsx/dom';
import type { LegacyStoryFn } from 'storybook/internal/types';
import { configure, fireEvent, getConfig, within } from 'storybook/test';
import { afterEach, describe, expect, it, vi } from 'vitest';
import * as entryPreview from './entry-preview.js';
import type { Decorator, HonoRenderer } from './index.js';
import { renderToCanvas } from './render-to-canvas.js';

const canvases = new Set<HTMLElement>();

afterEach(() => {
  for (const canvas of canvases) {
    canvas.remove();
  }
  canvases.clear();
});

const createCanvas = () => {
  const canvas = document.createElement('div');
  document.body.append(canvas);
  canvases.add(canvas);
  return canvas;
};

const renderStory = async (
  canvasElement: HTMLElement,
  story: LegacyStoryFn<HonoRenderer>,
  { forceRemount = false, portable = false } = {},
) => {
  const showMain = vi.fn();
  const showException = vi.fn();
  const teardown = await renderToCanvas(
    {
      forceRemount,
      showMain,
      showException,
      storyContext: {
        id: 'example--default',
        args: {},
        parameters: portable ? { __isPortableStory: true } : {},
      },
      unboundStoryFn: story,
    } as never,
    canvasElement,
  );

  return { showMain, showException, teardown };
};

const Counter = () => {
  const [count, setCount] = useState(0);

  return (
    <button type="button" onClick={() => setCount(count + 1)}>
      count: {count}
    </button>
  );
};

const brokenStory = (error: Error) => {
  const Broken = () => {
    throw error;
  };

  return () => <Broken />;
};

describe('renderToCanvas', () => {
  it('renders the story and shows the main view', async () => {
    const canvas = createCanvas();

    const { showMain, showException } = await renderStory(canvas, () => <p>hello</p>);

    expect(canvas.textContent).toBe('hello');
    expect(showMain).toHaveBeenCalledOnce();
    expect(showException).not.toHaveBeenCalled();
  });

  it('shows the exception instead of the main view when the story throws', async () => {
    const error = new Error('broken');

    const { showMain, showException } = await renderStory(createCanvas(), brokenStory(error));

    expect(showException).toHaveBeenCalledWith(error);
    expect(showMain).not.toHaveBeenCalled();
  });

  it('rethrows the error of a portable story', async () => {
    const error = new Error('broken');

    await expect(renderStory(createCanvas(), brokenStory(error), { portable: true })).rejects.toBe(
      error,
    );
  });

  it('lets the story function use Hono hooks', async () => {
    const canvas = createCanvas();
    const story = () => {
      const [count, setCount] = useState(0);

      return (
        <button type="button" onClick={() => setCount(count + 1)}>
          count: {count}
        </button>
      );
    };

    await renderStory(canvas, story);
    within(canvas).getByRole('button').click();

    await expect.poll(() => canvas.textContent).toBe('count: 1');
  });

  it('keeps the state of the story when it renders again', async () => {
    const canvas = createCanvas();
    const story = () => <Counter />;
    await renderStory(canvas, story);
    within(canvas).getByRole('button').click();
    await expect.poll(() => canvas.textContent).toBe('count: 1');

    await renderStory(canvas, story);

    expect(canvas.textContent).toBe('count: 1');
  });

  it('resets the state of the story on forceRemount', async () => {
    const canvas = createCanvas();
    const story = () => <Counter />;
    await renderStory(canvas, story);
    within(canvas).getByRole('button').click();
    await expect.poll(() => canvas.textContent).toBe('count: 1');

    await renderStory(canvas, story, { forceRemount: true });

    expect(canvas.textContent).toBe('count: 0');
  });

  it('empties the canvas on teardown', async () => {
    const canvas = createCanvas();
    const { teardown } = await renderStory(canvas, () => <p>hello</p>);

    await teardown?.();

    expect(canvas.textContent).toBe('');
  });
});

describe('applyDecorators', () => {
  it('lets decorators use Hono hooks', async () => {
    const canvas = createCanvas();
    const withToggle: Decorator = (Story) => {
      const [open, setOpen] = useState(false);

      return (
        <div>
          <button type="button" onClick={() => setOpen(!open)}>
            {open ? 'opened' : 'closed'}
          </button>
          <Story />
        </div>
      );
    };

    await renderStory(
      canvas,
      entryPreview.applyDecorators(() => <p>story</p>, [withToggle]),
    );
    within(canvas).getByRole('button').click();

    await expect.poll(() => canvas.textContent).toBe('openedstory');
  });
});

describe('beforeAll', () => {
  it('applies the state updates of an event before fireEvent returns', async () => {
    const { eventWrapper } = getConfig();

    try {
      entryPreview.beforeAll();
      const canvas = createCanvas();
      await renderStory(canvas, () => <Counter />);

      fireEvent.click(within(canvas).getByRole('button'));

      expect(canvas.textContent).toBe('count: 1');
    } finally {
      configure({ eventWrapper });
    }
  });

  it('keeps applying state updates after an event throws', async () => {
    const { eventWrapper } = getConfig();
    const error = new Error('broken');

    try {
      entryPreview.beforeAll();
      const canvas = createCanvas();
      await renderStory(canvas, () => <Counter />);

      expect(() =>
        getConfig().eventWrapper(() => {
          throw error;
        }),
      ).toThrow(error);
      within(canvas).getByRole('button').click();

      await expect.poll(() => canvas.textContent).toBe('count: 1');
    } finally {
      configure({ eventWrapper });
    }
  });
});
