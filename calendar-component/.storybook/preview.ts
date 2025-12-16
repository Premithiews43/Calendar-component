import type { Preview } from '@storybook/react';
import '../src/styles/globals.css';

const preview: Preview = {
  parameters: {
    controls: { expanded: true },
    options: {
      storySort: {
        order: ['Calendar', 'Primitives', 'Hooks', 'Utils']
      }
    }
  }
};

export default preview;
