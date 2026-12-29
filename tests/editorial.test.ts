import ProviderLabels from './ProviderLabels.svelte';
import { expect, it } from 'vitest';
import { render } from 'svelte/server';
import { extractSectionText, type SectionData } from '@page-sections/core';
import { validatePage, validateSections } from '@page-sections/core/validation';
import { DocumentPreview, Sections } from '../packages/svelte/src/index.js';

const image = { src: '/image.svg', alt: 'A view' };
const link = { type: 'link', text: 'rules', href: '/help?tag=ux&tag=ui' } as const;
const action = { label: 'Learn more', href: '/reference' };
const card = {
  id: 'sample',
  title: 'Example',
  description: 'Cases',
  footer: [link],
  actions: [action]
};
const video = { src: '/film.mp4', poster: '/film.jpg', label: 'Film', provider: 'html5' } as const;
const doc = {
  label: 'Guide',
  pages: [{ src: '/one', width: 20, height: 30 }],
  href: '/doc.pdf',
  download: 'guide.pdf'
};
const prose = {
  type: 'richText',
  id: 'intro',
  title: 'Intro',
  introductionContent: {
    blocks: [{ type: 'paragraph', text: [{ type: 'text', text: 'Read the ' }, link] }]
  },
  blocks: [
    {
      type: 'paragraph',
      text: [
        { type: 'strong', text: 'Sea' },
        { type: 'text', text: 'side' }
      ]
    },
    {
      type: 'panel',
      title: 'Panel',
      blocks: [
        { type: 'address', name: 'Ada', lines: ['Street'] },
        {
          type: 'itemList',
          items: [{ id: 'one', quantity: 2, title: 'Apples', description: 'Green' }]
        },
        { type: 'list', items: ['Day', 'Night'] }
      ]
    }
  ]
} satisfies SectionData;
const tree: SectionData[] = [
  { type: 'heading', title: 'Heading', id: 'heading' },
  {
    type: 'grid',
    id: 'outer',
    title: 'Grid',
    blocks: [{ id: 'a', span: { xs: 4 }, sections: [prose] }]
  },
  { type: 'hero', title: 'Hero', id: 'hero', image, actions: [action] },
  { type: 'panel', id: 'panel', title: 'Panel', blocks: [] },
  { type: 'image', id: 'img', title: 'Still', image, description: 'Caption' },
  {
    type: 'mediaText',
    id: 'media',
    title: 'Text',
    media: { kind: 'document', document: doc },
    content: { body: 'Body' }
  },
  {
    type: 'mediaGrid',
    id: 'group',
    title: 'Collection',
    items: [
      {
        id: 'a',
        introductionContent: { blocks: [{ type: 'paragraph', text: [link] }] },
        media: { kind: 'video', video }
      }
    ]
  },
  { type: 'video', id: 'video', title: 'Video', video },
  {
    type: 'videoChapters',
    id: 'chapters',
    title: 'Chapters',
    video,
    chapters: [{ label: 'Overview', start: 0 }]
  },
  {
    type: 'comparison',
    id: 'comparison',
    title: 'Compare',
    comparison: {
      a: { image, label: 'A' },
      b: { image, label: 'B' },
      description: 'Difference',
      unavailable: 'Offline'
    }
  },
  { type: 'cardGrid', id: 'cards', title: 'Cards', list: [card] },
  { type: 'carousel', id: 'slides', title: 'Slides', list: [card] },
  { type: 'features', id: 'features', title: 'Features', list: [{ ...card, icon: 'layers' }] },
  { type: 'code', id: 'code', title: 'Sample', code: 'const secret = 1;' },
  {
    type: 'timeline',
    id: 'time',
    title: 'History',
    categories: [
      {
        id: 'work',
        color: 'red',
        title: 'Work',
        events: [
          {
            type: 'point',
            id: 'now',
            date: '2024-02-29',
            title: 'Step',
            description: { body: 'Milestone' },
            tags: ['Launch']
          },
          {
            type: 'period',
            id: 'then',
            start: '2025',
            title: 'Ongoing',
            media: { kind: 'image', image }
          }
        ]
      }
    ]
  }
];
it('checks all built-ins and extracts nested text without internal values', () => {
  expect(validatePage(JSON.parse(JSON.stringify({ title: 'Example', sections: tree })))).toEqual(
    []
  );
  const text = extractSectionText(tree);
  for (const s of [
    'Read the rules',
    'Seaside',
    'Ada',
    'Street',
    '2× Apples',
    'Green',
    'Night',
    'Guide',
    'Overview',
    'Difference',
    'Milestone'
  ])
    expect(text).toContain(s);
  for (const s of ['image.svg', '/help', 'Launch', 'Learn more', 'const secret', 'layers'])
    expect(text).not.toContain(s);
  const words = extractSectionText(tree, {
    headings: false,
    captions: false,
    actions: true,
    code: true,
    metadata: true,
    descriptions: false
  });
  for (const s of ['Guide', 'Intro', 'Caption', 'Cases', 'Green', 'Milestone'])
    expect(words).not.toContain(s);
  for (const s of ['Learn more', 'Launch', 'const secret']) expect(words).toContain(s);
  expect(
    extractSectionText([{ type: 'richText', title: 'Test', id: 'post', body: '**hello**' }], {
      headings: false,
      markdown: (s) => s.replaceAll('*', '')
    })
  ).toBe('hello');
});
it('collects independent errors with stable fields and shared nested anchor IDs', () => {
  const issues = validatePage({
    title: 'Page',
    sections: [
      prose,
      {
        type: 'grid',
        id: 'layout',
        title: 'Grid',
        blocks: [
          {
            id: 'cell',
            sections: [
              {
                type: 'mediaText',
                id: 'intro',
                title: 'Read',
                media: { kind: 'image', image: { src: '/a' }, video }
              },
              { type: 'unregistered', id: 'Bad ID', title: 'Custom' }
            ]
          }
        ]
      }
    ]
  });
  const base = ['sections', 1, 'blocks', 0, 'sections'];
  expect(issues).toEqual(
    expect.arrayContaining([
      { path: [...base, 0, 'id'], code: 'duplicate-section-id' },
      { path: [...base, 0, 'media', 'image', 'alt'], code: 'missing-image-description' },
      { path: [...base, 0, 'media', 'video'], code: 'conflicting-media' },
      { path: [...base, 1, 'id'], code: 'invalid-section-id' },
      { path: [...base, 1, 'type'], code: 'unknown-section-type' }
    ])
  );
});
it('checks extension payloads without assuming the application model', () => {
  const section = { type: 'price' as const, id: 'price', title: 'Ticket', amount: 3 };
  expect(
    extractSectionText([section], { extractors: { price: (item) => String(item.amount) } })
  ).toBe('3');
  expect(
    validateSections([section], {
      extensions: { price: () => [{ path: ['amount'], code: 'missing-unit' }] }
    })
  ).toEqual([{ path: [0, 'amount'], code: 'missing-unit' }]);
  expect(validateSections([{ ...section, type: 'constructor' }])[0].code).toBe(
    'unknown-section-type'
  );
});
it('rejects invalid variants, incomplete media, unsafe links, dates and chapters', () => {
  for (const fields of [
    { type: 'richText', body: 'Text', blocks: [] },
    {
      type: 'richText',
      blocks: [{ type: 'paragraph', text: [{ ...link, href: 'javascript:void(0)' }] }]
    },
    { type: 'hero', image, video },
    { type: 'video', video: { ...video, mode: 'loop' } },
    { type: 'videoChapters', video, chapters: [{ start: 1, label: 'One' }] },
    {
      type: 'timeline',
      categories: [
        {
          id: 'a',
          title: 'A',
          color: 'red',
          events: [{ type: 'point', title: 'One', id: 'a', date: '2025-02-29' }]
        }
      ]
    },
    { type: 'mediaText', media: { kind: 'document', document: { ...doc, href: undefined } } },
    {
      type: 'mediaText',
      media: { kind: 'document', document: { ...doc, pages: [{ src: 'a', width: 0, height: 1 }] } }
    },
    { type: 'grid', blocks: [{ id: 'a', sections: null }] },
    { type: 'heading', headingLevel: 7 },
    { type: 'features', list: [null] },
    { type: 'code' }
  ])
    expect(
      validateSections([{ title: 'Sample', id: 'test', ...fields }]),
      JSON.stringify(fields)
    ).not.toEqual([]);
});
it('supports native file names, boolean download, fallback and escaped inline introductions', () => {
  const html = (
    props:
      | typeof doc
      | (Omit<typeof doc, 'download' | 'href'> & { download?: boolean | string; href?: string })
  ) => render(DocumentPreview, { props }).body;
  expect(html(doc)).toContain('download="guide.pdf"');
  expect(html({ ...doc, download: true })).toMatch(/<a [^>]*download/);
  expect(html({ ...doc, download: false })).not.toContain('download');
  expect(html({ ...doc, href: 'javascript:void(0)' })).not.toContain('download');
  const output = render(Sections, { props: { sections: [prose] } }).body;
  expect(output).toContain('href="/help?tag=ux&amp;tag=ui"');
});

it('isolates nested translations across server renders and siblings', async () => {
  const page = async (label: string) => {
    const messages = { navigation: { breadcrumb: label }, popup: { close: label + ' close' } };
    return (await render(ProviderLabels, { props: { messages } })).body;
  };
  const names = ['English', 'Deutsch', 'Italiano'];
  const pages = await Promise.all(names.map(page));
  pages.forEach((html, i) => {
    for (const name of [
      names[i],
      names[i] + ' close',
      'Nested home',
      'Local close',
      'Breadcrumb',
      'Home'
    ]) {
      expect(html).toContain('aria-label="' + name + '"');
    }
    expect(html).not.toContain(names[(i + 1) % names.length] + ' close');
  });
});
