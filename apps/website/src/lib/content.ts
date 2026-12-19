import { base } from '#lib/paths.js';
import type { CardItem, ImageData, PageData } from '@page-sections/core';

import { photo, stories } from './photos.js';
export const landscape: ImageData = photo('lake', '100vw');
export const coast: ImageData = photo('cycle');
export const cards: CardItem[] = stories;

// Plain serializable data, independent of Svelte components and routing state.
export const editorial: PageData = {
  title: 'A field guide',
  sections: [
    {
      type: 'richText',
      id: 'data-story',
      title: 'A story from data',
      headline: 'A field guide to slower days',
      body: 'A small collection can start with **plain data**. These sections are rendered by `Sections`, using the same components as the examples above.',
      background: { color: 'standard' }
    },
    {
      type: 'image',
      id: 'data-image',
      title: 'An image from data',
      headline: 'Along the coastline',
      image: coast,
      imageSide: 'right',
      description:
        'An image, a description and a layout preference. No component imports belong in this content model.',
      background: { color: 'standard' }
    }
  ]
};
