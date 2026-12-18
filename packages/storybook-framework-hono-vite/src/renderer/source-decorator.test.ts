import { createElement } from 'hono/jsx/dom';
import { Channel } from 'storybook/internal/channels';
import { STORY_RENDERED } from 'storybook/internal/core-events';
import { SNIPPET_RENDERED } from 'storybook/internal/docs-tools';
import { HooksContext, addons, applyHooks, defaultDecorateStory } from 'storybook/preview-api';
import { describe, expect, it } from 'vitest';
import { render } from './render.js';
import { sourceDecorator } from './source-decorator.js';

const Badge = ({ label }: { label: string }) => label;

const MetricCard = ({ title }: { title: string }) => title;

const STORY_ID = 'badge--default';

const startStory = ({
  args,
  component = Badge,
  originalStoryFn = render,
  parameters = {},
}: {
  args: Record<string, unknown>;
  component?: unknown;
  originalStoryFn?: unknown;
  parameters?: object;
}) => {
  const channel = new Channel({});
  addons.setChannel(channel);
  const snippets: unknown[] = [];
  channel.on(SNIPPET_RENDERED, ({ source }: { source: unknown }) => snippets.push(source));

  const story = applyHooks(defaultDecorateStory)(() => 'story' as never, [sourceDecorator])({
    id: STORY_ID,
    args,
    unmappedArgs: args,
    component,
    originalStoryFn,
    parameters,
    hooks: new HooksContext(),
  } as never);

  const finishRendering = async () => {
    channel.emit(STORY_RENDERED, STORY_ID);
    await new Promise((resolve) => setTimeout(resolve));
  };

  return { story, snippets, finishRendering };
};

const decorate = async (options: Parameters<typeof startStory>[0]) => {
  const { story, snippets, finishRendering } = startStory(options);
  await finishRendering();

  return { story, snippets };
};

describe('sourceDecorator', () => {
  it('shows the snippet once the story has rendered', async () => {
    const { snippets, finishRendering } = startStory({ args: { label: 'done' } });
    await new Promise((resolve) => setTimeout(resolve));

    expect(snippets).toEqual([]);

    await finishRendering();

    expect(snippets).toEqual(['<Badge label="done" />']);
  });

  it('returns the story it decorates', async () => {
    const { story } = await decorate({ args: { label: 'done' } });

    expect(story).toBe('story');
  });

  it('shows a story of the default render as its component with the args', async () => {
    const { snippets } = await decorate({ args: { color: '#22c55e', label: 'done' } });

    expect(snippets).toEqual(['<Badge color="#22c55e" label="done" />']);
  });

  it('puts each attribute on a line of its own when the tag does not fit on a line', async () => {
    const { snippets } = await decorate({
      args: {
        title: 'Completed tasks this week',
        value: 42,
        description: 'Tasks finished since Monday',
      },
      component: MetricCard,
    });

    expect(snippets).toEqual([
      `<MetricCard
  title="Completed tasks this week"
  value={42}
  description="Tasks finished since Monday"
/>`,
    ]);
  });

  it('prints each arg as JSX writes its value', async () => {
    const { snippets } = await decorate({
      args: {
        visible: true,
        hidden: false,
        count: 3,
        task: { id: 1, title: 'Buy milk' },
        onToggle: () => {},
        quote: 'say "hi"',
        note: undefined,
      },
    });

    expect(snippets).toEqual([
      `<Badge
  visible
  hidden={false}
  count={3}
  task={{ id: 1, title: "Buy milk" }}
  onToggle={() => {}}
  quote={"say \\"hi\\""}
/>`,
    ]);
  });

  it('puts a children arg between the tags', async () => {
    const { snippets } = await decorate({ args: { color: '#22c55e', children: 'today' } });

    expect(snippets).toEqual(['<Badge color="#22c55e">today</Badge>']);
  });

  it('puts a children arg on a line of its own when the element does not fit on a line', async () => {
    const { snippets } = await decorate({
      args: {
        color: '#22c55e',
        children: 'A label long enough that the tag and its content do not fit',
      },
    });

    expect(snippets).toEqual([
      `<Badge color="#22c55e">
  A label long enough that the tag and its content do not fit
</Badge>`,
    ]);
  });

  it('prints a children arg JSX text cannot hold as an expression', async () => {
    const { snippets } = await decorate({ args: { children: 'a {b}' } });

    expect(snippets).toEqual(['<Badge>{"a {b}"}</Badge>']);
  });

  describe('leaves the source of the story file', () => {
    it('for a story with its own render', async () => {
      const { snippets } = await decorate({
        args: { label: 'done' },
        originalStoryFn: (args: { label: string }) => args.label,
      });

      expect(snippets).toEqual([]);
    });

    it('for a story that sets its source code', async () => {
      const { snippets } = await decorate({
        args: { label: 'done' },
        parameters: { docs: { source: { code: '<Badge />' } } },
      });

      expect(snippets).toEqual([]);
    });

    it('for a story that asks for its source code', async () => {
      const { snippets } = await decorate({
        args: { label: 'done' },
        parameters: { docs: { source: { type: 'code' } } },
      });

      expect(snippets).toEqual([]);
    });

    it('for a story whose arg holds JSX', async () => {
      const { snippets } = await decorate({
        args: { label: 'done', aside: createElement('span', {}) },
      });

      expect(snippets).toEqual([]);
    });

    it('for a story whose arg no attribute can be named after', async () => {
      const { snippets } = await decorate({ args: { 'data label': 'done' } });

      expect(snippets).toEqual([]);
    });

    it('for a component without a name', async () => {
      const [anonymous] = [({ label }: { label: string }) => label];

      const { snippets } = await decorate({ args: { label: 'done' }, component: anonymous });

      expect(snippets).toEqual([]);
    });
  });

  it('emits nothing for a portable story, which has no source to show', async () => {
    const { snippets } = await decorate({
      args: { label: 'done' },
      parameters: { __isPortableStory: true },
    });

    expect(snippets).toEqual([]);
  });
});
