import { test, expect, type Page } from '@playwright/test';

const route = '/examples/media/';
const previewGuide = '/docs/components/document-preview/';

test('MediaGrid stacks below 840px and keeps equal image frames', async ({ page }) => {
  const problems: string[] = [];
  page.on('pageerror', error => problems.push(error.message));
  page.on('console', message => {
    if (/hydration|mismatch/i.test(message.text())) problems.push(message.text());
  });
  await page.goto('/sections/media-grid/');
  await expect(page.locator('[aria-label="Appearance"] button').first()).toBeEnabled();
  for (const width of [390, 768, 1024, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const [first, second] = await page.locator('#preview img').evaluateAll(nodes =>
      nodes.map(node => node.getBoundingClientRect().toJSON()));
    expect(first.y === second.y).toBe(width >= 840);
    expect(first.height).toBeCloseTo(first.width / 1.5, 0);
    expect(first.height).toBeCloseTo(second.height, 0);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
  }
  expect(problems).toEqual([]);
});

test('MediaGrid responds to container width and starts a short row at the left', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/sections/media-grid/');
  await expect(page.locator('[aria-label="Appearance"] button').first()).toBeEnabled();
  const entries = page.locator('#preview .ps-media-grid-entry');
  const positions = () => entries.evaluateAll(nodes => nodes.map(node => {
    const { x, y } = node.getBoundingClientRect();
    return { x, y };
  }));
  await expect(entries).toHaveCount(4);
  await page.getByRole('button', { name: 'Three columns' }).click();
  await expect.poll(async () => {
    const items = await positions();
    return items.filter(p => p.y === items[0].y).length;
  }).toBe(3);
  const [a, , c, d] = await positions();
  expect(c.x).toBeGreaterThan(a.x);
  expect(d.x).toBe(a.x);
  expect(d.y).toBeGreaterThan(a.y);
  await page.locator('#preview').evaluate(el => el.style.width = '560px');
  const narrow = await positions();
  expect(narrow.every(p => p.x === narrow[0].x)).toBe(true);
  expect(narrow[1].y).toBeGreaterThan(narrow[0].y);
});

test('direct links keep grid headings below the fixed website header', async ({ page }) => {
  for (const width of [390, 1700]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto('/sections/media-grid/#preview');
    await expect(page.locator('[aria-label="Appearance"] button').first()).toBeEnabled();
    const header = await page.locator('.website-header .header').boundingBox();
    const heading = page.locator('#preview h2');
    await expect(heading).toBeInViewport();
    expect((await heading.boundingBox())!.y).toBeGreaterThanOrEqual(header!.y + header!.height);
  }
});

test('mixed media keeps controls, image fit and headings aligned', async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto('/sections/media-grid/#mixed');
  const mixed = page.locator('#mixed');
  const image = mixed.locator('picture img');
  await expect(image).toHaveCSS('object-fit', 'contain');
  const frame = await image.boundingBox();
  expect(frame!.width / frame!.height).toBeCloseTo(4 / 3);
  const video = mixed.locator('video');
  await expect(video).toHaveJSProperty('controls', true);
  const player = await video.boundingBox();
  expect(player!.width / player!.height).toBeCloseTo(1.44);
  const headings = await mixed.locator('h3').evaluateAll(nodes =>
    nodes.map(node => node.getBoundingClientRect().top));
  expect(headings).toHaveLength(3);
  expect(new Set(headings).size).toBe(1);
  await mixed.getByRole('link', { name: 'Open the film' }).press('Tab');
  const manual = mixed.getByRole('link', { name: /assembly instructions/ });
  await expect(manual).toBeFocused();
  await expect(manual).toHaveAttribute('href', '/documents/montage.pdf');
});

test('ItemList lines up mixed quantities without prose indents', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/docs/components/item-list/');
  const list = page.locator('#standalone .ps-item-list');
  const starts = await list.locator('.detail').evaluateAll(nodes =>
    nodes.map(node => node.getBoundingClientRect().left));
  expect(starts).toHaveLength(3);
  expect(new Set(starts).size).toBe(1);
  await expect(list).toHaveCSS('list-style-type', 'none');
  await expect(list).toHaveCSS('padding-left', '0px');
});

