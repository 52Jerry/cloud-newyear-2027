import { defineEventHandler } from 'h3'

let dbInitialized = false

export default defineEventHandler(async (event) => {
  // 只在第一次请求时初始化数据库
  if (!dbInitialized && event.context.cloudflare?.env?.daojishi_db) {
    try {
      const db = event.context.cloudflare.env.daojishi_db

      // 检查表是否存在
      const tables = await db.prepare(
        "SELECT name FROM sqlite_master WHERE type='table' AND name='blessings'"
      ).all()

      if (tables.results.length === 0) {
        console.log('📦 初始化数据库表...')

        // 创建表
        await db.prepare(`
          CREATE TABLE IF NOT EXISTS blessings (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            text TEXT NOT NULL,
            color TEXT NOT NULL,
            nickname TEXT DEFAULT 'AI宠物梦之家',
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP
          )
        `).run()

        // 创建索引
        await db.prepare(`
          CREATE INDEX IF NOT EXISTS idx_blessings_created_at ON blessings(created_at DESC)
        `).run()

        console.log('✅ 数据库表初始化成功！')
      }

      // 在线人数登记表：独立于 blessings，已存在的旧库也会补建
      await db.prepare(`
        CREATE TABLE IF NOT EXISTS presence (
          client_id TEXT PRIMARY KEY,
          last_seen DATETIME DEFAULT CURRENT_TIMESTAMP
        )
      `).run()

      dbInitialized = true
    } catch (error) {
      console.error('❌ 数据库初始化失败:', error)
    }
  }
})
