import { expect, it } from 'vitest';
import { render } from 'svelte/server';
import { ItemList, RichTextContent } from '../packages/svelte/src/index.js';
import { ItemList as Molecule } from '../packages/svelte/src/molecules/index.js';
import type { ItemListBlock, ItemListItem, RichTextContentData } from '@page-sections/core';

const items: ItemListItem[] = [
  { id: 'zero', title: 'Remaining', quantity: 0 },
  { id: 'name', title: '<em>Field notes</em>', description: 'Read <script> safely.' },
  { id: 'many', title: 'Rock'.repeat(100), quantity: 123, description: 'Basalt'.repeat(100) }
];

it('shares a quantity column across mixed rows and escapes all copy', () => {
  expect(Molecule).toBe(ItemList);
  const html = render(ItemList, { props: { items } }).body;
  expect(html).toMatch(/<ul [^>]*quantities/);
  expect(html.match(/<li\b/g)).toHaveLength(3);
  expect(html.match(/\d+×/g)).toEqual(['0×', '123×']);
  expect(html.match(/<strong\b/g)).toHaveLength(2);
  expect(html).toContain('&lt;em');
  expect(html).toContain('&lt;script');
  expect(html).toContain(items[2].title);
  expect(html).toContain(items[2].description);
});

it('omits the quantity track or the entire list when unused', () => {
  const list = (items: ItemListItem[]) => render(ItemList, { props: { items } }).body;
  expect(list([{ id: 'only', title: 'Guide' }])).not.toMatch(/quantit|×|<strong/);
  expect(list([])).not.toMatch(/<(ul|li)\b/);
});

it('preserves ordinary lists, paragraphs and addresses alongside nested item lists', () => {
  const inventory: ItemListBlock = { type: 'itemList', items };
  const content: RichTextContentData = {
    blocks: [
      { type: 'paragraph', text: 'Expedition' },
      { type: 'list', items: ['One', 'Two'] },
      inventory,
      { type: 'address', name: 'Base', lines: ['Observatory'] },
      { type: 'panel', title: 'Details', blocks: [
        { type: 'panel', blocks: [inventory, { type: 'list', ordered: true, items: ['First'] }] }
      ] }
    ]
  };
  const html = render(RichTextContent, { props: { content: JSON.parse(JSON.stringify(content)) } }).body;
  expect(html).toMatch(/Expedition.*<ul\b.*One.*Two.*0×.*<address.*Base.*Details.*0×.*<ol\b.*First/s);
  expect(html.match(/ps-item-list/g)).toHaveLength(2);
});
