import type { DecoratorFunction, LegacyStoryFn } from 'storybook/internal/types';
import { defaultDecorateStory } from 'storybook/preview-api';
import type { HonoRenderer } from './index.js';

export const applyDecorators = (
  storyFn: LegacyStoryFn<HonoRenderer>,
  decorators: DecoratorFunction<HonoRenderer>[],
): LegacyStoryFn<HonoRenderer> => {
  const Story = storyFn;

  return defaultDecorateStory((context) => <Story {...context} />, decorators);
};
