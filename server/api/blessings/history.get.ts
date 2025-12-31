import { defineEventHandler, getQuery } from 'h3'

export default defineEventHandler(async (event) => {
  try {
    const { daojishi_db } = event.context.cloudflare.env
    const query = getQuery(event)

    // 获取分页参数
    const page = parseInt(query.page as string) || 1
    const limit = parseInt(query.limit as string) || 20
    const offset = (page - 1) * limit

    // 获取总数
    const countResult = await daojishi_db.prepare(
      'SELECT COUNT(*) as total FROM blessings'
    ).first()

    // 获取分页数据
    const { results } = await daojishi_db.prepare(
      'SELECT id, text, color, nickname, created_at FROM blessings ORDER BY created_at DESC LIMIT ? OFFSET ?'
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
    console.error('获取历史祝福列表失败:', error)
    return {
      success: false,
      error: '获取历史祝福列表失败'
    }
  }
})
