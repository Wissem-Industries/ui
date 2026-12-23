import { expect, type Page, test } from '@playwright/test'

const scripts = (page: Page) =>
  page.evaluate(
    () =>
      performance.getEntriesByType('resource').filter((entry) => entry.name.endsWith('.js')).length,
  )
const isDark = (page: Page) =>
  page.evaluate(() => document.documentElement.classList.contains('dark'))

// The same components, on a page without Vue and on a page with it.
for (const [name, path] of [
  ['without Vue', '/light'],
  ['with Vue', '/components'],
] as const) {
  test.describe(name, () => {
    test.use({ colorScheme: 'light' })

    test.beforeEach(async ({ page }) => {
      const errors: string[] = []
      page.on('pageerror', (error) => errors.push(error.message))
      page.on('console', (message) => message.type() === 'error' && errors.push(message.text()))
      await page.goto(path)
      await page.waitForLoadState('networkidle')
      expect(errors).toEqual([])
    })

    test('the theme changes and is remembered', async ({ page, context }) => {
      expect(await isDark(page)).toBe(false)
      await page.getByRole('button', { name: 'Toggle color mode' }).click()
      await expect.poll(() => isDark(page)).toBe(true)
      expect(await context.cookies()).toContainEqual(
        expect.objectContaining({ name: 'wsm_theme', value: 'dark' }),
      )
      await page.reload()
      expect(await isDark(page)).toBe(true)
    })

    test('the language menu opens under its button and follows the keyboard', async ({ page }) => {
      const button = page.getByRole('button', { name: /Language/ })
      const menu = page.getByRole('menu', { name: 'Language' })
      await button.click()
      await expect(menu).toBeVisible()
      await expect(button).toHaveAttribute('aria-expanded', 'true')
      await expect(menu.getByRole('menuitem', { name: 'English' })).toBeFocused()
      const [from, to] = [await button.boundingBox(), await menu.boundingBox()]
      expect(to?.y ?? 0).toBeGreaterThan((from?.y ?? 0) + (from?.height ?? 0))
      await page.keyboard.press('ArrowDown')
      await expect(menu.getByRole('menuitem', { name: 'Français' })).toBeFocused()
      await page.keyboard.press('Escape')
      await expect(menu).toBeHidden()
      await expect(button).toBeFocused()
    })

    test('the navigation marks the current page', async ({ page }) => {
      const list = page.locator('.wi-navbar__list')
      await expect(list).toHaveAttribute('data-ready', 'true')
      expect(
        await list.evaluate((element) => element.style.getPropertyValue('--wi-nav-w')),
      ).not.toBe('0px')
    })
  })
}

test('a page without Vue only receives the light script', async ({ page }) => {
  await page.goto('/light')
  await page.waitForLoadState('networkidle')
  expect(await scripts(page)).toBe(1)
})

test('with Vue, the chosen language is given to the application', async ({ page }) => {
  await page.goto('/components')
  await page.waitForLoadState('networkidle')
  await page.getByRole('button', { name: /Language/ }).click()
  await page.getByRole('menuitem', { name: 'Français' }).click()
  await expect(page.getByRole('button', { name: /^FR/ })).toBeVisible()
})

test.describe('light script', () => {
  test.beforeEach(({ page }) => page.goto('/light'))

  test('filters a list and shows a message', async ({ page }) => {
    const items = page.locator('#cards [data-wi-item]:visible')
    await expect(items).toHaveCount(3)
    await page.getByRole('button', { name: 'Outils' }).click()
    await expect(items).toHaveCount(1)
    await expect(page.getByRole('button', { name: 'Outils' })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
    await page.getByRole('button', { name: 'Afficher' }).click()
    await expect(page.getByRole('status').getByText('Sans Vue.')).toBeVisible()
  })

  test('shows the content below the fold while scrolling', async ({ page }) => {
    const last = page.locator('#cards [data-wi-item]').last()
    await expect(last).toHaveClass(/wi-reveal/)
    await last.scrollIntoViewIfNeeded()
    await expect(last).toHaveClass(/wi-reveal--visible/)
  })
})

test('hovering a language link prepares nothing', async ({ page }) => {
  await page.goto('/light')
  const rules = await page.locator('script[type="speculationrules"]').allTextContents()
  expect(rules).toHaveLength(1)
  expect(rules[0]).toContain('[data-wi-locale]')
})
