import { getContext, setContext } from 'svelte';

const defaults = {
  navigation: {
    main: 'Main navigation',
    menu: 'Open navigation',
    settings: 'Settings',
    breadcrumb: 'Breadcrumb',
    home: 'Home',
    contents: 'On this page',
    pages: 'Page navigation',
    mobilePages: 'Mobile pages',
    showPagesIn: 'Show pages in {title}'
  },
  media: { missing: 'Missing section media.' },
  popup: { close: 'Close popup' },
  dialog: { close: 'Close dialog' },
  timeline: {
    tags: 'Tags',
    close: 'Close details',
    categories: 'Categories',
    events: 'events',
    zoom: 'Zoom',
    present: 'Present',
    empty: 'No events to display. Choose a category or a different date range.'
  },
  carousel: { previous: 'Previous cards', next: 'Next cards' },
  code: {
    label: 'Code example',
    copy: 'Copy code',
    copied: 'Copied',
    error: 'Copy failed. Select and copy the code manually.'
  },
  footer: { social: 'Social media', menu: 'Footer navigation', links: 'Important links' }
};

type Labels = typeof defaults;
export type PageSectionsMessages = { [K in keyof Labels]?: Partial<Labels[K]> };

// A context reader belongs to the component tree, including during simultaneous SSR.
const MESSAGE_CONTEXT = Symbol('page-sections-messages');
export function useMessages(): () => Labels {
  return getContext<(() => Labels) | undefined>(MESSAGE_CONTEXT) ?? (() => defaults);
}

export function provideMessages(read: () => Labels) {
  setContext(MESSAGE_CONTEXT, read);
}

export function mergeMessages(inherited: Labels, local: PageSectionsMessages): Labels {
  const result = { ...inherited };
  function merge<K extends keyof Labels>(key: K) {
    const group = local[key];
    if (!group) return;
    const labels = { ...inherited[key] };
    for (const name in group) {
      const value = group[name];
      if (value !== undefined) labels[name] = value;
    }
    result[key] = labels;
  }
  for (const key of Object.keys(defaults) as (keyof Labels)[]) merge(key);
  return result;
}
