import { defineConfig } from '@playwright/test';

/* Runs against its own database and files in .test, never the real ones. Build the site first: npm run build */
const PORT = Number(process.env.E2E_PORT ?? 3310), dir = `.test/${PORT}`, url = `http://localhost:${PORT}`;
export default defineConfig({
  testDir: 'tests/e2e', outputDir: `test-results/${PORT}`, timeout: 25_000, retries: 0, workers: 3, reporter: 'list',
  use: { baseURL: url, actionTimeout: 6000, trace: 'off', launchOptions: process.env.CHROMIUM ? { executablePath: process.env.CHROMIUM } : {} },
  /* The dashboard tests change content, so they wait for the others. */
  projects: [{ name: 'site', testMatch: 'site.spec.ts' }, { name: 'admin', testMatch: 'admin.spec.ts', dependencies: ['site'] }],
  webServer: {
    command: `node -e "require('fs').rmSync('${dir}',{recursive:true,force:true})" && npx tsx scripts/setup.ts && npx next start -p ${PORT}`, url: `${url}/robots.txt`, timeout: 60_000, reuseExistingServer: false,
    env: { LOCAL_DB_DIR: `${dir}/db`, STORAGE_DIR: `${dir}/files`, SITE_URL: url, ADMIN_EMAIL: 'owner@example.com', ADMIN_PASSWORD: 'test-password-only', DATABASE_URL: process.env.TEST_DATABASE_URL ?? '' },
  },
});
