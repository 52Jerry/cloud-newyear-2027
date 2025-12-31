import { defineEventHandler, getQuery } from 'h3'

export default defineEventHandler(async (event) => {
  try {
    const { daojishi_db } = event.context.cloudflare.env
    const query = getQuery(event)
    const limit = Math.min(parseInt(query.limit as string) || 10, 50)

    // 获取随机祝福
    const { results } = await daojishi_db.prepare(
      'SELECT id, text, color FROM blessings ORDER BY RANDOM() LIMIT ?'
    ).bind(limit).all()

    return {
      success: true,
      data: results
    }
  } catch (error) {
    console.error('获取随机祝福失败:', error)
    return {
      success: false,
      error: '获取随机祝福失败'
    }
  }
})
