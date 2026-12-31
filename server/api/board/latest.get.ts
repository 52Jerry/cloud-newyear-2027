import { defineEventHandler, getQuery } from 'h3'
import { useDB } from '~/server/utils/db'

/**
 * 轮询增量：用 after（最后一条 id）拉取新留言，避免同一秒内多条消息被漏掉。
 * 兼容旧的 since（created_at）参数。
 */
export default defineEventHandler(async (event) => {
  try {
    const db = useDB(event)
    const query = getQuery(event)
    const after = parseInt(query.after as string) || 0
    const since = typeof query.since === 'string' ? query.since.trim() : ''

    if (!after && !since) {
      return { success: true, data: { items: [] } }
    }

    // after 分支按 id 正序取 50 条：哪怕 3 秒内新增超过 20 条也不会漏中间那段
    // （前端再把结果反序插到列表头部）；since 为兼容旧参数，保持倒序但放宽到 50 条
    const sql = after
      ? 'SELECT id, text, nickname, client_id, created_at FROM board_messages WHERE id > ? ORDER BY id ASC LIMIT 50'
      : 'SELECT id, text, nickname, client_id, created_at FROM board_messages WHERE created_at > ? ORDER BY created_at DESC, id DESC LIMIT 50'
    const { results } = await db.prepare(sql).bind(after || since).all()

    return { success: true, data: { items: results } }
  } catch (error) {
    console.error('轮询最新留言失败:', error)
    return { success: false, error: '轮询最新留言失败' }
  }
})
