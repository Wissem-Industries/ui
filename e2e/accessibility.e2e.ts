import { expect, type Locator, test } from '@playwright/test'
import { inspectPage, visitors } from '../testing/page.js'

/** Contrast of the left edge of a field with what surrounds it, read from the pixels. */
async function edgeContrast(field: Locator) {
  await field.scrollIntoViewIfNeeded()
  const box = await field.boundingBox()
  if (!box) throw new Error('This field is not on the page.')
  const [x, y] = [Math.floor(box.x) - 3, Math.floor(box.y + box.height / 2)]
  const picture = await field.page().screenshot({ clip: { x, y, width: 8, height: 1 } })
  return field.evaluate(
    async (_, encoded) => {
      const image = await createImageBitmap(await (await fetch(encoded)).blob())
      const canvas = new OffscreenCanvas(image.width, 1).getContext('2d')
      canvas?.drawImage(image, 0, 0)
      const pixels = canvas?.getImageData(0, 0, image.width, 1).data ?? []
      const light = Array.from({ length: image.width }, (_, pixel) =>
        [0.2126, 0.7152, 0.0722].reduce((sum, weight, channel) => {
          const value = (pixels[pixel * 4 + channel] ?? 0) / 255
          return (
            sum + weight * (value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4)
          )
        }, 0.05),
      )
      const [outside = 1] = light
      return Math.max(...light.map((value) => Math.max(value / outside, outside / value)))
    },
    `data:image/png;base64,${picture.toString('base64')}`,
  )
}

for (const path of ['/', '/application', '/components', '/glass', '/light', '/status'])
  for (const [visitor, options] of Object.entries(visitors))
    test(`${path} reads well (${visitor})`, async ({ browser }) => {
      const context = await browser.newContext(options)
      expect(await inspectPage(await context.newPage(), path)).toEqual([])
      await context.close()
    })

for (const [visitor, options] of Object.entries(visitors))
  test(`every field has an edge that can be seen (${visitor})`, async ({ browser }) => {
    const page = await (await browser.newContext(options)).newPage()
    await page.goto('/components', { waitUntil: 'networkidle' })
    const roles = ['textbox', 'combobox', 'spinbutton', 'checkbox', 'radio', 'switch'] as const
    for (const role of roles) {
      const fields = await page.getByRole(role).all()
      expect(fields.length, role).toBeGreaterThan(0)
      for (const field of fields)
        expect(await edgeContrast(field), `${role} ${await field.innerText()}`).toBeGreaterThan(3)
    }
    await page.context().close()
  })

test('a view switch wider than the screen shows its current view', async ({ page }) => {
  await page.setViewportSize(visitors.phone.viewport)
  await page.goto('/application', { waitUntil: 'networkidle' })
  const group = page.getByRole('group', { name: 'Status' })
  await expect(group.getByRole('button', { name: 'Closed' })).toBeInViewport({ ratio: 1 })
  await expect(group.getByRole('button', { name: 'All', exact: true })).not.toBeInViewport()
})

test('a message leaves the action bar of a phone within reach', async ({ page }) => {
  await page.setViewportSize(visitors.phone.viewport)
  await page.goto('/application', { waitUntil: 'networkidle' })
  await page.getByRole('button', { name: 'Keep' }).click()
  await expect(page.getByText('Kept', { exact: true })).toBeInViewport({ ratio: 1 })
  // A trial click fails when something else would receive it.
  await page.getByRole('button', { name: 'Discard' }).click({ trial: true, timeout: 2000 })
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
