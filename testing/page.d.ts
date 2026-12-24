import type { BrowserContextOptions, Page, ViewportSize } from 'playwright-core'

/**
 * Two visitors: a wide screen in light, a small phone in dark. Nothing moves for them, so what
 * appears while scrolling is there at once. Options for `browser.newContext`.
 */
export declare const visitors: Record<
  'desktop' | 'phone',
  BrowserContextOptions & { viewport: ViewportSize }
>

/**
 * Opens a page and lists what a visitor would trip over: a script error, a request that fails or
 * leaves the site, a serious accessibility violation, a page wider than the screen, no main
 * heading. An empty list means that nothing was found. Needs `axe-core` and Playwright in the
 * application, as development dependencies.
 */
export declare function inspectPage(page: Page, url: string): Promise<string[]>
