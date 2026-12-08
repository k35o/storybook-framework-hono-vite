import honox from 'honox/vite';
import { afterEach, describe, expect, it, vi } from 'vitest';

type HonoJsxPlugin = {
  name: string;
  transform: (code: string, id: string) => Promise<unknown>;
};

afterEach(() => {
  vi.resetModules();
  vi.clearAllMocks();
});

const importPreset = async (viteMock: Record<string, unknown>) => {
  vi.doMock('vite', () => viteMock);

  const { viteFinal } = await import('./preset.js');
  const applyViteFinal = viteFinal!;
  const config = await applyViteFinal({} as never, {} as never);
  const plugin = config.plugins?.[0] as HonoJsxPlugin;

  return { applyViteFinal, plugin };
};

describe('viteFinal', () => {
  it('merges the required Hono optimizeDeps entries', async () => {
    const { applyViteFinal } = await importPreset({
      transformWithOxc: vi.fn(),
    });

    const config = await applyViteFinal(
      {
        optimizeDeps: {
          include: ['custom-dep', 'hono/jsx/dom'],
        },
        plugins: [{ name: 'existing-plugin' }],
      } as never,
      {} as never,
    );

    expect(config.optimizeDeps?.include).toEqual([
      'custom-dep',
      'hono/jsx/dom',
      'hono',
      'hono/jsx-renderer',
      'hono/jsx/dom/client',
      'hono/jsx/dom/jsx-runtime',
      'hono/utils/url',
    ]);
  });

  it('prepends the Hono JSX plugin ahead of existing plugins', async () => {
    const { applyViteFinal } = await importPreset({
      transformWithOxc: vi.fn(),
    });

    const config = await applyViteFinal(
      {
        plugins: [{ name: 'existing-plugin' }],
      } as never,
      {} as never,
    );

    const plugin = config.plugins?.[0] as HonoJsxPlugin;

    expect(config.plugins).toHaveLength(2);
    expect(plugin.name).toBe('storybook-framework-hono-vite:hono-jsx');
    expect(config.plugins?.[1]).toEqual({ name: 'existing-plugin' });
  });

  it('removes the plugins of honox()', async () => {
    const { applyViteFinal } = await importPreset({
      transformWithOxc: vi.fn(),
    });

    const config = await applyViteFinal(
      {
        plugins: [honox(), { name: 'existing-plugin' }],
      } as never,
      {} as never,
    );

    expect(config.plugins?.flat()).toEqual([
      expect.objectContaining({ name: 'storybook-framework-hono-vite:hono-jsx' }),
      { name: 'existing-plugin' },
    ]);
  });
});

describe('honoJsxPlugin transform', () => {
  it('compiles TSX with oxc using the Hono JSX runtime', async () => {
    const transformed = { code: 'compiled', map: null };
    const transformWithOxc = vi.fn().mockResolvedValue(transformed);

    const { plugin } = await importPreset({ transformWithOxc });

    const result = await plugin.transform('const view = <div />;', '/tmp/view.tsx?story');

    expect(result).toBe(transformed);
    expect(transformWithOxc).toHaveBeenCalledWith('const view = <div />;', '/tmp/view.tsx', {
      lang: 'tsx',
      sourceType: 'module',
      jsx: {
        runtime: 'automatic',
        importSource: 'hono/jsx/dom',
      },
      sourcemap: true,
      target: 'esnext',
    });
  });

  it('uses the jsx lang for .jsx sources', async () => {
    const transformed = { code: 'compiled-jsx', map: null };
    const transformWithOxc = vi.fn().mockResolvedValue(transformed);

    const { plugin } = await importPreset({ transformWithOxc });

    const result = await plugin.transform('const view = <div />;', '/tmp/view.jsx');

    expect(result).toBe(transformed);
    expect(transformWithOxc).toHaveBeenCalledTimes(1);
    expect(transformWithOxc).toHaveBeenCalledWith('const view = <div />;', '/tmp/view.jsx', {
      lang: 'jsx',
      sourceType: 'module',
      jsx: {
        runtime: 'automatic',
        importSource: 'hono/jsx/dom',
      },
      sourcemap: true,
      target: 'esnext',
    });
  });

  it('ignores files from node_modules', async () => {
    const transformWithOxc = vi.fn();

    const { plugin } = await importPreset({ transformWithOxc });

    await expect(
      plugin.transform('const view = <div />;', '/tmp/node_modules/pkg/view.tsx'),
    ).resolves.toBeNull();
    expect(transformWithOxc).not.toHaveBeenCalled();
  });
});
