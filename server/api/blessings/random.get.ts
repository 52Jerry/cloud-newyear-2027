import { defineEventHandler, getQuery } from 'h3'
import { useDB } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  try {
    const db = useDB(event)
    const query = getQuery(event)
    const limit = Math.min(parseInt(query.limit as string) || 10, 50)

    // 获取随机祝福
    const { results } = await db.prepare(
      'SELECT id, text, color, nickname FROM blessings ORDER BY RANDOM() LIMIT ?'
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
