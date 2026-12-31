import { getHeader } from 'h3'

/**
 * 轻量写接口节流。
 *
 * Cloudflare Workers 的 isolate 内存彼此独立且会随时回收，所以这里只做「同一 isolate 内」
 * 的高频拦截，用于挡住脚本批量灌祝福/留言/聊天，不是严格的全局分布式限流。
 * 公开站点如需硬限流，请再在 Cloudflare 控制台对 /api/* 配 Rate Limiting 规则。
 */
const lastHit = new Map<string, number>()
const MAX_KEYS = 5000

export interface RateLimitResult {
  limited: boolean
  retryAfter: number
}

/** 距上次放行不足 minIntervalMs 时返回 limited=true */
export const checkRateLimit = (key: string, minIntervalMs: number): RateLimitResult => {
  const now = Date.now()
  const last = lastHit.get(key)

  // 表过大时清掉一分钟前的旧记录，避免长时间运行内存膨胀
  if (lastHit.size > MAX_KEYS) {
    for (const [k, t] of lastHit) {
      if (now - t > 60000) lastHit.delete(k)
    }
    if (lastHit.size > MAX_KEYS) lastHit.clear()
  }

  if (last !== undefined && now - last < minIntervalMs) {
    return { limited: true, retryAfter: Math.ceil((minIntervalMs - (now - last)) / 1000) }
  }
  lastHit.set(key, now)
  return { limited: false, retryAfter: 0 }
}

/** 取一个尽量稳定的标识：优先前端 client_id，其次 Cloudflare 提供的访客 IP */
export const rateLimitKey = (event: any, scope: string, clientId: string): string | null => {
  const ip = getHeader(event, 'cf-connecting-ip')
    || (getHeader(event, 'x-forwarded-for') || '').split(',')[0].trim()
    || ''
  const id = (clientId || '').trim().slice(0, 64)
  // 两者都拿不到时返回 null，交给调用方放行，避免所有匿名请求共用一个桶互相误伤
  if (!id && !ip) return null
  return `${scope}:${id || ip}`
}
