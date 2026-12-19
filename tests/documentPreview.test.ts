import { render } from 'svelte/server';
import { expect, it } from 'vitest';
import type { DocumentPreviewData, SectionData } from '@page-sections/core';
import { DocumentPreview, Sections } from '../packages/svelte/src/index.js';
import { DocumentPreview as molecule } from '../packages/svelte/src/molecules/index.js';
import { previewPages, previewGeometry } from '../packages/svelte/src/documentPreview.js';

const pages = Array.from({ length: 30 }, (_, i) => ({
  src: '/sheets/' + (i + 1) + '.webp',
  width: 720,
  height: 1018
}));
const issue: DocumentPreviewData = { pages, label: 'Issue 8', href: '/issue.pdf' };
const html = (props: DocumentPreviewData) => render(DocumentPreview, { props }).body;

it('exports one molecule and renders a single labeled link with a compact SSR subset', () => {
  expect(DocumentPreview).toBe(molecule);
  const output = html(issue);
  expect(output.match(/<a /g)).toHaveLength(1);
  expect(output).toContain('href="/issue.pdf"');
  expect(output).toContain('aria-label="Issue 8"');
  expect(output.match(/alt=""/g)).toHaveLength(3);
  expect(output.match(/src="[^"]+"/g)).toEqual(
    [1, 16, 30].map((n) => 'src="/sheets/' + n + '.webp"')
  );
  expect(output).toContain('width="720"');
  expect(output).toContain('height="1018"');
  expect(output).not.toContain('tabindex');
});
it('keeps unlinked pages accessible, rejects unsafe links and omits empty content', () => {
  for (const href of [undefined, '', 'java\nscript:alert(1)']) {
    const output = html({ ...issue, href });
    expect(output).toContain('role="img"');
    expect(output).not.toMatch(/<a |href=|tabindex/);
  }
  for (const list of [[], [{ ...pages[0], width: 0 }], [{ ...pages[0], src: '' }]]) {
    expect(html({ ...issue, pages: list })).not.toContain('ps-document-preview');
  }
});
it('samples in reading order at container boundaries and honors overrides', () => {
  const indices = (width: number, variant: DocumentPreviewData['variant'] = 'auto') =>
    previewPages(pages, variant, width).map((s) => s.index + 1);
  expect(indices(369)).toEqual([1, 16, 30]);
  expect(indices(370)).toEqual([1, 8, 16, 23, 30]);
  expect(indices(599)).toEqual(indices(420));
  expect(indices(600)).toEqual([1, 6, 11, 16, 20, 25, 30]);
  expect(indices(240, 'wide')).toEqual(indices(680));
  expect(indices(680, 'compact')).toEqual(indices(0));
  expect(indices(320, 'standard')).toEqual(indices(420));
});
it('keeps one sheet upright and accepts mixed formats without invalid geometry', () => {
  const single = previewPages(pages.slice(0, 1), 'auto', 320);
  expect(previewGeometry(single, 0)[0]).toContain('--doc-turn:0');
  const pair = [
    pages[0],
    { src: '/view.webp', width: 960, height: 640, srcset: '/detail.webp 480w', sizes: '33vw' }
  ];
  const output = html({ ...issue, pages: pair, mode: 'none' });
  expect(output).toContain('srcset="/detail.webp 480w"');
  expect(output).toContain('sizes="33vw"');
  expect(output).toContain('data-mode="none"');
  expect(output).not.toMatch(/NaN|Infinity/);
});
it('renders document rows through Sections with independent actions and no empty column', () => {
  const sections: SectionData[] = [
    {
      type: 'mediaText',
      id: 'issue',
      title: 'Issue',
      headline: 'Light',
      media: { kind: 'document', document: issue },
      actions: [{ href: '/archive', label: 'Archive' }]
    }
  ];
  const output = render(Sections, {
    props: { sections: JSON.parse(JSON.stringify(sections)) }
  }).body;
  expect(output).toContain('ps-document-preview');
  expect(output).toContain('href="/archive"');
  expect(output.match(/id="issue-title"/g)).toHaveLength(1);
  const empty = render(Sections, {
    props: {
      sections: JSON.parse(JSON.stringify(sections), (key, value) => (key === 'pages' ? [] : value))
    }
  }).body;
  expect(empty).not.toContain('ps-content-block medium');
  expect(empty).toContain('href="/archive"');
});
