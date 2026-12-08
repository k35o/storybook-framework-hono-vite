import addonA11y from '@storybook/addon-a11y';
import addonDocs from '@storybook/addon-docs';
import { definePreview, type Decorator } from 'storybook-framework-hono-vite';
import { palette } from '../app/lib/theme';

const withDarkShell: Decorator = (Story, { viewMode }) => (
  <div
    style={{
      background: palette.panel,
      color: palette.text,
      fontFamily:
        '"IBM Plex Sans", "Segoe UI", ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, sans-serif',
      minHeight: viewMode === 'docs' ? undefined : '100vh',
      padding: '2rem',
    }}
  >
    <Story />
  </div>
);

export default definePreview({
  addons: [addonA11y(), addonDocs()],
  decorators: [withDarkShell],
  tags: ['autodocs'],
  parameters: {
    layout: 'fullscreen',
    a11y: {
      test: 'error',
    },
  },
});
