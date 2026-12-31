import { defineEventHandler, readBody } from 'h3'
import { useDB } from '~/server/utils/db'
import { randomNickname } from '~/server/utils/nickname'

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
