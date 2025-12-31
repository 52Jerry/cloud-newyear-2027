import { defineEventHandler, readBody } from 'h3'

export default defineEventHandler(async (event) => {
  try {
    const { daojishi_db } = event.context.cloudflare.env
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

    // 插入新祝福
    const result = await daojishi_db.prepare(
      'INSERT INTO blessings (text, color, nickname) VALUES (?, ?, ?)'
    ).bind(body.text.trim(), body.color || '#FF6B6B', body.nickname || '匿名').run()

    return {
      success: true,
      data: {
        id: result.meta.last_row_id,
        text: body.text.trim(),
        color: body.color || '#FF6B6B',
        nickname: body.nickname || '匿名'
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
