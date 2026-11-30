const { defineConfig, devices } = require('@playwright/test');
module.exports = defineConfig({
  testDir: './e2e', retries: 1, timeout: 45000, workers: 1,
  reporter: [['html'], ['json', { outputFile: 'reports/e2e.json' }]],
  use: { baseURL: 'https://www.plazavea.com.pe', trace: 'on-first-retry', screenshot: 'only-on-failure' },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'firefox-desktop', use: { ...devices['Desktop Firefox'] } },
    { name: 'chromium-mobile', use: { ...devices['Pixel 7'] } },
  ],
});
