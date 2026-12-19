# AGENTS.md

## 项目定位
- **名称**：`rainbow-draw`（彩色画板 · 宝宝魔法涂鸦）
- **目标用户**：3 岁男宝宝（大圆角按钮、零挫败操作、触控防误滑、暖色调绘本画室风格）
- **线上入口**：独立站点 `https://draw.kvlab.cn/`，顶部含返回 `https://game.kvlab.cn/`（乐园首页）链接

## 技术栈
- React 19 + TypeScript + Vite 8 + Tailwind CSS 4 (`@tailwindcss/vite`)
- `vite-plugin-pwa` + `lucide-react` + `canvas-confetti`
- 测试与质量：`vitest` + `@testing-library/react` + `@testing-library/jest-dom` + `jsdom` + `oxlint`

## 目录结构
- `src/draw/`：纯逻辑模块（调色盘/画笔配置、绘画几何与彩虹色计算、20 步撤销重做栈、填色底稿矢量定义、画作导出合成）
- `src/lib/`：Web Audio API 音效、中文读色与离线木琴配乐 (`audio.ts`、`backgroundMusic.ts`)
- `src/components/`：画布面板、工具栏、底稿选择器、清空确认弹窗等 UI 组件
- `src/test/`：Vitest 测试初始化与全局 setup
- `public/`：SVG 图标及 PIL 生成的 PWA PNG 图标（`apple-touch-icon.png`、`pwa-192x192.png`、`pwa-512x512.png`）

## 常用命令
```bash
npm install
npm run dev -- --host
npm test
npm run lint
npm run build
```

## 发布约定
- 功能修改完成并通过测试、静态检查和构建后，默认提交相关改动并推送到 `main`，通过 GitHub Actions 部署。跟进部署结果并核验线上入口。

## 工程约定
- 代码标识符与注释使用英文，UI 文案使用亲切简洁的简体中文。
- 画布使用 Pointer Events 并设置 `touch-action: none`，支持高 DPI (`devicePixelRatio`) 缩放与窗口尺寸变化时保留既有笔画。
- 填色底稿叠加在画布上方并设置 `pointer-events-none`，导出 PNG 时再统一合成暖白画纸、笔画层、底稿线框与相框装饰。
- 禁止在仓库内硬编码密钥或服务器凭证；环境变量示例见 `.env.example`。
