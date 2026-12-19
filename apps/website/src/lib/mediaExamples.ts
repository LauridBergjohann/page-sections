import type {
  ComparisonData,
  DocumentPreviewData,
  LoopVideoData,
  SectionData
} from '@page-sections/core';
import { base } from '#lib/paths.js';
import { photo } from './photos.js';

const sheets = (prefix: string, count: number) =>
  Array.from({ length: count }, (_, i) => ({
    src: base + '/documents/' + prefix + (i + 1) + '.webp',
    width: 720,
    height: 1018
  }));
export const magazine: DocumentPreviewData = {
  label: 'Open Raster magazine, issue 08 (PDF)',
  href: base + '/documents/raster.pdf',
  pages: sheets('raster', 7)
};
export const manual: DocumentPreviewData = {
  label: 'Open assembly instructions (PDF, 3 pages)',
  href: base + '/documents/montage.pdf',
  pages: sheets('l01-', 3),
  mode: 'enter'
};

export function clip(name: 'desk' | 'ratchet'): LoopVideoData {
  const desk = name === 'desk';
  const subject = desk ? 'mouse' : 'ratchet';
  return {
    provider: 'html5',
    mode: 'loop',
    src: base + '/media/' + name + '.webm',
    poster: base + '/media/' + name + '.webp',
    label: desk
      ? 'A desk seen from above, zooming in on the mouse and back out'
      : 'A ratchet head enlarges while a small locator tracks the view',
    width: 1440,
    height: desk ? 900 : 1000,
    objectPosition: desk ? '75% 53%' : 'center',
    controls: {
      play: 'Play ' + subject + ' clip',
      pause: 'Pause ' + subject + ' clip',
      open: 'Open ' + subject + ' clip',
      error: 'Video unavailable.'
    }
  };
}
const wide = '(max-width: 1536px) 100vw, 1488px';
export const daylight: ComparisonData = {
  a: { label: 'Daylight', image: photo('pavilion', wide) },
  b: { label: 'Blue hour', image: photo('blue', wide) },
  description:
    'In daylight the glass reflects the trees. At blue hour the lit ceiling and the chairs stand out against the water.',
  unavailable: 'This view could not be loaded.'
};
export const detail: ComparisonData = {
  mode: 'toggle',
  a: { label: 'Full scene', image: photo('glass') },
  b: { label: 'Detail', image: photo('detail') },
  description: 'The tighter crop shows individual drops and the light refracted through the base.',
  unavailable: 'This view could not be loaded.'
};
export const rows: SectionData[] = [
  {
    type: 'mediaText',
    id: 'orientation',
    title: 'Orientation',
    eyebrow: 'Orientation',
    headline: 'Zoom in. Keep your bearings.',
    introduction:
      'Inspect the ratchet head while a small view of the whole tool shows where you are.',
    media: { kind: 'video', video: clip('ratchet') },
    mediaWidth: 60,
    spacing: 'spacious',
    actions: [
      { label: 'Inspect the ratchet', href: base + '/media/ratchet.webm', variant: 'primary' },
      { label: 'See the zoom layout', href: base + '/sections/media-text/' }
    ]
  },
  {
    type: 'mediaText',
    id: 'grain',
    title: 'Woodwork',
    eyebrow: 'At the bench',
    headline: 'Read the grain.',
    introduction:
      'Each pass of the plane leaves a curl of oak. The light from the window picks out the newly cut edge.',
    media: { kind: 'image', image: photo('plane') },
    mediaSide: 'right',
    mediaWidth: 40,
    bleed: true,
    spacing: 'loose',
    background: { color: 'muted', size: 'full' },
    actions: [
      { label: 'Study the shavings', href: base + '/photos/plane-1536.webp' },
      { label: 'Explore image layouts', href: base + '/sections/image/' }
    ]
  },
  {
    type: 'comparison',
    id: 'slider',
    title: 'Daylight and blue hour',
    headline: 'One pavilion, two kinds of light.',
    eyebrow: 'On the lake',
    layout: 'wide',
    spacing: 'loose',
    comparison: daylight,
    actions: [
      { label: 'Compare a detail', href: '#toggle' },
      { label: 'Build a comparison', href: base + '/sections/comparison/' }
    ]
  }
];
