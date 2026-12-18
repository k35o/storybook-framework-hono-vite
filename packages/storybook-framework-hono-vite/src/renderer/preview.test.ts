import { describe, expect, expectTypeOf, it } from 'vitest';
import { mount } from './mount.js';
import { definePreview } from './preview.js';
import { render } from './render.js';
import { renderToCanvas } from './render-to-canvas.js';
import { sourceDecorator } from './source-decorator.js';

const Greeting = ({ label }: { label: string }) => label;

describe('definePreview', () => {
  it('creates stories with preview.meta() and meta.story()', () => {
    const preview = definePreview({ tags: ['autodocs'] });

    const meta = preview.meta({ title: 'Example', component: Greeting, args: { label: 'Hello' } });
    const story = meta.story({ args: {} });

    expect(story.composed.args).toEqual({ label: 'Hello' });
    expect(story.composed.tags).toContain('autodocs');
  });

  it('composes the Hono renderer into the project annotations', () => {
    const preview = definePreview({});

    expect(preview.composed).toMatchObject({
      decorators: [sourceDecorator],
      mount,
      parameters: { renderer: 'hono' },
      render,
      renderToCanvas,
    });
  });

  it('composes the given addons into the project annotations', () => {
    const preview = definePreview({
      addons: [{ parameters: { fromAddon: true } }],
      parameters: { layout: 'centered' },
    });

    expect(preview.composed.parameters).toMatchObject({
      fromAddon: true,
      layout: 'centered',
      renderer: 'hono',
    });
  });

  it('types the story args from the component props', () => {
    const meta = definePreview({}).meta({ component: Greeting });

    // @ts-expect-error Greeting requires `label`, and the meta does not set it.
    meta.story({ args: {} });
    // @ts-expect-error `label` is a string.
    meta.story({ args: { label: 1 } });

    expectTypeOf(
      meta.story({ args: { label: 'Hello' } }).composed.args.label,
    ).toEqualTypeOf<string>();
  });

  it('types parameters.hono.request as a URL or a Request', () => {
    const meta = definePreview({}).meta({ component: Greeting, args: { label: 'Hello' } });

    meta.story({ parameters: { hono: { request: '/posts/1' } } });
    meta.story({ parameters: { hono: { request: new Request('https://example.com/') } } });
    // @ts-expect-error `request` is a URL string, a URL or a Request.
    meta.story({ parameters: { hono: { request: 1 } } });
  });
});
