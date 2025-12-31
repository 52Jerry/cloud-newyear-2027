/**
 * 获取 D1 数据库实例
 * @param event H3 事件对象
 * @returns D1Database 实例
 */
export function useDB(event: any): D1Database {
  const { cloudflare } = event.context

  if (!cloudflare?.env?.daojishi_db) {
    throw new Error('D1 数据库未配置或不可用')
  }

  return cloudflare.env.daojishi_db
}
