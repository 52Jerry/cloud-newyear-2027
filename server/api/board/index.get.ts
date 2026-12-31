import { defineEventHandler, getQuery } from 'h3'
import { useDB } from '~/server/utils/db'

/** 分页获取留言板留言（最新在前） */
export default defineEventHandler(async (event) => {
  try {
    const db = useDB(event)
    const query = getQuery(event)

    const page = Math.max(1, parseInt(query.page as string) || 1)
    const limit = Math.min(50, Math.max(1, parseInt(query.limit as string) || 20))
    const offset = (page - 1) * limit

    const countResult = await db.prepare(
      'SELECT COUNT(*) as total FROM board_messages'
    ).first()

    const { results } = await db.prepare(
      'SELECT id, text, nickname, client_id, created_at FROM board_messages ORDER BY created_at DESC, id DESC LIMIT ? OFFSET ?'
    ).bind(limit, offset).all()

    return {
      success: true,
      data: {
        items: results,
        total: countResult.total,
        page,
        limit,
        hasMore: offset + results.length < countResult.total
      }
    }
  } catch (error) {
    console.error('获取留言列表失败:', error)
    return { success: false, error: '获取留言列表失败' }
  }
})
