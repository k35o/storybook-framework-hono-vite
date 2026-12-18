import { describe, expect, it } from 'vitest';
import { resolveOptionalPeer } from './optional-peer.js';

describe('resolveOptionalPeer', () => {
  it('resolves a peer dependency the project has installed to its file', () => {
    expect(resolveOptionalPeer('@storybook/react/internal/docgen-worker')).toMatch(
      /\/@storybook\/react\/dist\/docgen\/docgen-worker\.js$/,
    );
  });

  it('resolves nothing for a peer dependency the project has not installed', () => {
    expect(resolveOptionalPeer('@storybook/not-installed/internal/docgen-worker')).toBeUndefined();
  });

  it('throws when the installed package no longer exports the path', () => {
    expect(() => resolveOptionalPeer('@storybook/react/internal/not-exported')).toThrow();
  });
});
