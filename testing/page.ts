import axe from 'axe-core'
import type { BrowserContextOptions, Page } from 'playwright-core'

/**
 * Two visitors: a wide screen in light, a small phone in dark. Nothing moves for them, so what
 * appears while scrolling is there at once. Options for `browser.newContext`.
 */
export const visitors = {
  desktop: {
    viewport: { width: 1440, height: 900 },
    colorScheme: 'light',
    reducedMotion: 'reduce',
  },
  phone: { viewport: { width: 360, height: 740 }, colorScheme: 'dark', reducedMotion: 'reduce' },
} satisfies Record<string, BrowserContextOptions>

const standards = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/**
 * Opens a page and lists what a visitor would trip over: a script error, a request that fails or
 * leaves the site, a serious accessibility violation, a page wider than the screen, no main
 * heading. An empty list means that nothing was found. Needs `axe-core` and Playwright in the
 * application, as development dependencies.
 */
export async function inspectPage(page: Page, url: string): Promise<string[]> {
  const found = new Set<string>()
  const site = () => new URL(page.url()).host
  const requested: URL[] = []
  const listeners = {
    pageerror: (error: Error) => found.add(`script error: ${error.message}`),
    // A failed request is also written to the console: it is reported once, with its address.
    console: (message: { type(): string; text(): string }) => {
      if (message.type() === 'error' && !message.text().startsWith('Failed to load resource'))
        found.add(`console: ${message.text().slice(0, 300)}`)
    },
    request: (request: { url(): string }) => requested.push(new URL(request.url())),
    response: (response: { status(): number; url(): string }) => {
      if (response.status() >= 400) found.add(`HTTP ${response.status()}: ${response.url()}`)
    },
  }
  page.on('pageerror', listeners.pageerror)
  page.on('console', listeners.console)
  page.on('request', listeners.request)
  page.on('response', listeners.response)
  try {
    await page.goto(url, { waitUntil: 'networkidle' })
    for (const { protocol, host } of requested)
      if (protocol.startsWith('http') && host !== site()) found.add(`outside request: ${host}`)

    await page.evaluate(axe.source)
    const read = await page.evaluate(async (runOnly) => {
      const { axe } = window as unknown as { axe: typeof import('axe-core') }
      const { violations } = await axe.run(document, { runOnly, resultTypes: ['violations'] })
      const { scrollWidth, clientWidth } = document.documentElement
      return {
        violations: violations
          .filter(({ impact }) => impact === 'serious' || impact === 'critical')
          .map(
            ({ id, nodes }) => `${id} (${nodes.map(({ target }) => target.join(' ')).join(', ')})`,
          ),
        overflow: scrollWidth - clientWidth,
        headings: document.querySelectorAll('h1').length,
      }
    }, standards)
    for (const violation of read.violations) found.add(`accessibility: ${violation}`)
    if (read.overflow > 0) found.add(`wider than the screen by ${read.overflow} px`)
    if (!read.headings) found.add('no main heading')
  } finally {
    page.off('pageerror', listeners.pageerror)
    page.off('console', listeners.console)
    page.off('request', listeners.request)
    page.off('response', listeners.response)
  }
  return [...found]
}
