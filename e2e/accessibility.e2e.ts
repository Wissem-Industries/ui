import AxeBuilder from '@axe-core/playwright'
import { expect, test } from '@playwright/test'

const pages = ['/', '/application', '/components', '/glass', '/light', '/status']
const phone = { width: 360, height: 740 }

for (const path of pages) {
  for (const scheme of ['light', 'dark'] as const) {
    test(`${path} has no serious accessibility violation (${scheme})`, async ({ browser }) => {
      // Content that appears while scrolling is visible at once, so that axe reads all of it.
      const context = await browser.newContext({ colorScheme: scheme, reducedMotion: 'reduce' })
      const page = await context.newPage()
      const hosts = new Set<string>()
      page.on('request', (request) => hosts.add(new URL(request.url()).hostname))
      await page.goto(path, { waitUntil: 'networkidle' })
      expect([...hosts], 'everything comes from the site').toEqual(['localhost'])

      const { violations } = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
        .analyze()
      const blocking = violations.filter(
        (violation) => violation.impact === 'serious' || violation.impact === 'critical',
      )

      expect(
        blocking.map((violation) => ({
          id: violation.id,
          targets: violation.nodes.map((node) => node.target.join(' ')),
        })),
      ).toEqual([])
      await context.close()
    })
  }

  test(`${path} fits on a phone`, async ({ page }) => {
    await page.setViewportSize(phone)
    await page.goto(path, { waitUntil: 'networkidle' })
    const width = await page.evaluate(() => document.documentElement.scrollWidth)
    expect(width).toBeLessThanOrEqual(phone.width)
  })
}

test('a view switch wider than the screen shows its current view', async ({ page }) => {
  await page.setViewportSize(phone)
  await page.goto('/application', { waitUntil: 'networkidle' })
  const group = page.getByRole('group', { name: 'Status' })
  await expect(group.getByRole('button', { name: 'Closed' })).toBeInViewport({ ratio: 1 })
  await expect(group.getByRole('button', { name: 'All', exact: true })).not.toBeInViewport()
})

test('the status screens bring their icons with them', async ({ page }) => {
  const icons: string[] = []
  await page.goto('/status', { waitUntil: 'networkidle' })
  page.on('request', (request) => {
    // The other icon is the one of the retry button, which only decorates its label.
    if (/icon/.test(request.url()) && !request.url().endsWith('icons=refresh-line'))
      icons.push(request.url())
  })
  for (const code of ['401', '403', '429', '500', '503', 'Offline', 'Soon']) {
    await page.getByRole('tab', { name: code }).click()
    await expect(page.locator('section .iconify').first()).toBeVisible()
  }
  await page.waitForLoadState('networkidle')
  expect(icons).toEqual([])
})
