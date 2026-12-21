import { test, expect, type Page } from '@playwright/test';
import { resolve } from 'node:path';

async function open(page: Page) {
  const requests: string[] = [];
  page.on('request', (request) => {
    if (/youtube|unused.webp|\/(media|documents)\//.test(request.url()))
      requests.push(request.url());
  });
  await page.route(/\/(media|documents)\//, (route) =>
    route.fulfill({
      path: resolve('apps/website/static', '.' + new URL(route.request().url()).pathname)
    })
  );
  await page.route('https://www.youtube-nocookie.com/**', (route) =>
    route.fulfill({ contentType: 'text/html', body: '<p>Controlled player</p>' })
  );
  await page.goto('/timeline-media/');
  await expect(page.locator('.ps-timeline')).toHaveAttribute('data-enhanced', 'true');
  const group = page.getByRole('button', { name: /^5 events · Lab/ });
  const dialog = page.getByRole('dialog');
  const row = (name: string) => dialog.locator('.cluster-row').filter({ hasText: name });
  return { requests, group, dialog, row };
}

test('loads only the selected player, pauses on return and removes the embed', async ({ page }) => {
  const { requests, group, dialog, row } = await open(page);
  await expect(page.locator('iframe, video, .ps-document-preview')).toHaveCount(0);
  await group.click();
  await expect(row('Film')).toBeVisible();
  expect(requests).toEqual([]);
  await row('Film').click();
  const video = dialog.locator('video');
  await expect(video).toHaveAttribute('aria-label', 'Film');
  await expect(video).toHaveAttribute('controls', '');
  await expect(video.locator('track')).toHaveAttribute('srclang', 'en');
  await expect(video).toHaveJSProperty('paused', true);
  const old = (await video.elementHandle())!;
  await video.evaluate((el) => el.play());
  await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeGreaterThan(0);
  expect(requests.some((url) => url.endsWith('sections-demo.webm'))).toBe(true);
  await video.evaluate((el) => {
    el.currentTime = 1;
    el.volume = 0.4;
    el.textTracks[0].mode = 'showing';
  });
  await expect(dialog).toBeVisible();
  await group.click();
  await expect(row('Film')).toBeFocused();
  expect(await old.evaluate((node: HTMLVideoElement) => node.paused && !node.isConnected)).toBe(
    true
  );
  await row('Interview').click();
  await expect(dialog.frameLocator('iframe').getByText('Controlled player')).toBeVisible();
  await expect(dialog.locator('iframe')).toHaveAttribute('title', 'Interview');
  await expect(dialog.locator('iframe')).toHaveCSS('aspect-ratio', '4 / 3');
  await page.keyboard.press('Escape');
  await expect(group).toBeFocused();
  await expect(page.locator('iframe,video')).toHaveCount(0);
  expect(requests.join(' ')).not.toContain('unused.webp');
});

test('same-source periods own independent playback and Escape respects fullscreen', async ({
  page
}) => {
  const { dialog } = await open(page);
  await page.locator('[data-event="first"]').click();
  const video = dialog.locator('video');
  const old = (await video.elementHandle())!;
  await video.evaluate((el) => el.play());
  await video.evaluate((el) => el.requestFullscreen());
  await page.evaluate(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
  await expect(video).toBeAttached();
  await page.evaluate(() => document.exitFullscreen());
  await expect(dialog).toBeVisible();
  await page.locator('[data-event="second"]').press('Enter');
  await expect(video).toHaveAttribute('aria-label', 'Second');
  await expect(video).toHaveJSProperty('paused', true);
  expect(await old.evaluate((node: HTMLVideoElement) => node.paused && !node.isConnected)).toBe(
    true
  );
  const second = (await video.elementHandle())!;
  await video.evaluate((el) => el.play());
  await dialog.locator('.ps-popup-close').click();
  await expect(page.locator('[data-event="second"]')).toBeFocused();
  expect(await second.evaluate((node: HTMLVideoElement) => node.paused && !node.isConnected)).toBe(
    true
  );
});

test('loop starts on visibility, retains manual pause and stops when closed', async ({ page }) => {
  const { group, row, dialog } = await open(page);
  await group.click();
  await row('Loop').click();
  const video = dialog.locator('video');
  await expect.poll(() => video.evaluate((el) => el.currentTime)).toBeGreaterThan(0);
  await dialog.getByRole('button', { name: 'Pause' }).click();
  await page.evaluate(() => window.dispatchEvent(new Event('refresh-timeline')));
  await expect(video).toHaveJSProperty('paused', true);
  await dialog.getByRole('button', { name: 'Play' }).click();
  await expect(video).toHaveJSProperty('paused', false);
  await page.keyboard.press('Escape');
  await expect(page.locator('video')).toHaveCount(0);
});

test('document entry survives recomputation and scrolling, restarting on reopen', async ({
  page
}) => {
  const { group, dialog, row } = await open(page);
  await group.press('Enter');
  await row('Assembly guide').press('Enter');
  const guide = dialog.getByRole('link', { name: 'Open guide' });
  const sheets = guide.locator('.sheets');
  await expect(sheets).toHaveAttribute('data-enter', 'playing');
  await expect(sheets.locator('img')).toHaveCount(3);
  await expect(dialog.getByRole('link')).toHaveCount(2);
  await expect(dialog.locator('.ps-popup-close')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(guide).toBeFocused();
  const first = (await sheets.elementHandle())!;
  await dialog.evaluate((el) => {
    el.scrollTop = 70;
    window.dispatchEvent(new Event('refresh-timeline'));
  });
  await expect(dialog).toHaveJSProperty('scrollTop', 70);
  await expect(guide).toBeFocused();
  expect(await first.evaluate((el) => el.isConnected)).toBe(true);
  await group.click();
  await row('Sample').click();
  await expect(dialog.getByRole('img', { name: 'Five pages' })).toHaveAttribute(
    'data-mode',
    'none'
  );
  await expect(dialog.locator('img')).toHaveCount(5);
  await expect(dialog.locator('.ps-document-preview')).not.toHaveAttribute('tabindex');
  await expect(dialog.getByRole('link')).toHaveCount(0);
  await page.keyboard.press('Escape');
  await group.click();
  await row('Assembly guide').click();
  await expect(sheets).toHaveAttribute('data-enter', 'playing');
  expect(await first.evaluate((el) => el.isConnected)).toBe(false);
  await dialog.screenshot({ path: test.info().outputPath('guide.png') });
});

test.describe('narrow touch screen', () => {
  test.use({ viewport: { width: 300, height: 740 }, hasTouch: true, reducedMotion: 'reduce' });
  test('preserves usable sheets, photo and manual playback', async ({ page }) => {
    const { group, dialog, row, requests } = await open(page);
    await page
      .locator('.ps-shell')
      .last()
      .evaluate((el) => el.setAttribute('data-ps-theme', 'dark'));
    await group.tap();
    await row('Assembly guide').tap();
    await expect(dialog.locator('.sheets')).not.toHaveAttribute('data-enter', 'playing');
    await expect.poll(() => dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0);
    await dialog.screenshot({ path: test.info().outputPath('mobile-guide.png') });
    await group.tap();
    await row('Loop').tap();
    await expect(dialog.locator('video')).not.toHaveAttribute('src');
    await dialog.getByRole('button', { name: 'Play' }).tap();
    await expect(dialog.locator('video')).toHaveJSProperty('paused', false);
    await dialog.screenshot({ path: test.info().outputPath('mobile-loop.png') });
    await group.tap();
    await row('Film').tap();
    await expect(dialog.locator('video')).toHaveJSProperty('paused', true);
    await dialog.screenshot({ path: test.info().outputPath('mobile-player.png') });
    await dialog.locator('.ps-popup-close').tap();
    await page.locator('[data-event="photo"]').tap();
    await expect(dialog.getByAltText('Hall')).toBeVisible();
    await dialog.screenshot({ path: test.info().outputPath('mobile-image.png') });
    expect(requests.join(' ')).not.toContain('unused.webp');
  });
});

test('pinch zoom keeps a scrollable side popup instead of shrinking it to its padding', async ({
  page
}) => {
  await page.setViewportSize({ width: 512, height: 384 });
  const { group, row, dialog } = await open(page);
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 });
  await group.press('Enter');
  await row('Assembly guide').press('Enter');
  await expect(dialog.locator('.sheets')).toBeAttached();
  const box = await dialog.evaluate((el) => ({
    scale: window.visualViewport?.scale,
    height: el.clientHeight,
    overflow: el.scrollWidth - el.clientWidth,
    scrollable: el.scrollHeight > el.clientHeight
  }));
  expect(box.scale).toBe(2);
  expect(box.height).toBeGreaterThan(100);
  expect(box.overflow).toBe(0);
  expect(box.scrollable).toBe(true);
});
