import { defineEventHandler } from 'h3'
import { useDB } from '~/server/utils/db'

/** 读取最近 2 分钟活跃人数 */
export default defineEventHandler(async (event) => {
  try {
    const db = useDB(event)
    const row = await db.prepare(
      "SELECT COUNT(*) as total FROM presence WHERE last_seen > datetime('now', '-2 minutes')"
    ).first() as { total: number } | null

    return { success: true, data: { online: row?.total ?? 0 } }
  } catch (error) {
    console.error('获取在线人数失败:', error)
    return { success: false, data: { online: 0 } }
  }
})
