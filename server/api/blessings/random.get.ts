import { defineEventHandler, getQuery } from 'h3'
import { useDB } from '~/server/utils/db'

export default defineEventHandler(async (event) => {
  try {
    const db = useDB(event)
    const query = getQuery(event)
    const limit = Math.min(parseInt(query.limit as string) || 10, 50)

    // 只从最近 200 条里随机：子查询走主键索引，避免 ORDER BY RANDOM() 全表扫描；
    // 同时让新祝福优先上墙，零点刷屏时不会一直飘几天前的旧弹幕
    const { results } = await db.prepare(
      `SELECT id, text, color, nickname FROM (
         SELECT id, text, color, nickname FROM blessings ORDER BY id DESC LIMIT 200
       ) ORDER BY RANDOM() LIMIT ?`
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
