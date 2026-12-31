import { defineEventHandler, readBody } from 'h3'
import { useDB } from '~/server/utils/db'
import { randomNickname } from '~/server/utils/nickname'
import { checkRateLimit, rateLimitKey } from '~/server/utils/rate-limit'

export default defineEventHandler(async (event) => {
  try {
    const db = useDB(event)
    const body = await readBody(event)

    // 验证输入
    if (!body.text || body.text.trim().length === 0) {
      return {
        success: false,
        error: '祝福内容不能为空'
      }
    }

    if (body.text.length > 50) {
      return {
        success: false,
        error: '祝福内容不能超过50个字符'
      }
    }

    // 轻量节流：同一访客 3 秒内只放行一条，挡住脚本批量灌弹幕
    const clientId = typeof body.client_id === 'string' ? body.client_id.trim().slice(0, 64) : ''
    const key = rateLimitKey(event, 'blessing', clientId)
    if (key) {
      const gate = checkRateLimit(key, 3000)
      if (gate.limited) {
        return { success: false, error: `手速太快啦，${gate.retryAfter} 秒后再发一条吧` }
      }
    }

    // 未填昵称时生成一个随机昵称
    const nickname = (typeof body.nickname === 'string' ? body.nickname.trim() : '').slice(0, 20) || randomNickname()

    // 插入新祝福
    const result = await db.prepare(
      'INSERT INTO blessings (text, color, nickname) VALUES (?, ?, ?)'
    ).bind(body.text.trim(), body.color || '#FF6B6B', nickname).run()

    return {
      success: true,
      data: {
        id: result.meta.last_row_id,
        text: body.text.trim(),
        color: body.color || '#FF6B6B',
        nickname
      }
    }
  } catch (error) {
    console.error('添加祝福失败:', error)
    return {
      success: false,
      error: '添加祝福失败'
    }
  }
})
