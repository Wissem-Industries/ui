# Wissem UI

Shared design system for the `wissem.pro` applications, published as a Nuxt layer.

[![CI](https://ci.wissem.pro/api/badges/11/status.svg)](https://ci.wissem.pro/repos/11)
[![Release](https://img.shields.io/github/v/release/Wissem-Industries/ui?sort=semver)](https://github.com/Wissem-Industries/ui/releases)
[![License](https://img.shields.io/badge/license-MIT-blue)](LICENSE)

The layer brings the theme, design tokens, Nuxt UI defaults, local Funnel Display, Funnel Sans and Geist Mono fonts, Remix and Circle Flags icons, and a few shared components. Applications keep their own pages and logic.

Built with Nuxt 4, Vue 3, Nuxt UI 4 and Tailwind CSS 4.

## Usage

The `@wissem-industries/ui` package is public on GitHub Packages. GitHub's npm registry still asks for a token, even for a public package: add a personal access token with `read:packages` to your user `.npmrc`, next to the scope's registry.

```ini
@wissem-industries:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_TOKEN}
```

Then:

```bash
bun add --dev @wissem-industries/ui
```

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  extends: ['@wissem-industries/ui'],
})
```

```vue
<!-- app/app.vue -->
<template>
  <UApp>
    <NuxtPage />
  </UApp>
</template>
```

An application overrides the theme in its own `app/app.config.ts`. Priority: Nuxt UI defaults, then this layer, then the application.

### Shared theme and language

The theme is stored in the `wsm_theme` cookie. Applications that install `@nuxtjs/i18n` also inherit the `wsm_locale` language cookie; an application that does not offer the stored language keeps its default one.

Both cookies are written for the domain set in `WSM_COOKIE_DOMAIN` at build time. Release builds set `.wissem.pro` so that the choice follows the visitor across subdomains. Leave it empty locally: browsers reject a `.wissem.pro` cookie on `localhost`.

### Components

| Component              | Purpose                                                                                                                                            |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WNavbar`              | Floating navigation bar. Icons only below 640 px, a sliding indicator on the active link. Keep the `#trailing` slot to icon buttons on phones.     |
| `WColorModeButton`     | Light and dark toggle.                                                                                                                             |
| `WLocaleSelect`        | Language menu. Options can carry a `to` link.                                                                                                      |
| `WAmbient`             | Blurred copy of an image or of the primary color behind its content.                                                                               |
| `WGlassCard`           | Featured card on a glass surface: a violet halo follows the pointer; `interactive` for a card that leads somewhere (lift and violet edge instead). |
| `WGridBackground`      | Background grid that fades downwards.                                                                                                              |
| `WStatusPage`          | Full-page status screen: 404, 401, 403, 429, 500, 503, offline, coming soon.                                                                       |
| `wi-enter`, `v-reveal` | Entrance and scroll reveal animations, disabled with reduced motion.                                                                               |

### Pages without Vue

A content page can keep its Nuxt rendering and receive a script of about 2 KB (compressed) instead of Vue. Turn it on page by page, then remove the rule to get Vue back:

```ts
export default defineNuxtConfig({
  extends: ['@wissem-industries/ui'],
  routeRules: { '/legal': { noScripts: true } },
  // Optional: a script of your own, for what only your pages need.
  wiLight: { entry: 'light/main.ts' },
})
```

```ts
// light/main.ts
import { startLight, toast } from '@wissem-industries/ui/app/light'

startLight()
```

The theme button, the language menu, the navigation, the card halo and `v-reveal` work the same on both kinds of page. Give `WLocaleSelect` a `to` link per language. These attributes replace the event handlers that Vue would have run:

| Attribute                                                                                         | Effect                                                    |
| ------------------------------------------------------------------------------------------------- | --------------------------------------------------------- |
| `data-wi-say`, `data-wi-text`                                                                     | Click: shows a message. The page needs `<WLightToasts />` |
| `data-wi-filter="<list id>"` on a group, `data-value` on its buttons, `data-wi-item` on the items | Filters a list; the value `all` shows everything          |

`event.context.wiScriptHashes` holds the hashes of the inline scripts left in the page, for a Content Security Policy without `unsafe-inline`.

### Styles

Only the styles of the components found in the templates are sent. A component reached by its name only (`h`, `resolveComponent`) must be listed in the application: `ui: { experimental: { componentDetection: ['Modal'] } }`.

### Application components

Building blocks of the private applications (Stages, Housing): same header, figures, filters, pills and detail sections everywhere. They carry no business rule; texts come from props, built-in labels follow the language of the status screens.

| Component     | Purpose                                                                                                                  |
| ------------- | ------------------------------------------------------------------------------------------------------------------------ |
| `WPageHeader` | Eyebrow, title, description and actions on the right, or under the text when the screen is narrow.                       |
| `WStatTiles`  | Row of key figures; a tile with `to` is a link to the matching list, a zero value is dimmed.                             |
| `WFilterBar`  | Search field, folding panel of filters with a counter of active filters, reset button. `leading` slot for a view switch. |
| `WSegmented`  | Switch between two to four views of a list (`v-model`).                                                                  |
| `WPill`       | Status pill with a tone (`primary`, `success`, `warning`, `error`, `info`, `neutral`), AA contrast in both themes.       |
| `WSection`    | Titled block of a detail page, with an `action` slot.                                                                    |
| `WActionBar`  | Main actions of a detail page: floating bar within thumb reach on phones, inline row from `md`.                          |
| `WEmptyState` | Empty list, missing item or failed load, with buttons in the default slot.                                               |
| `WAuthGate`   | Sign-in screen of a private application (Wissem SSO), with a denied state.                                               |

`wiToneSurface` and `wiToneFill` expose the tone classes for custom blocks.

### Error and status pages

The layer ships an `app/error.vue`: a missing route, a thrown `createError` or a server error renders `WStatusPage` with the right kind, in French or English (language of `@nuxtjs/i18n` when installed, then the `wsm_locale` cookie, then the browser). An application that defines its own `app/error.vue` replaces it and can still use the component:

```vue
<WStatusPage kind="maintenance" :until="new Date('2026-10-09T14:30:00')" />
<WStatusPage kind="coming-soon" as="section" :fullscreen="false" />
```

Kinds: `not-found`, `bad-request`, `unauthorized`, `forbidden`, `too-many-requests`, `server-error`, `maintenance`, `offline`, `coming-soon`. Props override the code, title, description, buttons and countdown (`retry-after`); the `home` and `retry` events replace the default actions. Motion stops with `prefers-reduced-motion`.

### Tokens and glass

Four accent palettes ship with the layer and can be switched at runtime through `ui.colors.primary`: `wsm-plum` (default), `wsm-amethyst`, `wsm-dusk` and `wsm-electric`; `wsm-violet` is an alias of Plum. Buttons and controls never use a solid fill, and violet labels keep at least 4.5:1 contrast on their tint with every palette. Tailwind's built-in palettes and status colours are unchanged.

For buttons, `color="secondary"` always renders the primary `subtle` style, regardless of the requested variant. It follows the current primary accent instead of introducing another color. Use `variant="subtle"` with the default color for the same appearance.

Tokens live in `app/assets/css/tokens.css` (surfaces, radii, durations, easings) and are not redefined by applications. Floating layers (menus, popovers, dialogs, toasts) use the `wi-glass` material, which turns opaque with reduced transparency, higher contrast or without `backdrop-filter`. Keep it off repeated list items.

### Request size

On the Bun server, a request body over 1 MB is answered with a 413 before it is read. An application that receives files sets its own limit in `nuxt.config.ts`:

```ts
runtimeConfig: {
  wiMaxBodyBytes: 5 * 1024 * 1024
}
```

### Page check

`testing/page.js` opens a page like two visitors, on a wide light screen and on a small dark phone, and lists what they would trip over: script errors, failed or outside requests, serious accessibility violations, a page wider than the screen, no main heading. It needs `axe-core` and Playwright as development dependencies.

```ts
import { expect, test } from '@playwright/test'
import { inspectPage, visitors } from '@wissem-industries/ui/testing/page.js'

test('the contact page reads well on a phone', async ({ browser }) => {
  const context = await browser.newContext(visitors.phone)
  expect(await inspectPage(await context.newPage(), '/contact')).toEqual([])
})
```

## Development

```bash
bun install
bun run dev     # playground in .playground
bun run check   # lint, typecheck, build, package dry run
```

To try an unpublished version in an application, run `bun pm pack` here and `bun add --dev <path to the .tgz>` there.

## Release

Versions follow Semantic Versioning: a breaking change to a component, a token or a default is a major release. Changes are listed in [CHANGELOG.md](CHANGELOG.md).

```bash
bun run release 1.1.0   # updates package.json and the changelog
```

Merge the release pull request, then push the `v1.1.0` tag: the pipeline checks it against `package.json` and publishes the package.

## License

[MIT](LICENSE)