test('chapter controls respect reduced motion and track native seeks', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/sections/video/#chapters');
  const video = page.locator('#chapters video');
  const buttons = page.locator('#chapters .ps-video-chapters button');
  await expect(buttons).toHaveCount(3);
  await expect(video).toBeInViewport();
  await expect(video).toHaveJSProperty('paused', true);
  await buttons.last().press('Enter');
  await expect(buttons.last()).toHaveAttribute('aria-current', 'step');
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => !v.paused && v.currentTime >= 6)).toBe(true);
  await video.evaluate((v: HTMLVideoElement) => { v.pause(); v.currentTime = 4.5; });
  await expect(buttons.nth(1)).toHaveAttribute('aria-current', 'step');
  await expect.poll(() => buttons.nth(1).evaluate(b => Number(getComputedStyle(b).getPropertyValue('--progress')))).toBeCloseTo(0.5);
  await buttons.first().press('Space');
  await expect(buttons.first()).toHaveAttribute('aria-current', 'step');
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('chapter playback pauses offscreen and remembers a manual pause', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/sections/video/#chapters');
  const video = page.locator('#chapters video');
  await expect(video).toHaveJSProperty('paused', false);
  await expect(video).toHaveJSProperty('muted', true);
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(video).toHaveJSProperty('paused', true);
  await video.scrollIntoViewIfNeeded();
  await expect(video).toHaveJSProperty('paused', false);
  await video.evaluate((v: HTMLVideoElement) => v.pause());
  await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
  await expect(video).not.toBeInViewport();
  await video.scrollIntoViewIfNeeded();
  await expect(video).toBeInViewport();
  await expect(video).toHaveJSProperty('paused', true);
});

test('document previews follow their own width and link state', async ({ page }) => {
  await page.setViewportSize({ width: 1600, height: 940 });
  await page.goto(previewGuide);
  const issue = page.locator('#publication .ps-document-preview');
  const sheets = issue.locator('img');
  await expect(sheets).toHaveCount(7);
  await expect(issue).toHaveAccessibleName('Open Raster magazine, issue 08 (PDF)');
  await issue.hover();
  await expect(issue.locator('.sheets')).toHaveCSS('--doc-lift', '1');
  await page.mouse.move(0, 0);
  await expect(issue.locator('.sheets')).toHaveCSS('--doc-lift', '0');
  await page.getByRole('slider', { name: /Width/ }).press('Home');
  await expect(sheets).toHaveCount(3);
  await expect(sheets.nth(1)).toHaveAttribute('src', /raster4.webp/);
  await expect(sheets.last()).toHaveAttribute('src', /raster7.webp/);
  await page.locator('#publication select').selectOption('standard');
  await expect(sheets).toHaveCount(5);
  const linked = page.getByRole('checkbox', { name: 'Link to PDF' });
  await linked.uncheck();
  await expect(issue.getByRole('img')).toHaveAccessibleName(/Raster cover/);
  await expect(issue).not.toHaveAttribute('href');
  await issue.hover();
  await expect(issue.locator('.sheets')).toHaveCSS('--doc-lift', '0');
  await linked.check();
  await linked.focus();
  await page.keyboard.press('Tab');
  await expect(issue).toBeFocused();
  await expect(issue.locator('.sheets')).toHaveCSS('--doc-lift', '1');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect(issue.locator('.sheets')).toHaveCSS('--doc-lift', '0');
  await expect(issue.locator('.sheets')).toHaveCSS('animation-name', 'none');
  await page.setViewportSize({ width: 390, height: 844 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
});

test('document rows reveal continuously and retain their frame on hover', async ({ page }) => {
  await page.goto('/sections/media-text/');
  const stage = page.locator('#document .sheets');
  await expect(stage.locator('img')).toHaveCount(5);
  const scroll = (fraction: number) =>
    stage.evaluate((el, f) => {
      const box = el.getBoundingClientRect();
      window.scrollBy(0, box.top - innerHeight + box.height * f);
    }, fraction);
  const progress = () =>
    stage.evaluate((el) => Number(getComputedStyle(el).getPropertyValue('--doc-entry')));
  await scroll(0.375);
  await expect.poll(async () => Math.abs((await progress()) - 0.5)).toBeLessThan(0.04);
  const box = (await stage.boundingBox())!;
  await page.mouse.move(box.x + box.width / 2, box.y + 10);
  await expect(stage).toHaveCSS('--doc-lift', '1');
  expect(await stage.boundingBox()).toEqual(box);
  await page.mouse.move(0, 0);
  await expect(stage).toHaveCSS('--doc-lift', '0');
  await scroll(1);
  await expect.poll(progress).toBe(1);
  await scroll(-0.1);
  await expect.poll(progress).toBe(0);
});

test('assembly manual opens once in view and remounts on demand', async ({ page, request }) => {
  await page.goto(previewGuide);
  const link = page.getByRole('link', { name: /Open assembly instructions/ });
  const stage = link.locator('.sheets');
  await expect(stage).toHaveAttribute('data-enter', 'waiting');
  await link.scrollIntoViewIfNeeded();
  await expect(stage).toHaveAttribute('data-enter', 'playing');
  await expect(stage).toHaveCSS('animation-duration', '0.5s');
  const first = await stage.elementHandle();
  await page.getByRole('button', { name: 'Replay entrance' }).click();
  expect(await first!.evaluate((node) => node.isConnected)).toBe(false);
  await expect(stage).toHaveAttribute('data-enter', 'playing');
  await expect(link).toHaveAttribute('href', '/documents/montage.pdf');
  const pdf = await request.get('/documents/montage.pdf');
  expect(pdf.headers()['content-type']).toContain('application/pdf');
});
const paused = (page: Page, id = 'desk') =>
  page.locator('#' + id + ' video').evaluate((e) => (e as HTMLVideoElement).paused);

test('loop intent survives visibility, scrolling and reduced motion changes', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto(route);
  const first = page.locator('#desk video');
  const control = page.locator('#desk button');
  await expect(control).toHaveAccessibleName('Play mouse clip');
  expect(await first.getAttribute('src')).toBeNull();
  await control.press('Enter');
  await expect(control).toHaveAccessibleName('Pause mouse clip');
  await page.evaluate(() => {
    Object.defineProperty(document, 'hidden', { configurable: true, value: true });
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect.poll(() => paused(page)).toBe(true);
  await page.evaluate(() => {
    Reflect.deleteProperty(document, 'hidden');
    document.dispatchEvent(new Event('visibilitychange'));
  });
  await expect(control).toHaveAccessibleName('Pause mouse clip');
  await control.press('Space');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.locator('#orientation').scrollIntoViewIfNeeded();
  await expect.poll(() => paused(page, 'orientation')).toBe(false);
  await page.locator('#toggle').scrollIntoViewIfNeeded();
  await expect.poll(() => paused(page, 'orientation')).toBe(true);
  await first.scrollIntoViewIfNeeded();
  await expect(control).toHaveAccessibleName('Play mouse clip');
  await control.click();
  await expect.poll(() => paused(page)).toBe(false);
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await expect.poll(() => paused(page)).toBe(true);
});

test('missing visibility observation requires an explicit start', async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.deleteProperty(window, 'IntersectionObserver');
    document.addEventListener('playing', (event) => event.stopImmediatePropagation(), true);
  });
  await page.goto(route);
  const control = page.locator('#desk button');
  await expect(control).toHaveAccessibleName('Play mouse clip');
  expect(await page.locator('#desk video').getAttribute('src')).toBeNull();
  await control.click();
  await expect(control).toHaveAccessibleName('Pause mouse clip');
  await expect(page.locator('#desk video')).toBeVisible();
  await page.locator('#toggle').scrollIntoViewIfNeeded();
  await expect.poll(() => paused(page)).toBe(true);
});

