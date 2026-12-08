import { definePreview as definePreviewBase } from 'storybook/internal/csf';
import type {
  AddonTypes,
  Meta as CsfMeta,
  Preview as CsfPreview,
  Story as CsfStory,
  InferTypes,
  MetaInput,
  MetaTypes,
  PreviewAddon,
  PreviewAddonEntry,
  StoryArgs,
  TypedMetaArgKeys,
} from 'storybook/internal/csf';
import type {
  Args,
  ArgsStoryFn,
  DecoratorFunction,
  ProjectAnnotations,
  StoryAnnotations,
} from 'storybook/internal/types';
import * as entryPreview from './entry-preview.js';
import type { HonoTypes } from './index.js';

/**
 * Creates the preview of a CSF Factories (CSF 4) project. Default-export it from
 * `.storybook/preview.tsx`, then write stories with `preview.meta()` and `meta.story()`.
 *
 * A CSF Factories preview only loads the annotations it is given, so list the addons whose preview
 * annotations you use, such as `addons: [addonA11y()]`.
 */
export function definePreview<Addons extends PreviewAddonEntry[] = []>(
  input: { addons?: Addons } & ProjectAnnotations<HonoTypes & InferTypes<Addons>>,
): HonoPreview<HonoTypes & InferTypes<Addons>> {
  // `entryPreview` adds no types, so the addons are typed by the user's addons alone. The base
  // preview types `meta()` for any renderer; `HonoPreview` only narrows its input to Hono components.
  return definePreviewBase({
    ...input,
    addons: [entryPreview, ...(input.addons ?? [])] as PreviewAddon<InferTypes<Addons>>[],
  }) as HonoPreview<HonoTypes & InferTypes<Addons>>;
}

export interface HonoPreview<T extends AddonTypes> extends Omit<
  CsfPreview<HonoTypes & T>,
  'meta' | 'type'
> {
  /** Adds types to the metas created from the returned preview, such as args no component has. */
  type<R>(): HonoPreview<T & R>;

  meta<
    TArgs extends Args,
    Decorators extends DecoratorFunction<HonoTypes & T, any>,
    TMetaArgKeys extends PropertyKey = never,
  >(
    meta: {
      render?: ArgsStoryFn<HonoTypes & T, TArgs & T['args']>;
      component?: (props: TArgs) => unknown;
    } & MetaInput<HonoTypes & T, TArgs, Decorators, TMetaArgKeys>,
  ): HonoMeta<MetaTypes<HonoTypes & T, TArgs, Decorators, TMetaArgKeys>, TMetaArgKeys>;
}

/**
 * The meta returned by `preview.meta()`. Args set in meta are optional in its stories; the other
 * required args must be set by each story.
 */
export interface HonoMeta<
  T extends HonoTypes,
  TMetaArgKeys extends PropertyKey = never,
> extends CsfMeta<T, TMetaArgKeys> {
  /** Creates a story whose `render` reads no args, so it needs none of the required args. */
  story<
    TInput extends
      | (() => HonoTypes['storyResult'])
      | (StoryAnnotations<T, T['args']> & {
          render: () => HonoTypes['storyResult'];
        }),
  >(
    story: TInput,
  ): CsfStory<T, TInput extends () => HonoTypes['storyResult'] ? { render: TInput } : TInput>;

  story<TInput extends StoryAnnotations<T, T['args'], StoryArgs<T['args'], TMetaArgKeys>>>(
    story: TInput,
  ): CsfStory<T, TInput>;

  /** Creates a story with no annotations, once meta has set every required arg. */
  story(
    ..._args: Partial<T['args']> extends StoryArgs<T['args'], TMetaArgKeys> ? [] : [never]
  ): CsfStory<T, {}>;

  /** Adds types to the stories created from the returned meta, such as an arg only one story has. */
  type<S>(): HonoMeta<T & S, TypedMetaArgKeys<TMetaArgKeys, S>>;
}
