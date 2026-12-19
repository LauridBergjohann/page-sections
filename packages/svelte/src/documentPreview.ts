import type { DocumentPreviewData, DocumentPreviewPage } from '@page-sections/core';

const caps = { compact: 3, standard: 5, wide: 7 };

export function previewPages(
  pages: DocumentPreviewData['pages'],
  variant: DocumentPreviewData['variant'],
  width: number
) {
  // Start with the compact subset on the server. Its first, middle and last
  // sheets are also present in both larger selections after hydration.
  const cap =
    variant === 'compact' || variant === 'standard' || variant === 'wide'
      ? caps[variant]
      : width < 370
        ? 3
        : width < 600
          ? 5
          : 7;
  const valid = Array.isArray(pages)
    ? pages.filter(
        (page: DocumentPreviewPage) =>
          typeof page?.src === 'string' &&
          page.src.trim() &&
          Number.isFinite(page.width) &&
          page.width > 0 &&
          Number.isFinite(page.height) &&
          page.height > 0
      )
    : [];
  return Array.from({ length: Math.min(cap, valid.length) }, (_, i) => {
    const index = valid.length <= cap ? i : Math.round((i * (valid.length - 1)) / (cap - 1));
    return { page: valid[index], index };
  });
}

// Work in units of one portrait sheet's height. Constrain wide pages by width.
// The center-to-center span leaves more overlap in compact stacks.
const spans = [0, 0, 0.68, 0.9, 1.27, 1.45, 1.6, 1.76];

export function previewGeometry(sheets: ReturnType<typeof previewPages>, width: number) {
  const count = sheets.length;
  if (!count) return [];
  const shapes = sheets.map(({ page }, i) => {
    const ratio = page.width / page.height;
    const h = Math.min(1, 1.08 / ratio);
    return { w: h * ratio, h, t: count === 1 ? 0 : (2 * i) / (count - 1) - 1 };
  });
  const poses = [
    { open: 0.15, degrees: 2, scale: 0.96 },
    { open: 0.8, degrees: 7, scale: 1 },
    { open: 1, degrees: 10, scale: 1.04 }
  ];
  let unit = Infinity;
  const offsets = poses.map(({ open, degrees, scale }) => {
    const positions = shapes.map(({ w, h, t }) => {
      const a = (t * degrees * Math.PI) / 180;
      const half = (u: number, v: number) => (u * Math.cos(a) + v * Math.abs(Math.sin(a))) / 2;
      return {
        x: (t * spans[count] * open) / 2,
        y: 1 - Math.cos(a),
        dx: half(w, h),
        dy: half(h, w)
      };
    });
    function bounds(axis: 'x' | 'y', extent: 'dx' | 'dy') {
      const min = Math.min(...positions.map((p) => p[axis] - p[extent]));
      const max = Math.max(...positions.map((p) => p[axis] + p[extent]));
      return { center: (min + max) / 2, length: max - min };
    }
    const x = bounds('x', 'dx'),
      y = bounds('y', 'dy');
    // Keep the same sheet size for every pose. Reserve shadow space and
    // four pixels of lift, even if the pointer arrives halfway through.
    const availableHeight = 0.5625 - 0.074 - 8 / Math.max(100, width || 320);
    unit = Math.min(unit, 0.93 / (x.length * scale), availableHeight / (y.length * scale));
    return positions.map((p) => ({ x: (p.x - x.center) * scale, y: (p.y - y.center) * scale }));
  });
  const units = (v: number) => Number((v * unit * 100).toFixed(5));
  return shapes.map(({ w, t }, i) =>
    [
      'width:' + units(w) + '%',
      'z-index:' + (count - i),
      '--doc-turn:' + t,
      ...offsets.flatMap((pose, j) => [
        '--doc-x' + j + ':' + units(pose[i].x) + 'cqw',
        '--doc-y' + j + ':' + units(pose[i].y) + 'cqw'
      ])
    ].join(';')
  );
}
