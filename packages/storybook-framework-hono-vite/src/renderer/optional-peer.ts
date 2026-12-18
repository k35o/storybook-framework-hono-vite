import { fileURLToPath } from 'node:url';
import { isModuleNotFoundError } from 'storybook/internal/common';

export const resolveOptionalPeer = (specifier: string) => {
  try {
    return fileURLToPath(import.meta.resolve(specifier));
  } catch (error) {
    if (isModuleNotFoundError(error)) {
      return undefined;
    }
    throw error;
  }
};
