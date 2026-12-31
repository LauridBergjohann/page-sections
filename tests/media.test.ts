import { expect, it } from 'vitest';
import { render } from 'svelte/server';
import { Video, Sections, HeroSection } from '../packages/svelte/src/index.js';
import type { LoopVideoData, SectionData } from '@page-sections/core';

const video: LoopVideoData = {
  provider: 'html5',
  mode: 'loop',
  label: 'Film',
  src: '/film.webm',
  poster: '/film.webp',
  controls: { play: 'Start', pause: 'Stop', open: 'Open', error: 'Error' }
};
const image = { src: '/photo.webp', alt: 'Photo' };
it('keeps player defaults and validates YouTube and loop combinations offline', () => {
  const player = render(Video, {
    props: {
      video: {
        provider: 'html5',
        src: '/demo',
        captions: [{ src: '/demo.vtt', language: 'en', label: 'English' }]
      },
      label: 'Tour'
    }
  }).body;
  for (const token of [
    'controls',
    'playsinline',
    'preload="metadata"',
    '/demo.vtt',
    'aria-label="Tour"'
  ])
    expect(player).toContain(token);
  expect(player).not.toMatch(/muted|autoplay/);
  const youtube = (src: string) =>
    render(Video, { props: { video: { provider: 'youtube', src }, label: 'Film' } }).body;
  expect(youtube('https://youtu.be/aqz-KE-bpKQ')).toContain(
    'youtube-nocookie.com/embed/aqz-KE-bpKQ'
  );
  expect(youtube('https://invalid.example/aqz-KE-bpKQ')).toContain('Invalid YouTube');
  expect(
    render(Video, {
      props: { video: JSON.parse(JSON.stringify({ ...video, provider: 'youtube' })) }
    }).body
  ).toContain('Invalid loop');
  expect(
    render(HeroSection, {
      props: { section: JSON.parse(JSON.stringify({ id: 'hero', title: 'Hero', image, video })) }
    }).body
  ).not.toContain('<video');
});
it('renders serializable media without scripting or duplicate headings', () => {
  const sections: SectionData[] = [
    { type: 'hero', id: 'intro', title: 'Intro', video },
    {
      type: 'mediaText',
      id: 'row',
      title: 'Row',
      headline: 'Study',
      headingLevel: 3,
      media: { kind: 'video', video },
      actions: [{ href: '/read', label: 'Read' }]
    },
    {
      type: 'comparison',
      id: 'pair',
      title: 'Compare',
      comparison: {
        a: { label: 'One', image },
        b: { label: 'Two', image },
        description: 'Change',
        unavailable: 'Unavailable'
      }
    }
  ];
  const html = render(Sections, { props: { sections: JSON.parse(JSON.stringify(sections)) } }).body;
  expect(html.match(/id="row-title"/g)).toHaveLength(1);
  expect(html).toContain('<h3');
  expect(html).toContain('href="/read"');
  expect(html.match(/href="\/film.webm"/g)).toHaveLength(2);
  expect(html.match(/src="\/photo.webp"/g)).toHaveLength(2);
  expect(html).not.toMatch(/autoplay|<button|type="range"|src="\/film.webm"/);
});

it('renders a chapter list with native time fragments and safe video controls before hydration', () => {
  const chapters = [
    { label: 'Intro', start: 0 },
    { label: 'Close-up', start: 2.5 },
    { label: 'Duplicate', start: 2.5 },
    { label: 'Invalid', start: -1 }
  ];
  const renderFilm = (src: string) =>
    render(Sections, {
      props: {
        sections: [
          {
            type: 'videoChapters',
            id: 'film',
            title: 'Film',
            autoplay: true,
            loop: true,
            video: { src, poster: '/poster.webp', label: 'Product tour' },
            chapters
          }
        ]
      }
    }).body;
  const html = renderFilm('/tour.mp4');
  expect(html).toContain('href="/tour.mp4#t=0"');
  expect(html).toContain('href="/tour.mp4#t=2.5"');
  expect(html).toContain('aria-label="Product tour"');
  expect(html).toContain('controls');
  expect(html).toContain('playsinline');
  expect(html).not.toMatch(/autoplay|Duplicate|Invalid|<button/);
  expect(renderFilm('javascript:alert(1)')).not.toContain('javascript:');
});

it('keeps stacked reading order in server markup independent of the desktop side', () => {
  for (const stackOrder of [undefined, 'media-first', 'text-first'] as const) {
    for (const mediaSide of ['left', 'right'] as const) {
      const row = {
        type: 'mediaText',
        id: 'layout',
        title: 'Layout',
        headline: 'Read this',
        media: { kind: 'image', image },
        mediaSide,
        stackOrder
      } as const;
      const body = render(Sections, { props: { sections: [row] } }).body;
      expect(body).toContain('Read this');
      expect(body).toContain('<img');
      expect(body.indexOf('<img') < body.indexOf('Read this')).toBe(stackOrder !== 'text-first');
    }
  }
});
