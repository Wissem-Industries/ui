import { defineConfig } from '@playwright/test'

const port = 4174
const baseURL = `http://localhost:${port}`

// Runs against the playground: `bun run build` first.
export default defineConfig({
  testDir: 'e2e',
  testMatch: '**/*.e2e.ts',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: 'list',
  use: {
    baseURL,
    // CI and sandboxes provide their own Chromium.
    launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
  },
  webServer: {
    command: 'bun .playground/.output/server/index.mjs',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
    env: { PORT: String(port), NITRO_PORT: String(port) },
  },
})
