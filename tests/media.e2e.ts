import { test, expect, type Page } from '@playwright/test';

const route = '/examples/media/';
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
