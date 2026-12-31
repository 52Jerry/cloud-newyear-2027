import { defineEventHandler, getQuery } from 'h3'
import { useDB } from '~/server/utils/db'

/**
 * 聊天消息：首次取最近 40 条（正序），之后用 after（最后一条 id）增量拉取。
 * 无 WebSocket / Durable Objects，前端每 3 秒轮询一次实现准实时。
 */
export default defineEventHandler(async (event) => {
  try {
    const db = useDB(event)
    const query = getQuery(event)
    const after = parseInt(query.after as string) || 0

    let results: unknown[]
    if (after) {
      const res = await db.prepare(
        'SELECT id, text, nickname, client_id, created_at FROM chat_messages WHERE id > ? ORDER BY created_at ASC, id ASC LIMIT 50'
      ).bind(after).all()
      results = res.results
    } else {
      const res = await db.prepare(
        'SELECT * FROM (SELECT id, text, nickname, client_id, created_at FROM chat_messages ORDER BY created_at DESC, id DESC LIMIT 40) ORDER BY created_at ASC, id ASC'
      ).all()
      results = res.results
    }

    return { success: true, data: { items: results } }
  } catch (error) {
    console.error('获取聊天消息失败:', error)
    return { success: false, error: '获取聊天消息失败' }
  }
})
