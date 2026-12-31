import { defineEventHandler, readBody } from 'h3'
import { useDB } from '~/server/utils/db'

// 每个 isolate 每 5 分钟清理一次一天前的旧访客行，避免 presence 表无限膨胀
let lastCleanupAt = 0
const CLEANUP_INTERVAL = 5 * 60 * 1000

/** 心跳上报：用随机 client_id 去重，统计最近 2 分钟活跃人数 */
export default defineEventHandler(async (event) => {
  try {
    const db = useDB(event)
    const body = await readBody(event)
    const id = typeof body?.id === 'string' ? body.id.slice(0, 40) : ''

    if (!id) {
      return { success: false, error: '缺少 client id' }
    }

    await db.prepare(
      'INSERT OR REPLACE INTO presence (client_id, last_seen) VALUES (?, CURRENT_TIMESTAMP)'
    ).bind(id).run()

    if (Date.now() - lastCleanupAt > CLEANUP_INTERVAL) {
      lastCleanupAt = Date.now()
      await db.prepare(
        "DELETE FROM presence WHERE last_seen < datetime('now', '-1 day')"
      ).run()
    }

    const row = await db.prepare(
      "SELECT COUNT(*) as total FROM presence WHERE last_seen > datetime('now', '-2 minutes')"
    ).first() as { total: number } | null

    return { success: true, data: { online: row?.total ?? 1 } }
  } catch (error) {
    console.error('更新在线状态失败:', error)
    return { success: false, error: '更新在线状态失败' }
  }
})
