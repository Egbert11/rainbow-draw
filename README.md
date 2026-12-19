# 彩色画板 · 宝宝魔法涂鸦 (Rainbow Draw)

专为 3 岁男宝宝打造的绘本风彩色画板与填色涂鸦小游戏，支持手机、平板（含 Apple Pencil）和电脑触控流畅绘画。

## 游戏特色

- **4 种魔法画笔**：
  - **蜡笔/画笔**：10 种高饱和童趣色彩（红、橙、黄、绿、青、蓝、紫、粉、棕、黑）。
  - **彩虹魔法笔**：每一笔沿轨迹平滑变幻彩虹色。
  - **星星贴纸印章**：8 种可爱印章（小恐龙、火箭、星星、小汽车、太阳、彩虹、音符、爱心），点一下或拖动盖章。
  - **橡皮擦**：圆润好用的大橡皮擦，随时擦除修改。
- **3 档粗细切换**：小、中、大恐龙粗，大圆角触控按钮，零误触。
- **6 张趣味填色底稿 + 自由画画**：霸王龙、工程挖掘机、太空火箭、地铁列车、海底小鱼与章鱼、太阳与城堡；底稿线框悬浮于画布上方，宝宝怎么涂都不会把黑线涂掉。
- **贴心防误删与保存**：支持最多 20 步「撤销」与「重做」，「清空」采用二次弹窗确认；「保存画作」自动合成暖白画纸、涂鸦笔画、填色底稿与可爱相框导出 PNG，并触发礼花与欢呼音效。
- **温柔反馈音效**：内置 Web Audio API 柔和音效与可选中文颜色名称语音播报。
- **背景音乐**：低音量木琴配乐支持离线循环，默认关闭。点击顶部「音乐关」开启，切出页面时暂停，回来时接着播放。

## 本地开发与校验

```bash
npm install
npm run dev -- --host
```

质量门禁：

```bash
npm test
npm run lint
npm run build
```

## 独立域名部署（`draw.kvlab.cn` / 1Panel + GitHub Actions）

本项目默认按独立域名根路径 `/` 构建（`vite.config.ts` 中 `base` 默认为 `'/'`，同时支持 `VITE_BASE_PATH` 环境变量覆盖）。推荐在 1Panel 中为 `draw.kvlab.cn` 新建静态站点并开启 HTTPS。

### GitHub Actions 自动部署

推送至 `main` 分支后，`.github/workflows/deploy.yml` 会自动执行 `npm test`、`npm run lint`、`npm run build`，并通过 SSH 将 `dist/` 部署至服务器。

请在 GitHub 仓库 `Settings -> Secrets and variables -> Actions` 中配置：

- **Secrets**（必填）：
  - `SERVER_HOST`：服务器域名或公网 IP
  - `SERVER_USER`：SSH 登录用户名
  - `SERVER_SSH_KEY`：无密码部署私钥内容（工作流会自动清理 CRLF 与 UTF-8 BOM）
  - `SERVER_DEPLOY_PATH`：1Panel 静态站点根目录，例如 `/opt/1panel/www/sites/draw.kvlab.cn/index`
  - `SERVER_PORT`（可选）：SSH 端口，默认 `22`
- **Variables**（可选）：
  - `VITE_BASE_PATH`：默认 `'/'`；仅在需要改用非根路径时覆盖。

### 1Panel Nginx 配置建议

- 站点根目录指向 `SERVER_DEPLOY_PATH`（`/opt/1panel/www/sites/draw.kvlab.cn/index`）。
- 单页应用兜底可配置 `try_files $uri $uri/ /index.html;`。
- 建议为 PWA Service Worker 添加不缓存响应头：

```nginx
location = /sw.js {
    add_header Cache-Control "no-cache, no-store, must-revalidate";
}
```
