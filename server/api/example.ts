import { useDB } from '../utils/db'

/**
 * 示例 API 路由：演示如何使用 D1 数据库
 * 访问路径: /api/example
 */
export default defineEventHandler(async (event) => {
  try {
    // 获取 D1 数据库实例
    const db = useDB(event)

    // 示例查询：获取数据库版本信息
    const versionStmt = await db.prepare('SELECT sqlite_version() as version')
    const versionResult = await versionStmt.first()

    return {
      success: true,
      message: 'D1 数据库连接成功',
      data: {
        sqliteVersion: versionResult?.version,
        timestamp: new Date().toISOString()
      }
    }
  } catch (error: any) {
    return {
      success: false,
      message: 'D1 数据库连接失败',
      error: error.message
    }
  }
})
