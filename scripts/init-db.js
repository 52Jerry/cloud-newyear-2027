import { execSync } from 'child_process'

console.log('🔍 检查数据库是否需要初始化...')

// 等待一下，确保 wrangler 已经启动
await new Promise(resolve => setTimeout(resolve, 2000))

let retries = 0
const maxRetries = 5

while (retries < maxRetries) {
  try {
    // 检查数据库表是否存在
    const result = execSync(
      'wrangler d1 execute daojishi_db --local --command="SELECT name FROM sqlite_master WHERE type=\'table\' AND name=\'blessings\';"',
      { encoding: 'utf-8' }
    )

    if (result.includes('"name": "blessings"')) {
      console.log('✅ 数据库已存在，无需初始化')
      break
    } else {
      throw new Error('表不存在')
    }
  } catch (error) {
    console.log(`📦 初始化数据库 (尝试 ${retries + 1}/${maxRetries})...`)
    try {
      execSync(
        'wrangler d1 execute daojishi_db --local --file=migrations/0001_create_blessings.sql',
        { stdio: 'inherit' }
      )
      console.log('✅ 数据库初始化成功！')
      break
    } catch (initError) {
      retries++
      if (retries >= maxRetries) {
        console.error('❌ 数据库初始化失败:', initError.message)
        process.exit(1)
      }
      await new Promise(resolve => setTimeout(resolve, 1000))
    }
  }
}
