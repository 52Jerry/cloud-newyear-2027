// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  ssr: false,

  nitro: {
    preset: 'static'
  },

  app: {
    head: {
      title: '2026 新年倒计时',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '2026 跨年倒计时' }
      ]
    }
  }
})
