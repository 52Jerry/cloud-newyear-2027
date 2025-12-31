import { defineEventHandler, getQuery } from 'h3'
import { useDB } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  try {
    const db = useDB(event)
    const query = getQuery(event)

    // 获取最后一次查询的时间戳
    const since = query.since as string

    let sql = 'SELECT id, text, color, nickname, created_at FROM blessings'
    let params: any[] = []

    if (since) {
      sql += ' WHERE created_at > ?'
      params.push(since)
    }

    sql += ' ORDER BY created_at DESC LIMIT 50'

    const { results } = await db.prepare(sql).bind(...params).all()

    return {
      success: true,
      data: {
        items: results,
        timestamp: new Date().toISOString()
      }
    }
  } catch (error) {
    console.error('获取最新祝福失败:', error)
    return {
      success: false,
      error: '获取最新祝福失败'
    }
  }
})
