import { expect, fn } from 'storybook/test';
import preview from '../../.storybook/preview';
import { TodoItem } from './todo-item';

const meta = preview.meta({
  component: TodoItem,
  args: {
    onToggle: fn(),
    task: {
      completed: false,
      id: 'plan-storybook-example',
      note: 'Keep the example small enough to scan in one sitting.',
      title: 'Plan the Storybook example',
    },
  },
});

export const Active = meta.story({
  play: async ({ args, canvas, userEvent }) => {
    await userEvent.click(canvas.getByRole('button', { name: 'Mark done' }));
    await expect(args.onToggle).toHaveBeenCalledOnce();
  },
});

export const Completed = meta.story({
  args: {
    task: {
      completed: true,
      id: 'wire-hono-entrypoint',
      note: 'Render the initial HTML from the Hono route.',
      title: 'Wire the Hono entrypoint',
    },
  },
  play: async ({ canvas }) => {
    await expect(canvas.getByText('done')).toBeVisible();
    await expect(canvas.getByRole('button', { name: 'Mark active' })).toBeVisible();
  },
});
