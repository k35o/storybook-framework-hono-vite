import { fileURLToPath } from 'node:url';
import { storybookTest } from '@storybook/addon-vitest/vitest-plugin';
import { playwright } from '@vitest/browser-playwright';
import honox from 'honox/vite';
import { defineConfig } from 'vite-plus';

const isVitest = process.env.VITEST === 'true';

export default defineConfig({
  fmt: {
    singleQuote: true,
  },
  staged: {
    '*.{js,ts,cjs,mjs,jsx,tsx,json,jsonc}': 'vp check --fix',
  },
  // Storybook removes honox() itself, but Vitest runs the stories with this config as it is, where
  // the dev server of honox() takes over the requests for the test files.
  plugins: isVitest ? [] : [honox()],
  test: isVitest
    ? {
        globals: true,
        projects: [
          {
            extends: true,
            plugins: [
              storybookTest({
                configDir: fileURLToPath(new URL('./.storybook', import.meta.url)),
                storybookScript: 'pnpm storybook --ci',
              }),
            ],
            test: {
              name: { label: 'storybook', color: 'magenta' },
              browser: {
                enabled: true,
                headless: true,
                provider: playwright({
                  contextOptions: {
                    reducedMotion: 'reduce',
                  },
                }),
                screenshotFailures: false,
                instances: [{ browser: 'chromium' }],
              },
            },
          },
        ],
      }
    : undefined,
});
