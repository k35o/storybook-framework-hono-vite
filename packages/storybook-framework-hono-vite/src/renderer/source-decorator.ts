import { isValidElement } from 'hono/jsx/dom';
import {
  SNIPPET_INDENT,
  SourceType,
  UnprintableArgError,
  fitsOnLine,
  printOpeningTag,
  printValue,
} from 'storybook/internal/docs-tools';
import type { DecoratorFunction, StoryContext } from 'storybook/internal/types';
import { emitTransformCode, useEffect } from 'storybook/preview-api';
import type { HonoRenderer } from './index.js';
import { render } from './render.js';

const isAttributeName = (name: string) => /^[A-Za-z_][A-Za-z0-9_:-]*$/.test(name);

// JSX has no escapes in an attribute string, and decodes entities and folds line breaks in it.
const isAttributeText = (text: string) => !/["&\r\n]/.test(text);

// JSX text cannot hold braces or tags, decodes entities and folds line breaks in it, and drops the
// whitespace at the ends of a line of its own.
const isChildText = (text: string) => !/[{}<>&\r\n]|^\s|\s$/.test(text);

// A function has no literal, and stories pass one for every action such as `fn()`, so it prints as
// an empty function rather than leaving the story without a snippet.
const printExpression = (name: string, value: unknown) =>
  typeof value === 'function' ? '() => {}' : printValue(value, name, { opaque: isValidElement });

const printAttribute = ([name, value]: [string, unknown]) => {
  if (value === true) {
    return name;
  }
  return typeof value === 'string' && isAttributeText(value)
    ? `${name}="${value}"`
    : `${name}={${printExpression(name, value)}}`;
};

const printChildren = (value: unknown) =>
  typeof value === 'string' && isChildText(value)
    ? value
    : `{${printExpression('children', value)}}`;

const printElement = (name: string, { children, ...props }: Record<string, unknown>) => {
  const attributes = Object.entries(props)
    .filter(([, value]) => value !== undefined)
    .map(printAttribute);
  if (children === undefined) {
    return printOpeningTag({ open: `<${name}`, attributes, close: '/>' }).text;
  }

  const content = printChildren(children);
  const opening = printOpeningTag({ open: `<${name}`, attributes, close: '>' });
  const line = `${opening.text}${content}</${name}>`;
  return !opening.broken && fitsOnLine(line)
    ? line
    : `${opening.text}\n${SNIPPET_INDENT}${content}\n</${name}>`;
};

const printSnippet = ({
  args,
  component,
  originalStoryFn,
  parameters,
}: StoryContext<HonoRenderer>) => {
  const source = parameters.docs?.source;
  if (
    parameters.__isPortableStory ||
    originalStoryFn !== render ||
    source?.code ||
    source?.type === SourceType.CODE ||
    !component?.name ||
    !Object.keys(args).every(isAttributeName)
  ) {
    return undefined;
  }

  try {
    return printElement(component.name, args);
  } catch (error) {
    if (error instanceof UnprintableArgError) {
      return undefined;
    }
    throw error;
  }
};

export const sourceDecorator: DecoratorFunction<HonoRenderer> = (storyFn, context) => {
  const snippet = printSnippet(context);
  // The Code panel drops a snippet that arrives before it has switched to the story, and the
  // effect waits until the story has rendered.
  useEffect(() => {
    if (snippet !== undefined) {
      void emitTransformCode(snippet, context);
    }
  });

  return storyFn();
};
