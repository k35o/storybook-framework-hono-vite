import type { Meta, StoryObj } from 'storybook-framework-hono-vite';
import { expect } from 'storybook/test';
import { TodoFilter } from './todo-filter';

const meta = {
  component: TodoFilter,
  parameters: {
    hono: { request: '/' },
  },
} satisfies Meta<typeof TodoFilter>;

export default meta;

type Story = StoryObj<typeof meta>;

export const All: Story = {
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveTextContent('All');
  },
};

export const Active: Story = {
  parameters: {
    hono: { request: '/?filter=active' },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByRole('link', { current: 'page' })).toHaveTextContent('Active');
  },
};
