import { defineEventHandler, readBody } from 'h3'
import { useDB } from '~/server/utils/db'
import { randomNickname } from '~/server/utils/nickname'
import { checkRateLimit, rateLimitKey } from '~/server/utils/rate-limit'

/** 发布留言板留言 */
export default defineEventHandler(async (event) => {
  try {
    const db = useDB(event)
    const body = await readBody(event)

    const text = typeof body.text === 'string' ? body.text.trim() : ''
    if (!text) {
      return { success: false, error: '留言内容不能为空' }
    }
    if (text.length > 200) {
      return { success: false, error: '留言内容不能超过 200 个字符' }
    }

    // 轻量节流：留言 5 秒一条
    const clientId = (typeof body.client_id === 'string' ? body.client_id.trim() : '').slice(0, 64)
    const key = rateLimitKey(event, 'board', clientId)
    if (key) {
      const gate = checkRateLimit(key, 5000)
      if (gate.limited) {
        return { success: false, error: `发得太快啦，${gate.retryAfter} 秒后再试试` }
      }
    }

    const nickname = (typeof body.nickname === 'string' ? body.nickname.trim() : '').slice(0, 20) || randomNickname()

    const result = await db.prepare(
      'INSERT INTO board_messages (text, nickname, client_id) VALUES (?, ?, ?)'
    ).bind(text, nickname, clientId).run()

    const row = await db.prepare(
      'SELECT id, text, nickname, client_id, created_at FROM board_messages WHERE id = ?'
    ).bind(result.meta.last_row_id).first()

    return { success: true, data: row }
  } catch (error) {
    console.error('发布留言失败:', error)
    return { success: false, error: '发布留言失败' }
  }
})
