// Behaviours shared by the Vue components and by the light script of the pages served without Vue.
// Plain DOM code: nothing here may import Vue or Nuxt.

export const reducedMotion = () => matchMedia('(prefers-reduced-motion: reduce)').matches

/** Changes the theme behind a circle that grows from the button. */
export async function revealTheme(
  event: MouseEvent,
  button: HTMLElement,
  apply: () => void | Promise<void>,
): Promise<void> {
  if (!document.startViewTransition || reducedMotion()) return void (await apply())

  // Pointer position for a click, button center for the keyboard.
  const bounds = button.getBoundingClientRect()
  const x = event.detail > 0 ? event.clientX : bounds.left + bounds.width / 2
  const y = event.detail > 0 ? event.clientY : bounds.top + bounds.height / 2
  const radius = Math.hypot(Math.max(x, innerWidth - x), Math.max(y, innerHeight - y))

  const root = document.documentElement
  root.dataset.wiThemeTransition = ''
  const transition = document.startViewTransition(apply)
  transition.finished.finally(() => root.removeAttribute('data-wi-theme-transition'))
  await transition.ready
  root.animate(
    { clipPath: [`circle(0px at ${x}px ${y}px)`, `circle(${radius}px at ${x}px ${y}px)`] },
    {
      duration: 560,
      easing: 'cubic-bezier(0.22, 1, 0.36, 1)',
      pseudoElement: '::view-transition-new(root)',
    },
  )
}

/** Moves the highlight of WNavbar under the current entry. */
export function placeNavIndicator(list: HTMLElement): void {
  const active = list.querySelector<HTMLElement>('[aria-current="page"]')
  list.style.setProperty('--wi-nav-w', `${active?.offsetWidth ?? 0}px`)
  list.style.setProperty('--wi-nav-x', `${active?.offsetLeft ?? 0}px`)
  list.dataset.empty = String(!active)
  if (active && list.scrollWidth > list.clientWidth) {
    list.scrollTo({ left: active.offsetLeft - (list.clientWidth - active.offsetWidth) / 2 })
  }
}

/** Keeps the violet halo of a static WGlassCard under the pointer. */
export function moveHalo(card: HTMLElement, event: PointerEvent): void {
  const bounds = card.getBoundingClientRect()
  card.style.setProperty('--wi-glass-x', `${event.clientX - bounds.left}px`)
  card.style.setProperty('--wi-glass-y', `${event.clientY - bounds.top}px`)
}

const STAGGER_MS = 55
const MAX_STAGGER_STEPS = 6

/** Fades an element in when it scrolls into view; one already on screen is left alone. */
export function revealOnScroll(el: HTMLElement, step = 0): IntersectionObserver | undefined {
  if (typeof IntersectionObserver === 'undefined' || reducedMotion()) return
  if (el.getBoundingClientRect().top < innerHeight * 0.92) return

  el.style.setProperty(
    '--wi-reveal-delay',
    `${Math.min(Math.max(step, 0), MAX_STAGGER_STEPS) * STAGGER_MS}ms`,
  )
  el.classList.add('wi-reveal')
  const observer = new IntersectionObserver(
    (entries) => {
      if (!entries.some((entry) => entry.isIntersecting)) return
      el.classList.add('wi-reveal--visible')
      observer.disconnect()
    },
    { threshold: 0.12, rootMargin: '0px 0px -8% 0px' },
  )
  observer.observe(el)
  return observer
}

/** Position, focus and arrow keys of a menu opened by a `popovertarget` button. */
export function wireMenu(button: HTMLElement, menu: HTMLElement): void {
  const items = () => [...menu.querySelectorAll<HTMLElement>('[role="menuitem"]')]
  menu.addEventListener('toggle', (event) => {
    const open = (event as ToggleEvent).newState === 'open'
    button.setAttribute('aria-expanded', String(open))
    if (!open) return
    const bounds = button.getBoundingClientRect()
    menu.style.top = `${bounds.bottom + 10}px`
    menu.style.left = `${Math.max(8, bounds.right - menu.offsetWidth)}px`
    items()[0]?.focus({ preventScroll: true })
  })
  menu.addEventListener('keydown', (event) => {
    const list = items()
    const index = list.indexOf(document.activeElement as HTMLElement)
    const targets: Record<string, number> = {
      ArrowDown: index + 1,
      ArrowUp: index - 1,
      Home: 0,
      End: list.length - 1,
    }
    const target = targets[event.key]
    if (target === undefined) return
    event.preventDefault()
    list.at(target % list.length)?.focus()
  })
}
