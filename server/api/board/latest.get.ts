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

    const sql = after
      ? 'SELECT id, text, nickname, client_id, created_at FROM board_messages WHERE id > ? ORDER BY created_at DESC, id DESC LIMIT 20'
      : 'SELECT id, text, nickname, client_id, created_at FROM board_messages WHERE created_at > ? ORDER BY created_at DESC, id DESC LIMIT 20'
    const { results } = await db.prepare(sql).bind(after || since).all()

    return { success: true, data: { items: results } }
  } catch (error) {
    console.error('轮询最新留言失败:', error)
    return { success: false, error: '轮询最新留言失败' }
  }
})
