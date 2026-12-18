import { defineConfig } from '@playwright/test';
const demoPort = Number(process.env.PAGE_SECTIONS_DEMO_TEST_PORT ?? 4173);
export default defineConfig({
  outputDir: 'test-results/website', testDir: 'tests', testMatch: ['website.e2e.ts', 'media.e2e.ts', 'website-docs.e2e.ts', 'popup.e2e.ts', 'content-menu-boundary.e2e.ts'], workers: 1,
  use: { baseURL: 'http://127.0.0.1:4174', trace: 'retain-on-failure' },
  webServer: [
    { command: (process.env.PAGE_SECTIONS_USE_BUILD ? '' : 'npm run build:website && ') + 'npm run preview:website', url: 'http://127.0.0.1:4174', timeout: 180000, reuseExistingServer: false },
    { command: (process.env.PAGE_SECTIONS_USE_BUILD ? '' : 'npm run build -w @page-sections/demo && ') + 'npm run preview -w @page-sections/demo -- --port ' + demoPort, url: 'http://127.0.0.1:' + demoPort, timeout: 120000, reuseExistingServer: false }
  ]
});
