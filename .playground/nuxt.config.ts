export default defineNuxtConfig({
  extends: ['..'],
  devtools: { enabled: true },
  app: { head: { title: 'Wissem UI', htmlAttrs: { lang: 'en' } } },
  routeRules: { '/light': { noScripts: true } },
})
