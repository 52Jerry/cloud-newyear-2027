// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2024-11-01',
  devtools: { enabled: true },

  modules: ['nitro-cloudflare-dev'],

  ssr: false,

  components: false,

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
    server: {
      host: '0.0.0.0',
      allowedHosts: true
    },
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
      title: '2027 云端跨年 · 一起倒数',
      meta: [
        { charset: 'utf-8' },
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'description', content: '2027 云端跨年倒计时 · 一起倒数，一起送上新年祝福' },
        { name: 'theme-color', content: '#2B0A12' },
        // 分享到微信 / QQ / 微博 / X 时的卡片信息
        { property: 'og:type', content: 'website' },
        { property: 'og:site_name', content: '2027 云端跨年' },
        { property: 'og:title', content: '2027 云端跨年 · 一起倒数' },
        { property: 'og:description', content: '一起倒数，一起送上新年祝福。零点烟花齐放，把祝福送上云端。' },
        { property: 'og:url', content: 'https://rawu.xyz/' },
        { property: 'og:image', content: 'https://rawu.xyz/og-image.png' },
        { property: 'og:image:width', content: '1200' },
        { property: 'og:image:height', content: '630' },
        { name: 'twitter:card', content: 'summary_large_image' },
        { name: 'twitter:title', content: '2027 云端跨年 · 一起倒数' },
        { name: 'twitter:description', content: '一起倒数，一起送上新年祝福。' },
        { name: 'twitter:image', content: 'https://rawu.xyz/og-image.png' }
      ],
      link: [
        { rel: 'icon', type: 'image/svg+xml', href: '/favicon.svg' }
      ]
    }
  }
})
