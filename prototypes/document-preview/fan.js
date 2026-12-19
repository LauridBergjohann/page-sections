// All dimensions are fractions of the media width, except the lift in CSS pixels.
const caps = { compact: 3, standard: 5, wide: 7 };
const limit = (n) => Math.min(1, Math.max(0, n));
const supportsTimeline =
  'registerProperty' in CSS &&
  CSS.supports('animation-timeline: view(block)') &&
  CSS.supports('animation-range: entry 0% entry 75%');

function select(pages, cap) {
  if (pages.length <= cap) return pages;
  return Array.from(
    { length: cap },
    (_, i) => pages[Math.round((i * (pages.length - 1)) / (cap - 1))]
  );
}

// Start in page-height units. Fit all three poses into the same box, keeping
// one size throughout. Small optical correction for the different paper shapes.
function layout(images, width, settings) {
  const { angle, spread, pivot, scale, linked, shadow, initial, open, initialScale, lift } =
    settings;
  const single = images.length === 1;
  const step = [0, 0, 0.68, 0.9, 1.27, 1.45, 1.6, 1.76][images.length];
  const span = (step * spread) / 100;
  const shapes = images.map((img) => {
    const ratio = Number(img.getAttribute('width')) / Number(img.getAttribute('height'));
    const h = Math.min(1, 1.08 / ratio);
    return { w: h * ratio, h };
  });
  const poses = [
    [initial / 100, 2, initialScale / 100],
    [open / 100, 7, 1],
    [1, 10, scale / 100]
  ];
  let size = Infinity;
  for (const [index, [opening, deg, zoom]] of poses.entries()) {
    const s = single && !linked ? 1 : zoom;
    const positions = shapes.map(({ w, h }, i) => {
      const t = single ? 0 : (2 * i) / (shapes.length - 1) - 1;
      const r = (t * deg * angle) / 10;
      const a = (r * Math.PI) / 180;
      // Keep translation separate from the rotation lever. A longer lever
      // widens the base of the fan without making the headline arc steeply.
      const x = (t * span * opening) / 2 + (Math.sin(a) * pivot) / 100;
      const y = (1 - Math.cos(a)) * (1 + pivot / 100);
      const half = (w, h) => (w * Math.cos(a) + h * Math.abs(Math.sin(a))) / 2;
      return { x, y, r, dx: half(w, h), dy: half(h, w) };
    });
    const bounds = (pos, extent) => {
      const min = Math.min(...positions.map((p) => p[pos] - p[extent]));
      const max = Math.max(...positions.map((p) => p[pos] + p[extent]));
      return { center: (min + max) / 2, length: max - min };
    };
    const horizontal = bounds('x', 'dx'),
      vertical = bounds('y', 'dy');
    size = Math.min(
      size,
      0.93 / (horizontal.length * s),
      (0.5625 - 0.074 - (2 * lift) / width) / (vertical.length * s)
    );
    positions.forEach(({ x, y, r }, i) => {
      const shape = shapes[i];
      shape[index] = { x: (x - horizontal.center) * s, y: (y - vertical.center) * s, r, s };
    });
  }
  images.forEach((img, i) => {
    const shape = shapes[i];
    img.style.width = shape.w * size * 100 + '%';
    img.style.zIndex = images.length - i;
    for (let j = 0; j < 3; j++) {
      const { x, y, r, s } = shape[j];
      img.style.setProperty('--x' + j, x * size * 100 + 'cqw');
      img.style.setProperty(
        '--y' + j,
        'calc(' + y * size * 100 + 'cqw - ' + (j === 2 ? lift : 0) + 'px)'
      );
      img.style.setProperty('--r' + j, r + 'deg');
      img.style.setProperty('--s' + j, s);
    }
  });
  images[0].parentNode.style.setProperty('--shadow', shadow / 100);
}

export class Fan {
  constructor(node, pages, settings, scrollRoot) {
    this.node = node;
    this.pages = pages;
    this.settings = settings;
    this.root = scrollRoot;
    this.target = node.parentElement;
    this.href = this.target.getAttribute('href');
    this.label = this.target.getAttribute('aria-label');
    this.resize = new ResizeObserver(() => this.draw());
    this.resize.observe(node);
    this.draw();
  }
  draw() {
    const { node, settings: s, target } = this;
    if (!this.pages.length || s.count === 0) {
      target.hidden = true;
      this.stop();
      return;
    }
    target.hidden = false;
    const width = node.clientWidth;
    if (!width) return;
    this.variant =
      s.variant === 'auto'
        ? width < 370
          ? 'compact'
          : width < 600
            ? 'standard'
            : 'wide'
        : s.variant;
    const chosen = select(this.pages.slice(0, s.count), caps[this.variant]);
    if (this.href) {
      if (s.linked) {
        target.setAttribute('href', this.href);
        if (this.label) target.setAttribute('aria-label', this.label);
      } else {
        target.removeAttribute('href');
        target.removeAttribute('aria-label');
      }
    }
    const key = chosen.map((p) => p.file).join(',');
    if (this.key !== key) {
      this.key = key;
      this.images = chosen.map(({ file, width = 720, height = 1018 }) => {
        const img = new Image(width, height);
        img.alt = '';
        img.decoding = 'async';
        img.loading = 'lazy';
        img.src = 'media/' + file + '.webp';
        return img;
      });
      node.replaceChildren(...this.images);
    }
    layout(this.images, width, s);
    node.style.setProperty('--duration', s.duration + 'ms');
    node.dataset.state = s.state;
    const flow =
      s.state !== 'live' || s.still || s.mode === 'none'
        ? 'static'
        : s.mode === 'enter'
          ? 'enter'
          : supportsTimeline && !this.root?.classList.contains('inner')
            ? 'timeline'
            : 'scroll';
    if (flow !== this.flow) this.start(flow);
  }
  stop() {
    this.observer?.disconnect();
    this.listeners?.abort();
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.node.style.removeProperty('--entry');
    this.flow = null;
  }
  start(flow) {
    this.stop();
    this.flow = flow;
    const node = this.node;
    node.dataset.flow = flow;
    if (flow === 'enter') {
      node.dataset.flow = 'waiting';
      this.observer = new IntersectionObserver(
        (entries) => {
          if (entries.at(-1).intersectionRatio > 0) {
            node.dataset.flow = 'enter';
            this.observer.disconnect();
          }
        },
        { threshold: [0, 0.001] }
      );
      this.observer.observe(node);
    }
    if (flow === 'scroll') {
      this.listeners = new AbortController();
      const schedule = () => {
        if (!this.frame)
          this.frame = requestAnimationFrame(() => {
            this.frame = 0;
            this.update();
          });
      };
      const opts = { passive: true, signal: this.listeners.signal };
      window.addEventListener('scroll', schedule, opts);
      window.addEventListener('resize', schedule, opts);
      this.root?.addEventListener('scroll', schedule, opts);
      this.update();
    }
  }
  update() {
    if (this.flow !== 'scroll') return;
    const box = this.node.getBoundingClientRect();
    const clip = this.root?.classList.contains('inner') ? this.root.getBoundingClientRect() : null;
    const inset = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
    const top = Math.max(inset, clip?.top ?? 0);
    const bottom = Math.min(innerHeight, clip?.bottom ?? innerHeight);
    const distance = 0.75 * Math.min(box.height, bottom - top);
    const progress = distance > 0 ? limit((bottom - box.top) / distance) : Number(box.bottom <= 0);
    this.node.style.setProperty('--entry', progress);
  }
  replay() {
    if (this.flow === 'enter') this.start('enter');
  }
}
