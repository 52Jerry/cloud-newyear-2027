import { defineNitroPlugin } from 'nitropack/runtime'

export default defineNitroPlugin((nitroApp) => {
  // 在开发环境中，我们需要手动设置 Cloudflare 环境
  if (process.dev) {
    nitroApp.hooks.hook('request', async (event) => {
      // 确保 cloudflare 上下文存在
      if (!event.context.cloudflare) {
        event.context.cloudflare = {
          env: {},
          cf: {},
          ctx: {
            waitUntil: () => {},
            passThroughOnException: () => {}
          }
        }
      }
    })
  }
})
