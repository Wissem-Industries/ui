import { rm } from 'node:fs/promises'
import { join } from 'node:path'
import { pathToFileURL } from 'node:url'
import { addServerPlugin, createResolver, defineNuxtModule, importModule } from '@nuxt/kit'

export interface LightOptions {
  /**
   * Script of the pages served without Vue. It calls `startLight()` and adds what only this site
   * needs. Without it, a page with `noScripts` gets the behaviours of Wissem UI alone.
   */
  entry?: string
}

const BASE = '/_wi'

/**
 * Light pages: a route with the rule `noScripts` keeps its Nuxt rendering and receives a small
 * script instead of Vue. The script is built here, once, and added to the pages by
 * `server/light.ts`.
 */
export default defineNuxtModule<LightOptions>({
  meta: { name: 'wissem-ui-light', configKey: 'wiLight' },
  async setup(options, nuxt) {
    const { resolve } = createResolver(import.meta.url)
    const wanted =
      options.entry || Object.values(nuxt.options.routeRules ?? {}).some((rule) => rule.noScripts)
    if (!wanted || nuxt.options._prepare) return

    // Not in the build directory: Nuxt empties it after the modules have run.
    const outDir = join(nuxt.options.rootDir, 'node_modules/.cache/wissem-ui-light')
    await rm(outDir, { recursive: true, force: true })
    const { build } = await importModule<typeof import('vite')>('vite', {
      url: nuxt.options.modulesDir.map((dir) => pathToFileURL(`${dir}/`)),
    })
    const cookies = (nuxt.options as { colorMode?: { cookieAttrs?: { domain?: string } } })
      .colorMode?.cookieAttrs
    const result = await build({
      configFile: false,
      root: nuxt.options.rootDir,
      logLevel: 'warn',
      publicDir: false,
      base: `${BASE}/`,
      define: { __WI_COOKIE_DOMAIN__: JSON.stringify(cookies?.domain ?? '') },
      resolve: { alias: { '#shared': join(nuxt.options.rootDir, 'shared') } },
      build: {
        outDir,
        emptyOutDir: false,
        target: 'es2022',
        modulePreload: false,
        rollupOptions: {
          input: {
            light: options.entry
              ? join(nuxt.options.rootDir, options.entry)
              : resolve('../app/light/default.ts'),
          },
          output: { entryFileNames: '[name]-[hash].js', chunkFileNames: '[name]-[hash].js' },
        },
      },
    })
    const outputs = [result].flat().flatMap((bundle) => ('output' in bundle ? bundle.output : []))
    const file = outputs.find((chunk) => chunk.type === 'chunk' && chunk.isEntry)?.fileName
    if (!file) throw new Error('Wissem UI: the light script was not built')

    nuxt.options.runtimeConfig.wiLightScript = `${BASE}/${file}`
    nuxt.options.nitro.publicAssets ??= []
    nuxt.options.nitro.publicAssets.push({ dir: outDir, baseURL: BASE, maxAge: 31_536_000 })
    addServerPlugin(resolve('../server/light'))
  },
})
