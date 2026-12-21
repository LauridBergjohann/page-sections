import { expect, it } from 'vitest';
import { render } from 'svelte/server';
import type { TimelineEvent } from '@page-sections/core';
import TimelineDetails from '../packages/svelte/src/TimelineDetails.svelte';
import { TimelineSection } from '../packages/svelte/src/index.js';

const image = { src: '/legacy.webp', alt: 'Original' };
const point = { id: 'one', title: 'Prototype', type: 'point', date: '2025' } as const;
const pages = Array.from({ length: 7 }, (_, i) => ({
  src: '/' + i + '.webp',
  width: 400,
  height: 600
}));
function details(media?: unknown, legacy = false) {
  const event = JSON.parse(JSON.stringify({ ...point, media, image: legacy ? image : undefined }));
  return render(TimelineDetails, { props: { event } }).body;
}

it('preserves the shorthand and passes responsive image properties through once', () => {
  expect(details(undefined, true)).toEqual(details({ kind: 'image', image }));
  const html = details(
    {
      kind: 'image',
      image: {
        src: '/new.webp',
        alt: 'New',
        aspect: 'square',
        objectFit: 'contain',
        srcset: '/large.webp 800w',
        sizes: '380px',
        srcDark: '/dark.webp'
      }
    },
    true
  );
  for (const token of [
    'alt="New"',
    '/new.webp',
    '/large.webp 800w',
    '380px',
    '/dark.webp',
    'contain'
  ])
    expect(html).toContain(token);
  expect(html).not.toContain('legacy');
});

it('uses only structurally usable media from JSON', () => {
  for (const media of [
    undefined,
    null,
    {},
    { kind: 'audio' },
    { kind: 'image', image: { src: '', alt: '' } },
    { kind: 'image', image: { ...image, aspect: 42 } },
    { kind: 'video', video: null },
    { kind: 'video', video: { provider: 'html5', mode: 'loop', src: '/clip' } },
    { kind: 'video', video: { provider: 'youtube', src: 'https://invalid.example/aqz-KE-bpKQ' } },
    { kind: 'video', video: { provider: 'html5', src: '/clip', captions: [null] } },
    { kind: 'document', document: { label: 'Empty', pages: [] } },
    { kind: 'document', document: { label: 'Invalid', pages: [null, { src: '/page' }] } },
    { kind: 'document', document: { label: ' ', pages } }
  ]) {
    expect(details(media)).not.toContain('class="media');
    expect(details(media, true)).toContain('/legacy.webp');
  }
});

it('defaults to three sheets on entry and respects static and scroll overrides', () => {
  const doc = (options = {}) =>
    details({ kind: 'document', document: { label: 'Notes', pages, ...options } }, true);
  expect(doc()).toContain('data-count="3"');
  expect(doc()).toContain('data-mode="enter"');
  expect(doc()).not.toContain('legacy');
  expect(doc({ variant: 'wide', mode: 'none' })).toContain('data-count="7"');
  expect(doc({ mode: 'none' })).toContain('data-mode="none"');
  expect(doc({ variant: 'auto', mode: 'scroll' })).toContain('data-mode="scroll"');
});

it('keeps native disclosures and links without preloading a player or the superseded picture', () => {
  const events: TimelineEvent[] = [
    {
      ...point,
      image,
      media: { kind: 'video', video: { provider: 'youtube', src: 'aqz-KE-bpKQ' } }
    },
    {
      id: 'two',
      type: 'period',
      title: 'Build',
      start: '2024',
      end: '2025',
      description: 'Build notes',
      action: { label: 'Read more', href: '/notes' },
      media: { kind: 'video', video: { provider: 'html5', src: '/film.webm' } }
    }
  ];
  const section = {
    id: 'test',
    title: 'Test',
    categories: [{ id: 'one', title: 'One', color: '#333', events }]
  };
  const html = render(TimelineSection, {
    props: { section: JSON.parse(JSON.stringify(section)) }
  }).body;
  expect(html.match(/<details /g)).toHaveLength(2);
  expect(html).not.toMatch(/<video|<iframe|legacy/);
  for (const token of [
    '/film.webm',
    'youtube-nocookie.com/embed/aqz-KE-bpKQ',
    'Build notes',
    'href="/notes"'
  ])
    expect(html).toContain(token);
});
