/**
 * 获取 D1 数据库实例
 * @param event H3 事件对象
 * @returns D1Database 实例
 */
export function useDB(event: any): D1Database {
  const { cloudflare } = event.context

  // 高频接口不再逐次打印上下文，避免线上日志被刷屏；缺绑定时错误信息里会列出可用绑定
  if (!cloudflare?.env?.daojishi_db) {
    throw new Error(`D1 数据库未配置或不可用。可用的绑定: ${cloudflare?.env ? Object.keys(cloudflare.env).join(', ') : '无'}`)
  }

  return cloudflare.env.daojishi_db
}
