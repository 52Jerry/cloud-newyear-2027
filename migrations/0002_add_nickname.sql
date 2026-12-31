-- 添加昵称字段到祝福表
-- 默认值保持为空：署名一律由客户端「先生成随机昵称 / 用户自改」产生，
-- 服务端接口另有随机昵称兜底，不再写入任何固定站点名。
ALTER TABLE blessings ADD COLUMN nickname TEXT DEFAULT '';
