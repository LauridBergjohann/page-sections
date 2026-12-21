import {
  safeHref,
  type ImageData,
  type SectionMedia,
  type TimelineEvent,
  type VideoData
} from '@page-sections/core';
import { previewPages } from './documentPreview.js';
import { youtube } from './video.js';

function text(value: unknown): value is string {
  return typeof value === 'string' && !!value.trim();
}

function usableImage(image?: ImageData) {
  return (
    image &&
    text(image.src) &&
    typeof image.alt === 'string' &&
    (image.aspect === undefined || ['square', 'none', '4/3', '16/9', '2/1'].includes(image.aspect))
  );
}

function usableVideo(video?: VideoData) {
  if (!video || !text(video.src)) return false;
  if (
    video.captions !== undefined &&
    (!Array.isArray(video.captions) ||
      !video.captions.every(
        (track) => text(track?.src) && text(track.language) && text(track.label)
      ))
  )
    return false;
  if (video.mode === 'loop') {
    const controls = video.controls;
    return (
      video.provider === 'html5' &&
      safeHref(video.src) &&
      text(video.poster) &&
      text(video.label) &&
      text(controls?.play) &&
      text(controls.pause) &&
      text(controls.open) &&
      text(controls.error)
    );
  }
  if (video.mode !== undefined && video.mode !== 'player') return false;
  return video.provider === 'youtube'
    ? youtube(video.src)
    : video.provider === 'html5' && safeHref(video.src);
}

// Validate CMS payloads before mounting anything. Resource errors belong to the chosen component.
export function timelineMedia({ media, image }: TimelineEvent): SectionMedia | undefined {
  if (media?.kind === 'document') {
    const doc = media.document;
    if (text(doc?.label) && previewPages(doc.pages, doc.variant, 0).length) {
      return {
        kind: 'document',
        document: {
          ...doc,
          variant: doc.variant ?? 'compact',
          mode: doc.mode ?? 'enter'
        }
      };
    }
  }
  if (media?.kind === 'video' && usableVideo(media.video)) return media;
  const picture = media?.kind === 'image' && usableImage(media.image) ? media.image : image;
  if (picture && usableImage(picture)) {
    return { kind: 'image', image: { ...picture, aspect: picture.aspect ?? '16/9' } };
  }
}
