# 🎊 2027 云端跨年

基于 [bailan-valar/new-year-countdown](https://github.com/bailan-valar/new-year-countdown)（MIT）二改，用于 2026-12-31 云端共聚跨年。

<div align="center">

一个精美的跨年倒计时应用，支持实时弹幕祝福互动

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Nuxt 3](https://img.shields.io/badge/Nuxt-3.13-00DC82?logo=nuxt.js)](https://nuxt.com/)
[![Vue 3](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vue.js)](https://vuejs.org/)

[部署指南](#-部署到-cloudflare-pages手动部署指南) | [功能演示](#-效果展示) | [快速开始](#-快速开始)| [使用说明](#-使用说明)

</div>

---

## ✨ 功能特性

- ⏰ **实时倒计时** - 精确显示距离北京时间 2027-01-01 00:00 的天、时、分、秒
- 🎊 **弹幕祝福系统** - 支持自定义昵称和祝福内容；节奏舒缓（3.4 秒一条、14~18 秒滚完、同屏上限 5 条、上下双轨道避开倒计时），祝福看得清也不挡数字
- 🎭 **随机昵称（全站统一）** - 打开页面就先生成一个有新年味的名字（如「守岁的小锦鲤」「等零点的糖葫芦42」）并直接填进昵称输入框，用户可在此基础上自己改；点 🎲 换一个随机名，点「随机 / 自定义」小标签可在两种模式间切换。词库 20×20 组合并偶带两位数字，随机名、模式、自定义名都缓存本地；**祝福 / 留言板 / 聊天区 / 专属祝福链接共用同一个署名**，`utils/nickname.ts` 负责生成与缓存，服务端 `server/utils/nickname.ts` 另有同名兜底，不再使用任何固定站点名作为默认署名
- 📜 **历史祝福记录** - 分页加载，自动轮询更新；与留言板、聊天区并排成三个共聚入口，面板内可一键 Tab 互切
- 📮 **留言板** - 独立 D1 表 `board_messages`，昵称 + 最长 200 字长留言，分页「加载更多」，3 秒轮询增量更新；服务端校验空内容与长度
- 💬 **聊天区** - 独立 D1 表 `chat_messages`，最长 140 字短消息，气泡式展示（自己的消息靠右高亮），首次取最近 40 条、之后按 id 增量轮询实现 3 秒准实时，贴底时自动滚动；不依赖 WebSocket / Durable Objects
- 🔗 **分享与共聚** - OG/Twitter 分享卡片与红金灯笼 favicon、顶部实时在线人数、生成 `?wish=&from=` 专属祝福链接（打开即展示祝福卡）
- 🎆 **3D 透视粒子烟花** - 常驻氛围发射 + 点击互动分波连放（一阵一阵）+ 零点齐射，14 种花型（球形/立体圆环/菊花/心形/柳树/双层/三体星环/螺旋星系/五角星/六瓣花/六角雪花/土星环/蝴蝶/十字裂变），带 z 轴景深（近大远小、近亮远暗）、升空尾迹、重力与发光拖影；另有冲击波光环、二次裂变、火箭洒落火星、爆炸双层闪光核心、深空星点与偶发流星
- 🎵 **10 首跨年配乐** - 随站点部署的 MP3 曲库包含原创配乐和公版器乐，支持点选播放、渐入渐出和循环。加载失败时回退到 Web Audio 合成小曲（`?bgm=synth` 可直接使用合成音源）
- 🎋 **零点新年签** - 跨年后抽一支新年签，可复制签文分享；配合零点齐射烟花
- 🧧 **吉祥红包** - 点顶部常驻「🧧 拆红包」打开封套，抽出 12 组新年吉祥话之一 + 一个大吉大利的彩头金额（**20 档**，¥6,666.66 ~ ¥88,888,888.88；3% 年度至尊、15% 大彩头、其余常规吉利档），金额从 0 滚动涨到目标值；配金光金币飘落与分波烟花；可「再拆一个」「发上墙」「分享吉祥」，按 `R` 键也能打开。金额仅为新年彩头意象，非真实钱款，本站无支付功能
- 🌧️ **红包雨** - 打开页面约 35 秒后自动飘落一阵小红包，之后每 35~90 秒随机来一阵；也可点「🌧️ 红包雨」或按 `Y` 键随时来一阵。点中飘落的红包即拆出彩头金额与吉祥话，零点还会来一波 20 个的大红包雨
- 🌙 **沉浸式模式** - 按 `M` 键进入全屏沉浸体验；进入时自动收起全部面板与红包、清空正在飘的红包雨并暂停自动来雨，退出后恢复；沉浸态下除 `M` 外快捷键不响应
- 🎛 **可收缩设置面板** - 顶部常驻「⚙️ 设置 / 🎆 放烟花 / 🧧 拆红包」三个按钮；点「⚙️ 设置」或按 `S` 展开，追加「🎶 播放音乐 / 🎵 曲库 / 🎬 沉浸模式 / 🌧️ 红包雨」四项，点「✕ 收起设置」收回；收起时自动关闭曲库面板，窄屏自动换行，曲库面板锚定在曲库按钮正下方；进入沉浸模式会自动收起并只留右上角退出按钮；浮窗文字取消发光与背景模糊，改用实色底 + 锐利描边
- 🧪 **测试模式** - 按 `T` 键快速测试新年动画效果
- 📱 **完美适配** - 响应式设计，支持移动端和桌面端
- ✨ **鎏金中国红主题** - 深酒红渐变 + 鎏金光晕、垂挂宫灯、「2027」水印、金色毛玻璃与缓慢飘落的金粉，年味十足

---

## 📸 效果展示

### 倒计时主界面
![倒计时主界面](docs/images/screenshot-countdown.png)

> 💡 **提示**: 如果图片未显示，请先运行项目并按照 [docs/images/README.md](docs/images/README.md) 的说明添加截图

### 弹幕祝福效果
![弹幕祝福效果](docs/images/screenshot-danmu.png)

### 发送祝福界面
![发送祝福界面](docs/images/screenshot-send.png)

### 历史祝福列表
![历史祝福列表](docs/images/screenshot-history.png)

### 演示视频
> 📹 演示视频：[点击观看](docs/images/play.mp4)

---

## 🎯 项目亮点

- 🎯 **实时弹幕系统** - 支持多用户互动，祝福实时滚动显示
- 🔄 **自动轮询更新** - 无需刷新页面，新祝福自动出现
- 💾 **Cloudflare D1 数据库** - 全球低延迟，数据持久化存储
- 🎨 **精美 UI 设计** - 支持沉浸式体验，视觉效果出色
- ⚡ **基于 Nuxt 3** - 性能优异，开发体验极佳
- 🌐 **全栈应用** - 前后端一体，部署简单
- 🎇 **可交互烟花引擎** - 点击页面任意空白处即绽放，发送祝福也会放一发；最后 10 秒自动加密，零点齐射 15 秒

---

## 🛠️ 技术栈

- **前端框架**: [Nuxt 3](https://nuxt.com/) + [Vue 3](https://vuejs.org/) + TypeScript
- **部署平台**: [Cloudflare Pages](https://pages.cloudflare.com/)
- **数据库**: [Cloudflare D1](https://developers.cloudflare.com/d1/) (SQLite)
- **开发工具**: [Wrangler](https://developers.cloudflare.com/workers/wrangler/), Miniflare

---

## 🚀 快速开始

### 环境要求

- Node.js >= 18.0.0
- npm 或 pnpm

### 安装依赖

```bash
# 进入项目目录
cd cloud-newyear-2027

# 安装依赖
npm install
# 若本机 npm 全局缓存目录报 EPERM，改用项目内缓存：
# npm install --cache ./.npm-cache
```

### 本地开发

```bash
# 启动开发服务器（访问 http://localhost:3000）
npm run dev

# 或使用 Cloudflare 本地环境
npm run dev:serve
```

### 数据库初始化

本地开发时，数据库会自动初始化。如需手动初始化：

```bash
# 运行数据库迁移脚本
node scripts/init-db.js
```

### 构建生产版本

```bash
# 构建项目（本机若拦截 .nuxt 清理，先移走 .nuxt 目录）
npm run build

# 用 Workers 运行时预览 dist/，行为与线上一致
npm run dev:serve
```

### GitHub Actions 自动部署

推送到 `master` 后，GitHub Actions 会安装锁定的依赖、构建 `dist/`，并发布到 `ai-pet-dream-home` 的生产环境。正式地址为 [rawu.xyz](https://rawu.xyz)。也可以在仓库的 Actions 页面手动运行 **Deploy to Cloudflare Pages**。

首次配置时，在 GitHub 仓库的 **Settings → Secrets and variables → Actions** 添加 `CLOUDFLARE_API_TOKEN`。令牌需拥有目标 Cloudflare 账号的 **Cloudflare Pages: Edit** 权限。自动部署使用现有的 D1 绑定。

---

## 🌐 部署到 Cloudflare Pages（手动部署指南）

> 本项目使用 Nitro `cloudflare-pages` preset，产物 `dist/` 中的 `_worker.js` 运行在 Cloudflare Workers 运行时上，配合 D1 存储弹幕祝福。
> 项目名：`ai-pet-dream-home`　自定义域：`rawu.xyz`（由你在 CF 控制台绑定）

### 前置条件

- Node.js >= 18，依赖已安装（`npm install`）
- Cloudflare 账号，且 `rawu.xyz` 已接入该账号（NS 已指向 CF）
- 本地已登录 Wrangler，或持有 API Token

### 0. 认证（二选一）

```bash
# 方式 A：浏览器授权（在本机终端跑，避免代理拦截 localhost 回调）
npx wrangler login

# 方式 B：API Token（需 Pages:Edit + D1:Edit 权限）
export CLOUDFLARE_API_TOKEN="你的token"        # Git Bash / macOS / Linux
# $env:CLOUDFLARE_API_TOKEN="你的token"        # PowerShell
```

用 `npx wrangler whoami` 确认认证成功。

### 1. 创建 D1 数据库

```bash
npx wrangler d1 create ai-pet-dream-home-db
```

复制输出中的 `database_id`，替换 `wrangler.toml` 里的占位符：

```toml
[[d1_databases]]
binding = "daojishi_db"
database_name = "ai-pet-dream-home-db"
database_id = "REPLACE_WITH_YOUR_D1_DATABASE_ID"   # ← 改成实际 ID
```

> ⚠️ `binding` 必须保持 `daojishi_db`。服务端通过 `event.context.cloudflare.env.daojishi_db` 取库，改名会让所有祝福接口报错。

### 2. 远程建表

三个迁移都要执行，且**必须带 `--remote`**（否则只作用于本地模拟库）：

```bash
npx wrangler d1 execute ai-pet-dream-home-db --remote --file=./migrations/0001_create_blessings.sql
npx wrangler d1 execute ai-pet-dream-home-db --remote --file=./migrations/0002_add_nickname.sql
npx wrangler d1 execute ai-pet-dream-home-db --remote --file=./migrations/0003_create_board_and_chat.sql
```

> 第 3 个迁移创建留言板 `board_messages` 与聊天区 `chat_messages` 两张表。即使忘记执行，`server/middleware/db-init.ts` 也会在首次请求时自动补建（含 `presence` 表及其 `idx_presence_last_seen` 索引），但建议按上面的顺序执行以保证线上库结构清晰。
>
> 另有两个**可选**脚本：`0004_normalize_legacy_nicknames.sql` 批量把历史旧署名换成随机名；`0005_presence_index.sql` 立刻补在线人数索引并清理一天前的旧访客行（心跳本身也会每 5 分钟自动清一次）。需要时按需执行，不必重复跑。

### 3. 部署

手动部署时，先用 `npm run build` 生成最新的 `dist/`，再按以下命令发布：

```bash
npx wrangler pages deploy dist --project-name ai-pet-dream-home --branch main
```

首次执行会自动创建 Pages 项目，并输出 `https://ai-pet-dream-home.pages.dev`。

### 4. 控制台两步（必做）

1. **绑定 D1**：Workers & Pages → `ai-pet-dream-home` → Settings → Functions → D1 database bindings → Add binding
   - Variable name：`daojishi_db`
   - D1 database：`ai-pet-dream-home-db`
   - `wrangler.toml` 的 `[[d1_databases]]` 不保证被 Pages 部署自动应用，缺这步弹幕接口会 500
2. **绑定自定义域**：同项目 → Custom domains → Set up a custom domain → 填 `rawu.xyz`，证书由 CF 自动签发
   - ⚠️ 绑定会替换该域名当前指向的内容，确认后再操作

### 5. 验收

- 打开 `https://rawu.xyz`，倒计时显示距 2027-01-01 00:00（北京时间）的剩余时间
- 点「💬 发送祝福」提交一条，确认弹幕立即出现，刷新后「📜 历史祝福」仍能查到
- 按 `T` 键可 10 秒测试零点烟花（演示结束会自动恢复真实倒计时），按 `M` 进入沉浸模式
- 接口自检：`curl https://rawu.xyz/api/blessings/history`
- 留言板与聊天区自检：`curl https://rawu.xyz/api/board`、`curl https://rawu.xyz/api/chat` 应返回 `success: true`；各发一条后刷新仍可查到

### 常见问题

| 现象 | 原因 / 处理 |
|---|---|
| `npm run deploy` 构建失败 | 本机安全策略拦截 Nuxt 清理 `.nuxt/dist`。不要跑该脚本；确需重新构建时先移走 `.nuxt` 目录，再 `npm run build`，然后按第 3 步上传 `dist/` |
| `npm install` 报 EPERM | 本机 npm 全局缓存目录权限问题，用 `npm install --cache ./.npm-cache` 绕过 |
| 发送祝福 500 | D1 绑定缺失或 binding 名不是 `daojishi_db`；或远程迁移未带 `--remote` |
| 留言板 / 聊天区报「no such table」 | 未执行 `0003_create_board_and_chat.sql` 且自动建表未触发；执行第 2 步的第三条 `--remote` 迁移后重试 |
| `wrangler login` 超时 | 浏览器跳到 `localhost:8976/oauth/callback` 后被本机代理拦截，wrangler 收不到 code。改用方式 B 的 API Token |
| 历史祝福时间差 8 小时 | 已修复（按 UTC 解析 D1 的 `CURRENT_TIMESTAMP`）；若自行改动 `formatTime` 需注意 |
| 弹幕/历史里还出现「AI宠物梦之家」 | 那是旧版本写进 D1 的历史记录，不是新的默认署名（新版一律随机昵称）。想让旧数据也随机化，执行可选脚本 `npx wrangler d1 execute ai-pet-dream-home-db --remote --file=./migrations/0004_normalize_legacy_nicknames.sql`；**会改写历史署名，按需执行** |
| 发送时提示「手速太快啦」 | 写接口已加轻量节流：祝福 3 秒 / 留言 5 秒 / 聊天 1 秒同一访客只放行一条，等提示里的秒数再发即可。若线上被脚本集中刷，建议再在 Cloudflare 控制台对 `/api/*` 加一条 Rate Limiting 规则（isolate 内节流不是全局硬限流） |

### 本地模拟线上环境

```bash
npm run dev:serve
# 等价于 wrangler pages dev dist --d1=daojishi_db --live-reload --persist
```

该命令用 Workers 运行时跑 `dist/`，行为与线上一致，适合部署前验证。

---

## 📖 使用说明

### 基本操作

> 顶部常驻「⚙️ 设置」「🎆 放烟花」「🧧 拆红包」；点「⚙️ 设置」或按 `S` 展开设置面板，里面是「🎶 播放音乐 / 🎵 曲库 / 🎬 沉浸模式 / 🌧️ 红包雨」，点「✕ 收起设置」收回。快捷键 `F` / `R` / `Y` 无需展开也能用。

1. **查看倒计时** - 打开页面即可看到实时倒计时
2. **发送祝福** - 点击右下角按钮，昵称输入框里已经自动生成好一个随机昵称，可直接使用、点 🎲 换一个、或直接改成自己想要的（改动后自动变为「自定义」模式，点标签可切回「随机」）；再填祝福内容发送，成功会放一发烟花。表单三行紧凑排布，发送与「🧧 专属链接」同一行
3. **共聚面板** - 左下角并排三个入口「📜 历史祝福 / 📮 留言板 / 💬 聊天区」，同一时间只开一个；面板顶部有 Tab 可直接互切，右上角「✕」关闭。历史祝福不再依赖弹幕开关
4. **放烟花** - 点击页面任意空白处、点顶部「🎆 放烟花」或按 `F` 键，都会**一阵一阵连放**：首发即时绽放，随后三波递进错峰升空（每波共用同一花型，由规整到华丽），约 2 秒一轮；连续点击可叠加多轮
5. **沉浸模式** - 点设置面板里的「🎬 沉浸模式」或按 `M` 键进入；进入后面板自动收起、退出按钮回到右上角；沉浸态**只保留一个「✕ 退出沉浸」按钮**，弹幕、表单、历史面板、曲库与其它按钮全部隐藏，正在飘的红包雨会清空并暂停自动来雨（退出后恢复）；沉浸态下只有 `M` 快捷键可用，`F` / `R` / `Y` / `T` 不响应，点击空白处仍可放烟花
6. **一起倒数** - 底部中间胶囊显示当前在线人数（随机客户端 id 每 30 秒心跳，不采集个人信息）
7. **分享祝福** - 在祝福表单点「🧧 专属链接」，把昵称与祝福编码成 `?wish=&from=` 链接并复制到剪贴板；朋友打开即看到一张专属祝福卡，点「一起倒数」进入主页
8. **音乐与新年签** - 设置面板里「🎶 播放音乐」「🎵 曲库」两项。点「🎵 曲库」在该按钮正下方展开列表，选曲后自动播放并收起列表。零点后可以点击「🎋 抽一支新年签」并复制签文。
9. **吉祥红包** - 点顶部「🧧 拆红包」或按 `R` 键，点一下封套即拆出一个滚动上涨的大额彩头金额与一句吉祥话、祝词；「再拆一个」换一组、「发上墙」把吉祥话送入弹幕墙、「分享吉祥」复制含金额的文案给朋友。进入沉浸模式时红包会自动关闭。金额是图个好彩头的意象数字，不代表任何真实钱款
10. **红包雨** - 页面会自己一阵一阵飘下小红包（约 35 秒后首阵，之后 35~90 秒一阵），点中哪个红包就直接拆出彩头；也可点「🌧️ 红包雨」或按 `Y` 键立刻来一阵。零点会额外来一波 20 个的大红包雨；系统开启「减少动态效果」时数量与动画会降级
11. **留言板** - 点「📮 留言板」或按 `B` 键打开，顶部的「署名」输入框与祝福表单共用同一个昵称（可直接改、点 🎲 换随机名），再写最长 200 字的留言，`Ctrl + Enter` 或点「发布留言」提交；列表最新在前，可「加载更多留言」，每 3 秒自动拉取别人的新留言
12. **聊天区** - 点「💬 聊天区」或按 `C` 键打开，「署名」同样全站共用，输入最长 140 字的消息，回车或点「发送」；自己发的气泡靠右高亮，每 3 秒自动刷新新消息，停留在底部时自动滚到最新

### 快捷键

- `F` - 一阵一阵连放烟花
- `S` - 展开 / 收起设置面板
- `M` - 切换沉浸式模式
- `R` - 打开吉祥红包
- `Y` - 来一阵红包雨
- `T` - 开启测试模式（10 秒倒计时，结束后触发零点齐射；因真实零点未到，约 1 秒后自动恢复倒计时）
- `B` - 打开 / 关闭留言板
- `C` - 打开 / 关闭聊天区

> 输入框聚焦时快捷键自动禁用，沉浸模式下仅 `M` 可用；系统开启「减少动态效果」时会关闭常驻自动发射并降低粒子量。

---

## 📬 联系我

<!-- - 🌐 个人网站/博客: [程序猿的摆烂日记](https://xhslink.com/m/4hZV9h38bN1) -->
- 💬 小红书: [程序猿的摆烂日记](https://xhslink.com/m/4hZV9h38bN1)
- 💬 QQ: [1715634181]
<!-- - 📧 邮箱: [可选 - 填写你的邮箱] -->

欢迎提出建议和反馈！如果这个项目对你有帮助，欢迎 Star ⭐

---

## 🤝 贡献

欢迎提交 Issue 和 Pull Request！

### 贡献步骤

1. Fork 本仓库
2. 创建你的特性分支 (`git checkout -b feature/AmazingFeature`)
3. 提交你的更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开一个 Pull Request

---

## 📄 License

本项目采用 [MIT](LICENSE) 许可证。

---

## 🎵 背景音乐

《灯火迎春》《团圆灯下》《零点烟花》《霓虹跨年》和《零点以后》由 OpenAI Sound 为本站生成。其他曲目采用公版录音或依据公版乐谱制作。MP3 文件存放在 `public/audio/`，随站点发布。

| 分组 | 曲目 | 文件 |
|---|---|---|
| 国风与团圆 | 灯火迎春 | `lantern-parade.mp3` |
| 国风与团圆 | 团圆灯下 | `reunion-lights.mp3` |
| 国风与团圆 | 第 1 号吉姆诺佩迪 | `gymnopedie-no-1.mp3` |
| 零点倒计时 | 零点烟花 | `midnight-fireworks.mp3` |
| 零点倒计时 | 友谊地久天长（海军军乐团版） | `auld-lang-syne-us-navy-band.mp3` |
| 潮流律动 | 霓虹跨年 | `neon-new-year.mp3` |
| 潮流律动 | 零点以后 | `after-midnight.mp3` |
| 潮流律动 | Tiger Rag（1918 爵士版） | `tiger-rag-1918.mp3` |
| 跨年经典 | 友谊地久天长（1901 器乐版） | `auld-lang-syne-1901.mp3` |
| 跨年经典 | 送别（钢琴版） | `songbie-piano.mp3` |

《友谊地久天长》使用 Walter B. Rogers 与 Sousa's Band 于 1901 年录制的短号与乐队版本，由美国国会图书馆收藏。[录音来源](https://www.loc.gov/item/jukebox-1793/)

《送别》钢琴版依据 John P. Ordway 的《Dreaming of Home and Mother》1868 年 G. D. Russell 版旋律重新制作。[乐谱来源](https://levysheetmusic.mse.jhu.edu/sites/default/files/collection-pdfs/levy-129-038.pdf)

《第 1 号吉姆诺佩迪》的钢琴录音在 Wikimedia Commons 以 CC0 发布。[录音来源](https://commons.wikimedia.org/wiki/File:Gymnopedie_No._1..ogg)

《友谊地久天长》海军军乐团版由 United States Navy Band 演奏，Wikimedia Commons 标注为美国联邦政府公版作品。[录音来源](https://commons.wikimedia.org/wiki/File:Auld_Lang_Syne.mp3)

《Tiger Rag》使用 Original Dixieland Jazz Band 1918 年的公版录音，由美国国会图书馆收藏。[录音来源](https://www.loc.gov/item/jukebox-28588/)

添加曲目时，把 MP3 放进 `public/audio/`，并在 `utils/bgm.ts` 的 `TRACKS` 中添加 `{ title, url, group }`。

---

<div align="center">

**🎉 祝你 2027 年快乐！🎉**

## 本 fork 的改动

- 目标年份改为 2027，并固定为北京时间 `2027-01-01T00:00:00+08:00`，全球访问者同步倒数
- 页面标题、庆祝文案、站点 title/description 全部改为 2027 云端跨年
- 修复 `server/middleware/db-init.ts` 自动建表缺少 `nickname` 列导致发送祝福失败的 bug
- 弹幕显示发送者昵称；`/api/blessings` 与 `/api/blessings/random` 补齐 nickname 字段
- 修正历史祝福相对时间：D1 的 `CURRENT_TIMESTAMP` 为 UTC 无时区后缀，按 UTC 解析避免 8 小时偏差
- `vite.server` 允许反向代理 host，支持发布到公网
- 默认署名不再使用固定站点名：用户填写昵称则优先用用户输入，留空时由 `utils/nickname.ts` 生成随机昵称并缓存在本地；服务端接口也有随机昵称兜底
- `wrangler.toml` 项目名改为 `ai-pet-dream-home`、D1 库名改为 `ai-pet-dream-home-db`，自定义域 `rawu.xyz`
- 用 `utils/fireworks.ts` 的 Canvas 粒子引擎替换原来只在零点出现的纯 CSS 烟花：常驻自动发射、点击空白/按钮/快捷键 `F` 互动、发送祝福反馈、最后 10 秒加密、零点齐射；含 DPR 限制、粒子上限、页面隐藏暂停、移动端与 reduced-motion 降级
- 修复 `setInterval(updateCountdown, 1000)` 未在 `onUnmounted` 清理的定时器泄漏；输入框聚焦时禁用快捷键
- 配色整体重构为「鎏金中国红」：深酒红多层径向渐变 + 顶部呼吸金光 + 巨型「2027」水印 + 两侧摆动宫灯（移动端缩小）、金色渐变标题与「岁岁常欢愉 · 年年皆胜意」吉祥话、金边红玻璃倒计时块与按钮、米白历史面板；烟花色板与弹幕色板同步换为金红暖色系，历史昵称改为深红字 + 色点以适配浅色面板；补 `theme-color` meta
- 沉浸模式改为「只留一个按钮」：右上按钮常驻并在 `🎬 沉浸模式` / `✕ 退出沉浸` 间切换，移除全屏点击遮罩，沉浸态下点空白仍可放烟花
- 烟花引擎升级为 3D 透视粒子：粒子带 `z` 景深按 `FOCAL/(FOCAL+z)` 投影（近大远小 + 深度调光），新增 `orbit`（三条不同倾角立体星环，呼应三体轨道）与 `spiral`（螺旋星系）花型，加 72 个缓慢闪烁的深空星点远景层，粒子数提升到 80~150/发
- 花型扩充至 14 种：新增 `star`（沿 10 条边铺点的五角星）、`flower`（玫瑰线六瓣金花）、`snowflake`（六角主臂 + 分叉，青白冷色作对比）、`saturn`（球体 + 倾斜星环）、`butterfly`（蝴蝶曲线）、`crossette`（主粒子寿命 55% 时四散裂变）；新增 4 类特效——扩散冲击波光环、二次裂变子粒子（`chrysanthemum`/`saturn` 也有低概率触发）、火箭升空洒落火星、爆炸白核 + 主色光晕，并加入偶发斜划流星
- 手动放烟花改为「一阵一阵连放」：引擎新增 `salvo(x?, y?, waves=3)`，以点击点/全屏随机为中心，首发即时 `burst` 保证手感，随后按 `WAVE_GROUPS` 三波递进（规整形 → 造型形 → 华丽形），波间隔 340ms、波内错峰 95~175ms、每波 2~4 发且共用同一花型；点击空白、放烟花按钮与 `F` 键均改调 `salvo`，连续点击可叠加多轮；延迟发射统一由 `timers` 登记并在 `destroy` 取消，`celebrate` 也改用同一调度器
- 按线上截图反馈修弹幕「太快、看不清」：自动播放由 1 秒 2~3 条改为 3.4 秒 1 条，滚动时长 8~11 秒改为 14~18 秒，同屏上限 5 条，垂直分布改为上下两条轨道（6~28% / 72~92%）避开中央标题与倒计时；弹幕字号 1.5→1.15rem、底色加深到 0.82 并提高金边对比
- 体验修复：`showBlessing`/`autoPlayBlessings` 的 setTimeout 统一由 `danmuTimers` 登记并在卸载或关闭弹幕时取消；弹幕关闭后仍可打开表单发祝福的漏洞加 `danmuEnabled` 守卫（关闭时只入库不上墙）；`alert` 换成页面内 toast，补发送中态、防重复提交、长度校验与失败提示
- 分享与共聚：`nuxt.config.ts` 补 `og:*` / `twitter:*` meta 与 favicon link，`public/favicon.svg`（红金灯笼）与 `public/og-image.png`（PIL 生成的 1200×630 红金分享图）；新增 `server/api/presence/index.{get,post}.ts` 与 `db-init.ts` 里的 `presence` 表（随机 client_id + 2 分钟窗口统计在线人数），前端 30 秒心跳并显示顶部胶囊；新增 `shareWish()` 生成 `?wish=&from=` 专属链接与打开时的祝福卡覆盖层
- 新增 `utils/bgm.ts`：Web Audio 五声音阶合成旋律（三角波钟琴包络 + 高八度泛音，32 步约 13.4 秒循环），首次点击才创建 AudioContext；零点后新增 `FORTUNES` 抽签玩法与复制签文；加 18 个 CSS 金粉飘落点、在线人数呼吸点、卡片动效与移动端适配；移除 `useDB` 每次请求打印上下文造成的日志刷屏
- 修复测试模式不恢复的 bug：`updateCountdown()` 原先在 `diff > 0` 时只更新数字、从不把 `isNewYear` 置回 `false`，导致按 `T` 演示一次后页面永久停在「🎉 新年快乐」直到刷新。现在真实零点未到时会自动切回倒计时并 toast 提示
- 背景音乐使用本地 MP3 曲库，支持分组选择、懒加载、渐入渐出、循环和 Web Audio 合成兜底。曲目见上方背景音乐章节。
- 昵称改为「先生成、后自改」：打开页面即生成随机昵称并预填进输入框，支持 🎲 换一个与「随机 / 自定义」模式切换；删掉留言板、聊天区各自独立的昵称输入框，祝福 / 留言 / 聊天 / 专属链接统一取 `activeNickname()`，模式与自定义名缓存在 `localStorage`。祝福表单同时缩窄字号与内边距、把发送与专属链接并为一行，移动端限宽 330px
- 零点高峰前的稳定性优化：① 新增 `server/utils/rate-limit.ts`，按 `client_id`（兜底 `cf-connecting-ip`）对三个写接口做 isolate 内节流（祝福 3s / 留言 5s / 聊天 1s）；② `/api/blessings/random` 改为「最近 200 条子查询内随机」，避免 `ORDER BY RANDOM()` 全表扫描并让新祝福优先上墙；③ `visibilitychange` 监听在后台标签页暂停弹幕、三路面板轮询与 presence 心跳，回前台按当前面板状态恢复；④ `/api/board/latest` 改 `ORDER BY id ASC LIMIT 50`，修掉 3 秒内新增超过 20 条时中间消息永久拉不到的边界，前端反序后插到列表头；⑤ `presence` 补 `idx_presence_last_seen` 索引，心跳每 5 分钟清一天前旧行；⑥ 删除模板遗留的 `/api/example`（会暴露 D1 binding 名）与 `public/unregister-sw.html`；⑦ `public/_headers` 补 `X-Content-Type-Options`、`Referrer-Policy`、`X-Frame-Options`、`Permissions-Policy`，Nitro 自动追加的 `/_nuxt/*` 缓存规则不受影响

Made with ❤️ by [Your Name]

</div>
