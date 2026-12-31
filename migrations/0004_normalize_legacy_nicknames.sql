-- 可选脚本：把旧版本写入的固定站点名 / 空署名批量换成随机昵称。
-- 只在希望「历史祝福、留言、聊天里也全是随机昵称」时执行，新部署无需执行。
-- 用法：npx wrangler d1 execute ai-pet-dream-home-db --remote --file=./migrations/0004_normalize_legacy_nicknames.sql
-- SQLite/D1 的 random() 是易变函数，每行都会取到不同的前后缀组合。

UPDATE blessings
SET nickname =
  (CASE abs(random()) % 10
     WHEN 0 THEN '守岁的' WHEN 1 THEN '追光的' WHEN 2 THEN '提灯的'
     WHEN 3 THEN '等零点的' WHEN 4 THEN '赶着春风的' WHEN 5 THEN '贴窗花的'
     WHEN 6 THEN '放烟花的' WHEN 7 THEN '收集好运的' WHEN 8 THEN '捂着耳朵的'
     ELSE '奔向新岁的' END) ||
  (CASE abs(random()) % 10
     WHEN 0 THEN '小锦鲤' WHEN 1 THEN '小灯笼' WHEN 2 THEN '糖葫芦'
     WHEN 3 THEN '小福袋' WHEN 4 THEN '风铃' WHEN 5 THEN '金桔'
     WHEN 6 THEN '纸鸢' WHEN 7 THEN '小雪人' WHEN 8 THEN '喜鹊'
     ELSE '星光' END) ||
  CASE WHEN abs(random()) % 4 = 0 THEN CAST(abs(random()) % 90 + 10 AS TEXT) ELSE '' END
WHERE nickname IS NULL OR nickname = '' OR nickname = 'AI宠物梦之家';

UPDATE board_messages
SET nickname =
  (CASE abs(random()) % 10
     WHEN 0 THEN '守岁的' WHEN 1 THEN '追光的' WHEN 2 THEN '提灯的'
     WHEN 3 THEN '等零点的' WHEN 4 THEN '赶着春风的' WHEN 5 THEN '贴窗花的'
     WHEN 6 THEN '放烟花的' WHEN 7 THEN '收集好运的' WHEN 8 THEN '捂着耳朵的'
     ELSE '奔向新岁的' END) ||
  (CASE abs(random()) % 10
     WHEN 0 THEN '小锦鲤' WHEN 1 THEN '小灯笼' WHEN 2 THEN '糖葫芦'
     WHEN 3 THEN '小福袋' WHEN 4 THEN '风铃' WHEN 5 THEN '金桔'
     WHEN 6 THEN '纸鸢' WHEN 7 THEN '小雪人' WHEN 8 THEN '喜鹊'
     ELSE '星光' END) ||
  CASE WHEN abs(random()) % 4 = 0 THEN CAST(abs(random()) % 90 + 10 AS TEXT) ELSE '' END
WHERE nickname IS NULL OR nickname = '' OR nickname = 'AI宠物梦之家';

UPDATE chat_messages
SET nickname =
  (CASE abs(random()) % 10
     WHEN 0 THEN '守岁的' WHEN 1 THEN '追光的' WHEN 2 THEN '提灯的'
     WHEN 3 THEN '等零点的' WHEN 4 THEN '赶着春风的' WHEN 5 THEN '贴窗花的'
     WHEN 6 THEN '放烟花的' WHEN 7 THEN '收集好运的' WHEN 8 THEN '捂着耳朵的'
     ELSE '奔向新岁的' END) ||
  (CASE abs(random()) % 10
     WHEN 0 THEN '小锦鲤' WHEN 1 THEN '小灯笼' WHEN 2 THEN '糖葫芦'
     WHEN 3 THEN '小福袋' WHEN 4 THEN '风铃' WHEN 5 THEN '金桔'
     WHEN 6 THEN '纸鸢' WHEN 7 THEN '小雪人' WHEN 8 THEN '喜鹊'
     ELSE '星光' END) ||
  CASE WHEN abs(random()) % 4 = 0 THEN CAST(abs(random()) % 90 + 10 AS TEXT) ELSE '' END
WHERE nickname IS NULL OR nickname = '' OR nickname = 'AI宠物梦之家';
