-- 可选：在线人数表补索引 + 清理一天前的旧访客行
-- 自动建表中间件 server/middleware/db-init.ts 已会补建该索引，
-- 线上若想立刻生效可执行：
-- npx wrangler d1 execute ai-pet-dream-home-db --remote --file=./migrations/0005_presence_index.sql

CREATE INDEX IF NOT EXISTS idx_presence_last_seen ON presence(last_seen);
DELETE FROM presence WHERE last_seen < datetime('now', '-1 day');
