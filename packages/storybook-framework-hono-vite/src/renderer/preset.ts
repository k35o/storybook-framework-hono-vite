import { createRequire } from 'node:module';
import { fileURLToPath, pathToFileURL } from 'node:url';
import {
  getTypeScriptSpecifierForDocgen,
  isTypeScriptReadyForDocgen,
} from 'storybook/internal/common';
import type { Options, PresetPropertyFn } from 'storybook/internal/types';
import { resolveOptionalPeer } from './optional-peer.js';

export async function previewAnnotations(input: string[] = []) {
  return [...input, fileURLToPath(new URL('./entry-preview.mjs', import.meta.url))];
}

// Hono components take their props as a TypeScript type like React components do, so the docgen
// of @storybook/react reads them.
const REACT_DOCGEN_WORKER = '@storybook/react/internal/docgen-worker';

export const experimental_docgenProvider: PresetPropertyFn<'experimental_docgenProvider'> = async (
  existing = [],
  options,
) => {
  const moduleSpecifier = resolveOptionalPeer(REACT_DOCGEN_WORKER);
  if (moduleSpecifier === undefined) {
    return existing;
  }
  return [
    ...existing,
    {
      moduleSpecifier,
      options: { typeScriptSpecifier: await getTypeScriptSpecifierForDocgen(options) },
    },
  ];
};

export const isDocgenProviderEnabled = async (existing: boolean, options: Options) => {
  const worker = resolveOptionalPeer(REACT_DOCGEN_WORKER);
  if (worker === undefined) {
    return existing;
  }
  // The worker imports `typescript` from where @storybook/react is installed.
  const require = createRequire(worker);
  return isTypeScriptReadyForDocgen(
    (specifier) => pathToFileURL(require.resolve(specifier)).href,
    options,
    { apis: ['compiler', 'native'] },
  );
};
