import { expect, it } from 'vitest';
import { render } from 'svelte/server';
import { MediaGridSection, Sections } from '../packages/svelte/src/index.js';
import { MediaGridSection as Organism } from '../packages/svelte/src/organisms/index.js';
import type { MediaGridSectionData } from '@page-sections/core';
import MediaGridExample from './MediaGridExample.svelte';

const grid: MediaGridSectionData = {
  id: 'field', type: 'mediaGrid', title: 'Field guide', headline: 'Field guide',
  mediaAspect: '4/3', mediaFit: 'contain',
  items: [
    { id: 'photo', eyebrow: 'Visit', headline: 'Base', introduction: 'Welcome',
      media: { kind: 'image', image: { src: '/base.webp', alt: 'A tent', objectFit: 'cover' } },
      content: { blocks: [{ type: 'itemList', items: [{ id: 'maps', title: 'Maps', quantity: 2 }] }] },
      actions: [{ label: 'Details', href: '/details' }] },
    { id: 'video', media: { kind: 'video', video: {
      provider: 'html5', src: '/trip.mp4', width: 800, height: 600, label: 'Tour'
    } } },
    { id: 'sheet', media: { kind: 'document', document: {
      label: 'Guide', href: '/guide.pdf', pages: [{ src: '/cover.webp', width: 300, height: 500 }]
    } } }
  ]
};

it('renders all three media kinds and readable copy from a JSON roundtrip via Sections', () => {
  expect(Organism).toBe(MediaGridSection);
  const html = render(Sections, { props: { sections: JSON.parse(JSON.stringify([grid])) } }).body;
  expect(html.match(/<section\b/g)).toHaveLength(1);
  expect(html.match(/role="article"/g)).toHaveLength(3);
  expect(html.match(/--ps-content-block-span-l: 6/g)).toHaveLength(3);
  expect(html).toMatch(/<h2.*Field guide.*base.webp.*Visit.*<h3.*Base.*Welcome.*2×.*Maps.*href="\/details"/s);
  expect(html).toMatch(/--aspect: 4\/3.*--image-fit: contain/s);
  expect(html).toMatch(/<video[^>]*controls[^>]*800 \/ 600/);
  expect(html).toContain('href="/guide.pdf"');
  expect(html).not.toContain('ps-card');
});

it('supports direct use, text-only entries, three columns and an incomplete row', () => {
  const html = render(MediaGridSection, { props: { section: {
    id: 'direct', title: 'Label', itemSpan: { m: 4, l: 4 },
    items: [
      { id: 'heading', headline: 'Heading' },
      { id: 'text', content: { body: 'Text' } },
      { id: 'links', actions: [{ label: 'Link', href: '/link' }] },
      { id: 'last', headline: 'Last', media: { kind: 'document', document: { label: 'Empty', pages: [] } } },
      { id: 'blank' }
    ]
  } } }).body;
  expect(html.match(/--ps-content-block-span-l: 4/g)).toHaveLength(4);
  expect(html.match(/<h2\b/g)).toHaveLength(2);
  expect(html).toMatch(/Heading.*Text.*Link.*Last/s);
  expect(html).not.toMatch(/visual|<h3|Missing section media/);
});

it('uses the parent level, scopes panel headings and registers only sections', () => {
  const html = render(MediaGridExample).body;
  expect(html).toMatch(/<h2.*Guide.*<h3.*Chapter.*Custom route.*<h4.*Route.*<h5.*Notes/s);
  expect(html).toContain('src="/map.svg"');
  expect(html).not.toContain('Custom file');
  expect(html).toContain('href="#chapter"');
  expect(html).not.toMatch(/href="#(route|file)"/);
});
