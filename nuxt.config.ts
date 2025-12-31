// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  modules: ['nitro-cloudflare-dev'],

  ssr: false,

  components: false,

  imports: {
    autoImport: false
  },

  nitro: {
    preset: 'cloudflare-pages',
    prerender: {
      crawlLinks: false,
      routes: ['/']
    },
    externals: {
      inline: ['cookie-es']
    },
    cloudflare: {
      pages: {
        routes: {
          exclude: []
        }
      }
    },
    experimental: {
      wasm: true
    }
  },

  $development: {
    nitro: {
      preset: 'cloudflare-module'
    }
  },

  vite: {
    plugins: [
      {
        name: 'filter-nuxt-components',
        enforce: 'pre',
        configResolved(config: any) {
          config.plugins = config.plugins.filter(
            (plugin: any) => plugin.name !== 'nuxt:components:imports'
          )
        }
      }
    ],
    build: {
      rollupOptions: {
        output: {
          manualChunks: undefined
        }
      }
    }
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
