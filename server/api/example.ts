import { useDB } from '../utils/db'

/**
 * 示例 API 路由：演示如何使用 D1 数据库
 * 访问路径: /api/example
 */
export default defineEventHandler(async (event) => {
  try {
    // 获取 D1 数据库实例
    const db = useDB(event)

    // 示例查询：测试数据库连接
    const testStmt = await db.prepare('SELECT 1 as test')
    const testResult = await testStmt.first()

    return {
      success: true,
      message: 'D1 数据库连接成功！',
      data: {
        connectionTest: testResult?.test === 1 ? '通过' : '失败',
        timestamp: new Date().toISOString(),
        binding: 'daojishi_db'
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
