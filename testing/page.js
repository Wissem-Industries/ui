// JavaScript and not TypeScript: Node refuses to load types from an installed package, and the
// Playwright runner is Node. The types are in `page.d.ts`.
import axe from 'axe-core'

/** @type {typeof import('./page').visitors} */
export const visitors = {
  desktop: {
    viewport: { width: 1440, height: 900 },
    colorScheme: 'light',
    reducedMotion: 'reduce',
  },
  phone: { viewport: { width: 360, height: 740 }, colorScheme: 'dark', reducedMotion: 'reduce' },
}

const standards = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']

/** @type {typeof import('./page').inspectPage} */
export async function inspectPage(page, url) {
  /** @type {Set<string>} */
  const found = new Set()
  /** @type {URL[]} */
  const requested = []
  const site = () => new URL(page.url()).host
  /** @param {Error} error */
  const onError = (error) => found.add(`script error: ${error.message}`)
  // A failed request is also written to the console: it is reported once, with its address.
  /** @param {import('playwright-core').ConsoleMessage} message */
  const onConsole = (message) => {
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource'))
      found.add(`console: ${message.text().slice(0, 300)}`)
  }
  /** @param {import('playwright-core').Request} request */
  const onRequest = (request) => requested.push(new URL(request.url()))
  /** @param {import('playwright-core').Response} response */
  const onResponse = (response) => {
    if (response.status() >= 400) found.add(`HTTP ${response.status()}: ${response.url()}`)
  }
  page.on('pageerror', onError)
  page.on('console', onConsole)
  page.on('request', onRequest)
  page.on('response', onResponse)
  try {
    await page.goto(url, { waitUntil: 'networkidle' })
    for (const { protocol, host } of requested)
      if (protocol.startsWith('http') && host !== site()) found.add(`outside request: ${host}`)

    await page.evaluate(axe.source)
    const read = await page.evaluate(async (runOnly) => {
      /** @type {{ axe: typeof import('axe-core') }} */
      const { axe } = /** @type {any} */ (window)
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
    page.off('pageerror', onError)
    page.off('console', onConsole)
    page.off('request', onRequest)
    page.off('response', onResponse)
  }
  return [...found]
}
