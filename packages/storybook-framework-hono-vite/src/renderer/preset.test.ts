import { mkdtemp, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';

const configDir = '/project/.storybook';

const createTypeScriptPackage = async (version: string) => {
  const directory = await mkdtemp(join(tmpdir(), 'typescript-'));
  await writeFile(join(directory, 'package.json'), JSON.stringify({ name: 'typescript', version }));
  return directory;
};

const presetOptions = (docgenSpecifier?: string) =>
  ({
    configDir,
    presets: {
      apply: async (name: string) => (name === 'typescript' ? { docgenSpecifier } : undefined),
    },
  }) as never;

describe('previewAnnotations', () => {
  it('appends the bundled preview entry to the existing annotations', async () => {
    const { previewAnnotations } = await import('./preset.js');

    const result = await previewAnnotations(['/tmp/custom-preview.mjs']);

    expect(result).toHaveLength(2);
    expect(result[0]).toBe('/tmp/custom-preview.mjs');
    expect(result[1]).toMatch(/src\/renderer\/entry-preview\.mjs$/);
  });
});

describe('experimental_docgenProvider', () => {
  it('adds the docgen of @storybook/react with the TypeScript the main config names', async () => {
    const { experimental_docgenProvider } = await import('./preset.js');

    const result = await experimental_docgenProvider(
      [{ moduleSpecifier: '/tmp/other-docgen.mjs' }],
      presetOptions('@typescript/native'),
    );

    expect(result).toEqual([
      { moduleSpecifier: '/tmp/other-docgen.mjs' },
      {
        moduleSpecifier: expect.stringMatching(
          /\/@storybook\/react\/dist\/docgen\/docgen-worker\.js$/,
        ),
        options: { typeScriptSpecifier: { specifier: '@typescript/native', configDir } },
      },
    ]);
  });
});

describe('isDocgenProviderEnabled', () => {
  it.each([
    ['6.0.3', true],
    ['7.1.2', true],
    ['7.0.2', false],
  ])('turns on the docgen server with TypeScript %s: %s', async (version, enabled) => {
    const { isDocgenProviderEnabled } = await import('./preset.js');

    const result = await isDocgenProviderEnabled(
      false,
      presetOptions(await createTypeScriptPackage(version)),
    );

    expect(result).toBe(enabled);
  });
});
