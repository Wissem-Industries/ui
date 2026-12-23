import type { Directive } from 'vue'
import { revealOnScroll } from '../light/behaviors'

interface RevealElement extends HTMLElement {
  __wiReveal?: IntersectionObserver
}

/**
 * `v-reveal` fades an element in when it scrolls into view. The optional
 * value is the position in a group, used to stagger siblings.
 *
 * Content that is already on screen at hydration is left alone: it never
 * flashes hidden, and the largest paint is not delayed. Without JavaScript
 * every element stays visible.
 */
const reveal: Directive<RevealElement, number | undefined> = {
  // Read by the light script on the pages served without Vue.
  getSSRProps: ({ value = 0 }) => ({ 'data-wi-reveal': value }),
  mounted(el, { value = 0 }) {
    el.__wiReveal = revealOnScroll(el, value)
  },
  unmounted(el) {
    el.__wiReveal?.disconnect()
  },
}

export default defineNuxtPlugin((nuxtApp) => {
  nuxtApp.vueApp.directive('reveal', reveal)
})
