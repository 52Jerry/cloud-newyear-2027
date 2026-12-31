import { defineEventHandler, readBody } from 'h3'
import { useDB } from '~/server/utils/db'
import { randomNickname } from '~/server/utils/nickname'
import { checkRateLimit, rateLimitKey } from '~/server/utils/rate-limit'

/** 发送聊天消息 */
export default defineEventHandler(async (event) => {
  try {
    const db = useDB(event)
    const body = await readBody(event)

    const text = typeof body.text === 'string' ? body.text.trim() : ''
    if (!text) {
      return { success: false, error: '消息内容不能为空' }
    }
    if (text.length > 140) {
      return { success: false, error: '消息内容不能超过 140 个字符' }
    }

    // 轻量节流：聊天 1 秒一条，不影响正常连聊，只挡脚本刷屏
    const clientId = (typeof body.client_id === 'string' ? body.client_id.trim() : '').slice(0, 64)
    const key = rateLimitKey(event, 'chat', clientId)
    if (key) {
      const gate = checkRateLimit(key, 1000)
      if (gate.limited) {
        return { success: false, error: '说得太快啦，稍等一下' }
      }
    }

    const nickname = (typeof body.nickname === 'string' ? body.nickname.trim() : '').slice(0, 20) || randomNickname()

    const result = await db.prepare(
      'INSERT INTO chat_messages (text, nickname, client_id) VALUES (?, ?, ?)'
    ).bind(text, nickname, clientId).run()

    const row = await db.prepare(
      'SELECT id, text, nickname, client_id, created_at FROM chat_messages WHERE id = ?'
    ).bind(result.meta.last_row_id).first()

    return { success: true, data: row }
  } catch (error) {
    console.error('发送消息失败:', error)
    return { success: false, error: '发送消息失败' }
  }
})
