# 🎊 2026 新年倒计时

<div align="center">

一个精美的跨年倒计时应用，支持实时弹幕祝福互动

[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)
[![Nuxt 3](https://img.shields.io/badge/Nuxt-3.13-00DC82?logo=nuxt.js)](https://nuxt.com/)
[![Vue 3](https://img.shields.io/badge/Vue-3.5-4FC08D?logo=vue.js)](https://vuejs.org/)

[在线预览](https://daojishi.capdien.site/) | [功能演示](#-效果展示) | [快速开始](#-快速开始)| [使用说明](#-使用说明)

</div>

---

## ✨ 功能特性

- ⏰ **实时倒计时** - 精确显示距离 2026 年的天、时、分、秒
- 🎊 **弹幕祝福系统** - 支持自定义昵称和祝福内容，实时滚动显示
- 📜 **历史祝福记录** - 分页加载，自动轮询更新
- 🎆 **新年烟花特效** - 新年到来时自动触发精美烟花动画
- 🌙 **沉浸式模式** - 按 `M` 键进入全屏沉浸体验
- 🧪 **测试模式** - 按 `T` 键快速测试新年动画效果
- 📱 **完美适配** - 响应式设计，支持移动端和桌面端
- ✨ **精美 UI** - 渐变背景 + 毛玻璃效果，视觉体验出色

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
# 克隆项目
git clone <your-repo-url>
cd daojishi

# 安装依赖
npm install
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
# 构建项目
npm run build

# 预览生产版本
npm run preview
```

---

## 🌐 部署到 Cloudflare Pages

### 1. 创建 Cloudflare D1 数据库

```bash
# 登录 Cloudflare
npx wrangler login

# 创建 D1 数据库
npx wrangler d1 create daojishi_db
```

### 2. 配置 wrangler.toml

将创建的数据库 ID 填入 `wrangler.toml`：

```toml
[[d1_databases]]
binding = "DB"
database_name = "daojishi_db"
database_id = "your-database-id"
```

### 3. 运行数据库迁移

```bash
# 执行迁移脚本
npx wrangler d1 execute daojishi_db --file=./migrations/0001_create_blessings.sql
npx wrangler d1 execute daojishi_db --file=./migrations/0002_add_nickname.sql
```

### 4. 部署到 Cloudflare Pages

```bash
# 部署项目
npm run deploy
```

---

## 📖 使用说明

### 基本操作

1. **查看倒计时** - 打开页面即可看到实时倒计时
2. **发送祝福** - 点击右下角按钮，输入昵称和祝福内容
3. **查看历史** - 点击左下角按钮，查看所有历史祝福
4. **沉浸模式** - 点击右上角按钮或按 `M` 键进入沉浸式体验

### 快捷键

- `M` - 切换沉浸式模式
- `T` - 开启测试模式（10 秒倒计时）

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

<div align="center">

**🎉 祝你 2026 年快乐！🎉**

Made with ❤️ by [Your Name]

</div>