test('blocked play is recoverable, a failed source exposes the link', async ({ page }) => {
  await page.addInitScript(() => {
    const play = HTMLMediaElement.prototype.play;
    HTMLMediaElement.prototype.play = function () {
      if (!this.src.endsWith('/desk.webm')) return play.call(this);
      HTMLMediaElement.prototype.play = play;
      return Promise.reject(new Error('Autoplay blocked'));
    };
  });
  await page.route('**/ratchet.webm', (r) => r.fulfill({ status: 404 }));
  await page.goto(route);
  await expect(page.locator('#desk video')).toHaveAttribute('src', /desk.webm/);
  await page.getByRole('button', { name: 'Play mouse clip' }).click();
  await expect(page.getByRole('button', { name: 'Pause mouse clip' })).toBeVisible();
  await page.locator('#orientation video').scrollIntoViewIfNeeded();
  await expect(page.locator('#orientation .ps-loop a')).toContainText('Video unavailable');
});

test('ten independent loops request only visible sources and stop on exit', async ({ page }) => {
  const requests = new Set<string>();
  page.on('request', (r) => {
    if (r.url().includes('.webm?instance=')) requests.add(r.url());
  });
  await page.goto(route + 'loops/');
  await expect(page.locator('video')).toHaveCount(10);
  await expect.poll(() => paused(page, 'clip-0')).toBe(false);
  expect(requests.size).toBeLessThan(4);
  expect(await page.locator('#clip-9 video').getAttribute('src')).toBeNull();
  await page.locator('#clip-9 video').scrollIntoViewIfNeeded();
  await expect.poll(() => paused(page, 'clip-9')).toBe(false);
  await expect.poll(() => paused(page, 'clip-0')).toBe(true);
  const last = await page.locator('#clip-9 video').elementHandle();
  await page.getByRole('link', { name: 'Page Sections home' }).click();
  await expect(page.locator('#welcome')).toBeVisible();
  expect(await last!.evaluate((e) => (e as HTMLVideoElement).paused)).toBe(true);
});

