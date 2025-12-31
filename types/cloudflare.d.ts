// Cloudflare D1 数据库类型定义
interface Env {
  daojishi_db: D1Database
}

declare module 'h3' {
  interface H3EventContext {
    cloudflare?: {
      env?: Env
    }
  }
}

export {}
