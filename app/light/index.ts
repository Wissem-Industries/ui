// Script of the pages served without Vue (route rule `noScripts`). It gives the components of
// Wissem UI the same behaviour as Vue does elsewhere, from the attributes they render.
import { moveHalo, placeNavIndicator, revealOnScroll, revealTheme, wireMenu } from './behaviors'

// Replaced at build time by modules/light.ts.
declare const __WI_COOKIE_DOMAIN__: string

const TOAST_MS = 5000
const YEAR_S = 60 * 60 * 24 * 365

const all = (selector: string, from: ParentNode = document) => [
  ...from.querySelectorAll<HTMLElement>(selector),
]

function setCookie(name: string, value: string): void {
  const parts = [`${name}=${value}`, 'path=/', `max-age=${YEAR_S}`, 'samesite=lax']
  // The tests and a local preview run a release build on another host, which would refuse the domain.
  const domain = __WI_COOKIE_DOMAIN__.replace(/^\./, '')
  if (domain && `.${location.hostname}`.endsWith(`.${domain}`)) parts.push(`domain=.${domain}`)
  if (location.protocol === 'https:') parts.push('secure')
  // biome-ignore lint/suspicious/noDocumentCookie: the Cookie Store API is missing in Safari
  document.cookie = parts.join(';')
}

/** The browser bars follow the background of the page. */
function matchBrowserBars(): void {
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute('content', getComputedStyle(document.documentElement).backgroundColor)
}

function setTheme(theme: string): void {
  const { classList } = document.documentElement
  classList.remove('light', 'dark')
  classList.add(theme)
  setCookie('wsm_theme', theme)
  matchBrowserBars()
}

/** Shows a message in the region rendered by WLightToasts. */
export function toast(
  title: string,
  description = '',
  color: 'success' | 'error' = 'success',
): void {
  const region = document.querySelector('[data-wi-toasts]')
  const model = document.querySelector<HTMLTemplateElement>('template[data-wi-toast]')
  const message = model?.content.firstElementChild?.cloneNode(true) as HTMLElement | undefined
  if (!region || !message) return
  message.dataset.color = color
  const fill = (selector: string, text: string) => {
    const element = message.querySelector(selector)
    if (element) element.textContent = text
  }
  fill('[data-title]', title)
  fill('[data-text]', description)
  region.append(message)
  setTimeout(() => message.remove(), TOAST_MS)
}

/** Filter buttons: `data-wi-filter="<id of the list>"`, items marked by `data-wi-item`. */
function applyFilter(button: HTMLElement): void {
  const group = button.closest<HTMLElement>('[data-wi-filter]')
  const previous = group?.querySelector<HTMLElement>('[aria-pressed="true"]')
  const list = document.getElementById(group?.dataset.wiFilter ?? '')
  if (!previous || !list || previous === button) return
  // Both looks were rendered by Vue: the two buttons trade theirs.
  const active = previous.className
  previous.className = button.className
  button.className = active
  previous.setAttribute('aria-pressed', 'false')
  button.setAttribute('aria-pressed', 'true')
  const value = button.dataset.value
  for (const item of all('[data-wi-item]', list)) {
    item.hidden = value !== 'all' && item.dataset.wiItem !== value
  }
}

/** Starts every behaviour found on the page. */
export function startLight(): void {
  matchBrowserBars()

  document.addEventListener('click', (event) => {
    const target = (event.target as Element).closest<HTMLElement>(
      '[data-wi-theme],[data-wi-locale],[data-wi-say],[data-wi-filter] [data-value]',
    )
    if (!target) return
    const { wiTheme, wiLocale, wiSay, wiText } = target.dataset
    if (wiTheme !== undefined) {
      const next = document.documentElement.classList.contains('dark') ? 'light' : 'dark'
      void revealTheme(event, target, () => setTheme(next))
    } else if (wiLocale) setCookie('wsm_locale', wiLocale)
    else if (wiSay) toast(wiSay, wiText)
    else applyFilter(target)
  })

  for (const button of all('[popovertarget]')) {
    const menu = document.getElementById(button.getAttribute('popovertarget') ?? '')
    if (menu?.getAttribute('role') === 'menu') wireMenu(button, menu)
  }

  for (const list of all('.wi-navbar__list')) {
    placeNavIndicator(list)
    requestAnimationFrame(() => {
      list.dataset.ready = 'true'
    })
    new ResizeObserver(() => placeNavIndicator(list)).observe(list)
  }

  document.addEventListener(
    'pointermove',
    (event) => {
      const card = (event.target as Element).closest?.<HTMLElement>('.wi-glass-card--halo')
      if (card) moveHalo(card, event)
    },
    { passive: true },
  )

  for (const el of all('[data-wi-reveal]')) revealOnScroll(el, Number(el.dataset.wiReveal))
}
