export default defineNuxtConfig({
  extends: ['..'],
  devtools: { enabled: true },
  routeRules: { '/light': { noScripts: true } },
})
