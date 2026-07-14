# 房地产拍摄任务生成器

手机优先的房地产摄影任务文字生成工具，支持中英文、PWA 安装、自动保存、常用模板和一键复制。数据只存储在当前浏览器的 `localStorage`。

## 本地运行

需要 Node.js 18.18 或更高版本（推荐 Node.js 20 LTS）。

```bash
npm install
npm run dev
```

打开 `http://localhost:3000`。生产构建使用 `npm run build`，运行使用 `npm start`。

## 安装到手机

- iPhone / iPad：用 Safari 打开已部署的 HTTPS 网站，点击“分享”→“添加到主屏幕”。
- Android：用 Chrome 打开已部署的 HTTPS 网站，在菜单中点击“安装应用”。

离线缓存仅在生产环境启用，避免开发时旧缓存干扰。清除浏览器网站数据会删除草稿和自定义模板。项目无后端、数据库、登录或付费 API，后续可使用 Capacitor 封装为 iOS / Android App。
