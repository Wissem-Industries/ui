import { createHash } from 'node:crypto'
import { defineNitroPlugin, getRouteRules, useRuntimeConfig } from 'nitropack/runtime'

// Prepared on hover, except what changes something (language) or downloads a file.
const SPECULATION_RULES = JSON.stringify({
  prerender: [
    {
      eagerness: 'moderate',
      where: {
        and: [
          { href_matches: '/*' },
          { not: { href_matches: ['/api/*', '/*.pdf', '/*.png'] } },
          {
            not: {
              selector_matches: '[data-wi-locale],[download],[target=_blank],[rel~=nofollow]',
            },
          },
        ],
      },
    },
  ],
})

// Nuxt's own rules would also prepare the language links, which changes the stored language.
const NUXT_SPECULATION_RULES = /<script[^>]*type="speculationrules"[^>]*>[\s\S]*?<\/script>/g
const INLINE_SCRIPT = /<script(?![^>]*(?:\ssrc=|ld\+json))[^>]*>([\s\S]*?)<\/script>/g

/**
 * Pages with the rule `noScripts`: adds the light script and gives the hashes of the inline
 * scripts left in the page as `event.context.wiScriptHashes`, for a policy without
 * `unsafe-inline`.
 */
export default defineNitroPlugin((nitroApp) => {
  const script = String(useRuntimeConfig().wiLightScript ?? '')

  nitroApp.hooks.hook('render:html', (html, { event }) => {
    html.head = html.head.map((part) => part.replace(NUXT_SPECULATION_RULES, ''))
    if (!getRouteRules(event).noScripts) return
    html.head.push(
      `<script type="module" src="${script}"></script>`,
      `<script type="speculationrules">${SPECULATION_RULES}</script>`,
    )
    // Inline handlers written for Vue (NuxtImg) have no use here and the policy refuses them.
    html.body = html.body.map((part) => part.replace(/ on(?:error|load)="[^"]*"/g, ''))
  })

  // On the finished page: another plugin can add its script after this one (the theme script).
  nitroApp.hooks.hook('render:response', (response, { event }) => {
    if (!getRouteRules(event).noScripts || typeof response.body !== 'string') return
    event.context.wiScriptHashes = [...response.body.matchAll(INLINE_SCRIPT)].map(
      ([, code = '']) => `'sha256-${createHash('sha256').update(code).digest('base64')}'`,
    )
  })
})