test('range keeps the image plane fixed, handles endpoints, dragging, resizing and independent toggle', async ({
  page
}) => {
  await page.goto(route);
  const range = page.getByRole('slider');
  const layers = page.locator('#slider img');
  await range.scrollIntoViewIfNeeded();
  await expect(range).toHaveAttribute('aria-valuetext', 'Daylight 50 %, Blue hour 50 %');
  const geometry = () =>
    layers.evaluateAll((images) => images.map((e) => e.getBoundingClientRect().toJSON()));
  const initial = await geometry();
  expect(initial[0]).toEqual(initial[1]);
  for (const [key, n] of [
    ['End', 100],
    ['Home', 0],
    ['ArrowRight', 1]
  ] as const) {
    await range.press(key);
    await expect(range).toHaveAttribute(
      'aria-valuetext',
      'Daylight ' + n + ' %, Blue hour ' + (100 - n) + ' %'
    );
    expect(await geometry()).toEqual(initial);
  }
  const box = (await range.boundingBox())!;
  const y = box.y + box.height / 2;
  await page.mouse.click(box.x + box.width * 0.5, y);
  await expect(range).toHaveValue('50');
  await page.mouse.move(box.x + box.width * 0.5, y);
  await page.mouse.down();
  await page.mouse.move(box.x + box.width * 0.7, y, { steps: 5 });
  await page.mouse.up();
  const value = Number(await range.inputValue());
  expect(value).toBeGreaterThan(67);
  expect(value).toBeLessThan(73);
  await page.setViewportSize({ width: 390, height: 844 });
  await page.getByRole('button', { name: 'Detail', exact: true }).click();
  await expect(page.locator('#toggle img').last()).toBeVisible();
  await expect(range).toHaveValue(String(value));
});

test('a missing picture leaves the remaining view readable', async ({ page }) => {
  await page.route('**/photos/blue-*', (r) => r.abort());
  await page.goto(route + '#slider');
  await expect(page.locator('#slider [role=status]')).toContainText('Blue hour');
  await expect(page.locator('#slider img').first()).toBeVisible();
  await expect(page.getByRole('slider')).toHaveCount(0);
});

test.describe('mobile', () => {
  test.use({ hasTouch: true, viewport: { width: 390, height: 844 } });
  test('tap selects a point and leaves vertical scrolling available', async ({ page }) => {
    await page.goto(route);
    const range = page.getByRole('slider');
    await range.scrollIntoViewIfNeeded();
    const box = (await range.boundingBox())!;
    await page.touchscreen.tap(box.x + box.width * 0.75, box.y + box.height / 2);
    expect(Number(await range.inputValue())).toBeGreaterThan(70);
    await expect(range).toHaveCSS('touch-action', /pan-y/);
    await page.locator('.ps-comparison .labels span').evaluateAll((labels) => {
      for (const label of labels) label.textContent = 'Beleuchtung am gegenüberliegenden Seeufer';
    });
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);
    await page.locator('#toggle button').last().click();
    await expect(page.locator('#toggle img').last()).toBeVisible();
  });
});
test.describe('without scripts', () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 390, height: 844 } });
  test('MediaGrid and ItemList retain their content in static HTML', async ({ page }) => {
    await page.goto('/sections/media-grid/');
    await expect(page.locator('#preview h3')).toHaveCount(4);
    await expect(page.locator('#mixed .ps-document-preview')).toHaveAttribute('href', '/documents/montage.pdf');
    await page.goto('/docs/components/item-list/');
    await expect(page.locator('#standalone .quantity')).toHaveText(['1×', '12×']);
    await expect(page.locator('#standalone li')).toHaveCount(3);
  });
  test('the magazine and manual retain their pages and native links', async ({ page }) => {
    await page.goto(previewGuide);
    for (const id of ['publication', 'manual']) {
      const link = page.locator('#' + id + ' a.ps-document-preview');
      await expect(link).toHaveAttribute('href', /\.pdf$/);
      await expect(link.locator('img')).toHaveCount(3);
      await expect(link.locator('.sheets')).toHaveCSS('animation-name', 'none');
    }
    await expect(page.getByRole('button', { name: 'Replay entrance' })).toHaveCount(0);
  });
  test('direct video links and labeled images survive SSR', async ({ page }) => {
    await page.goto(route);
    await expect(page.locator('#desk img')).toHaveAttribute('src', /desk.webp/);
    await expect(page.getByRole('link', { name: 'Open mouse clip' })).toHaveAttribute(
      'href',
      /desk.webm/
    );
    for (const id of ['slider', 'toggle']) {
      await expect(page.locator('#' + id + ' img:visible')).toHaveCount(2);
      await expect(page.locator('#' + id + ' strong:visible')).toHaveCount(2);
      await expect(page.locator('#' + id + ' input, #' + id + ' button')).toHaveCount(0);
    }
  });
});
