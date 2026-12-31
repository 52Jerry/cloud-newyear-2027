import { defineEventHandler } from 'h3'

export default defineEventHandler(async (event) => {
  try {
    const { daojishi_db } = event.context.cloudflare.env

    // 获取最近的 100 条祝福
    const { results } = await daojishi_db.prepare(
      'SELECT id, text, color, nickname, created_at FROM blessings ORDER BY created_at DESC LIMIT 100'
    ).all()

    return {
      success: true,
      data: results
    }
  } catch (error) {
    console.error('获取祝福列表失败:', error)
    return {
      success: false,
      error: '获取祝福列表失败'
    }
  }
})
