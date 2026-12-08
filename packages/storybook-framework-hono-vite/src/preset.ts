import { fileURLToPath } from 'node:url';
import { withoutVitePlugins, type StorybookConfigVite } from '@storybook/builder-vite';
import { transformWithOxc, type Plugin } from 'vite';

const HONO_JSX_IMPORT_SOURCE = 'hono/jsx/dom';

const cleanId = (id: string) => id.split('?')[0] ?? id;

const isLocalJsxFile = (id: string) => {
  const normalizedId = cleanId(id);

  return /\.(?:[cm]?[jt]sx)$/.test(normalizedId) && !normalizedId.includes('/node_modules/');
};

const getLang = (id: string): 'tsx' | 'jsx' => {
  const normalizedId = cleanId(id);

  if (
    normalizedId.endsWith('.tsx') ||
    normalizedId.endsWith('.mtsx') ||
    normalizedId.endsWith('.ctsx')
  ) {
    return 'tsx';
  }

  return 'jsx';
};

const transformHonoJsx = (code: string, id: string) =>
  transformWithOxc(code, cleanId(id), {
    lang: getLang(id),
    // Force module semantics so oxc emits ESM `import` for the auto JSX
    // runtime even when a file has no other imports/exports; otherwise such
    // files would be treated as scripts and get a CommonJS `require`.
    sourceType: 'module',
    jsx: {
      runtime: 'automatic',
      importSource: HONO_JSX_IMPORT_SOURCE,
    },
    sourcemap: true,
    target: 'esnext',
  });

const honoJsxPlugin = (): Plugin => {
  return {
    name: 'storybook-framework-hono-vite:hono-jsx',
    enforce: 'pre',
    async transform(code, id) {
      if (!isLocalJsxFile(id)) {
        return null;
      }

      return transformHonoJsx(code, id);
    },
  };
};

const HONOX_PLUGIN_NAMES = [
  'honox-vite-config',
  '@hono/vite-dev-server',
  'transform-island-components',
  'inject-importing-islands',
  'restart-on-add-unlink',
  'honox-vite-client',
];

const mergeIncludes = (values: string[] = []) =>
  Array.from(
    new Set([
      ...values,
      'hono',
      'hono/jsx-renderer',
      'hono/jsx/dom',
      'hono/jsx/dom/client',
      'hono/jsx/dom/jsx-runtime',
      'hono/utils/url',
    ]),
  );

export const core = {
  builder: import.meta.resolve('@storybook/builder-vite'),
  renderer: fileURLToPath(new URL('./renderer/preset.mjs', import.meta.url)),
};

export const viteFinal: StorybookConfigVite['viteFinal'] = async (config) => {
  return {
    ...config,
    optimizeDeps: {
      ...config.optimizeDeps,
      include: mergeIncludes(config.optimizeDeps?.include),
    },
    plugins: [honoJsxPlugin(), ...(await withoutVitePlugins(config.plugins, HONOX_PLUGIN_NAMES))],
  };
};
