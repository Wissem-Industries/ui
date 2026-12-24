import { expect, test } from '@playwright/test'
import { inspectPage, visitors } from '../testing/page.js'

for (const path of ['/', '/application', '/components', '/glass', '/light', '/status'])
  for (const [visitor, options] of Object.entries(visitors))
    test(`${path} reads well (${visitor})`, async ({ browser }) => {
      const context = await browser.newContext(options)
      expect(await inspectPage(await context.newPage(), path)).toEqual([])
      await context.close()
    })

test('a view switch wider than the screen shows its current view', async ({ page }) => {
  await page.setViewportSize(visitors.phone.viewport)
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
