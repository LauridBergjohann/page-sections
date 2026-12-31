import { test, expect } from '@playwright/test';

test('German SSR, a native document download and one link without hydration', async ({
  browser,
  baseURL
}) => {
  const page = await browser.newPage({
    baseURL,
    javaScriptEnabled: false,
    hasTouch: true,
    viewport: { width: 390, height: 850 }
  });
  try {
    await page.goto('/editorial/');
    const root = page.locator('#editorial');
    await expect(root.locator('nav[aria-label="Pfad"] a')).toHaveAttribute('aria-label', 'Start');
    await expect(root.locator('nav[aria-label="Local path"] a')).toHaveAttribute(
      'aria-label',
      'Root'
    );
    await expect(root.locator('ul[aria-label="Themen"]')).toHaveCount(1);
    await expect(root.locator('[data-category-icon=ship]')).toHaveCount(1);
    await expect(root.locator('#download a')).toHaveCount(1);
    await expect(root.locator('#reading a')).toHaveAttribute('href', '#download');
    const downloaded = page.waitForEvent('download');
    await root.getByRole('link', { name: 'Download logo' }).tap();
    expect((await downloaded).suggestedFilename()).toBe('handbook.svg');
  } finally {
    await page.close();
  }
});

test('the same reading edge survives resize, hydration and a live locale change', async ({
  page
}) => {
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  await page.setViewportSize({ width: 1500, height: 950 });
  await page.goto('/editorial/');
  const root = page.locator('#editorial');
  const menu = root.locator('nav.ps-sidebar-navigation');
  const switcher = root.getByRole('button', { name: 'Switch locale' });
  await expect(switcher).toBeEnabled();
  await expect(menu).toHaveAttribute('aria-label', 'Mobile Seiten');
  await expect(menu.locator('summary')).toHaveAttribute(
    'aria-label',
    'Seiten in Design $& anzeigen'
  );
  const box = (selector: string) =>
    root
      .locator(selector)
      .first()
      .evaluate((el) => {
        const r = el.getBoundingClientRect();
        return [r.x, r.y, r.width];
      });
  const [x, , width] = await box('#reading .ps-prose');
  expect(width).toBeCloseTo(512, 0);
  for (const s of ['#reading .ps-heading', '#download .ps-heading', '#download .ps-prose']) {
    const b = await box(s);
    expect(b[0]).toBeCloseTo(x, 0);
    expect(b[2]).toBeCloseTo(width, 0);
  }
  expect((await box('#download a'))[0]).toBeCloseTo(x + width + 32, 0);
  const duration = () =>
    menu
      .locator('summary')
      .first()
      .evaluate((el) => getComputedStyle(el).transitionDuration.split(',')[0]);
  expect(await duration()).toBe('0.175s');
  await root.evaluate((el) => el.style.setProperty('--ps-motion-control', 'inherit'));
  expect(await duration()).toBe('0.3s');
  await root.evaluate((el) => el.style.setProperty('--ps-motion-control', '125ms'));
  expect(await duration()).toBe('0.125s');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  expect(await duration()).toBe('0s');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await switcher.click();
  await expect(menu).toHaveAttribute('aria-label', 'Mobile pages');
  await expect(menu.locator('summary')).toHaveAttribute('aria-label', 'Show pages in Design $&');
  await expect(root.locator('nav[aria-label="Local path"] a')).toHaveAttribute(
    'aria-label',
    'Root'
  );
  await expect(root.locator('nav[aria-label="Breadcrumb"] a')).toHaveAttribute(
    'aria-label',
    'Home'
  );
  await expect(root.locator('#history [data-category-icon="ship"]')).toHaveCount(1);
  await page.setViewportSize({ width: 390, height: 800 });
  // The reading column keeps its width when the document moves above the copy.
  expect((await box('#download a'))[1]).toBeLessThan((await box('#download .ps-prose'))[1]);
  expect((await box('#download .ps-prose'))[2]).toBeCloseTo(
    (await box('#reading .ps-prose'))[2],
    0
  );
  const downloaded = page.waitForEvent('download');
  await root.locator('#download a').press('Enter');
  expect((await downloaded).suggestedFilename()).toBe('handbook.svg');
  expect(errors).toEqual([]);
});
