# Notion 动态图标服务

用 URL 参数动态生成 SVG 图标，粘贴到 Notion 的 Icon / Cover 中，内容随时间自动更新。基于 Cloudflare Workers 免费部署，无需服务器、无需备案。

- 服务地址：`https://notion-icon.joojen.com`
- 配置站：根目录 `/`
- 图标接口：`GET /api/icon?type=...`

## 功能

| 类型 | `type` 取值 | 示例 |
| --- | --- | --- |
| 月日 + 星期 | `date` | `?type=date&color=blue` |
| 年月日 | `datetime` | `?type=datetime` |
| 年月 / 年份 / 周数 | `month` / `year` / `week` | `?type=week` |
| 倒数日 | `pass` | `?type=pass&date=2026-01-01` |
| 百分比 | `percent` | `?type=percent&content=68` |
| 自定义文字 | `text` | `?type=text&content=%E5%A5%BD` |

参数：`type`、`date`、`content`、`color`、`locale(cn/en)`、`size(128/256/cover)`、`bg(transparent/white/#RRGGBB)`。

兼容两家参考服务的原始取值：`day`/`month`/`year`/`text`/`pass` 与 wolai 的 `type=1/3/4/5/6/7/8/9/10`。

## 本地开发

```bash
pnpm install
pnpm dev:worker   # 终端 1：Worker，http://localhost:8787
pnpm dev          # 终端 2：配置站，http://localhost:5173（已代理 /api 到 Worker）
```

## 部署

```bash
pnpm deploy   # 构建配置站 + wrangler deploy
```

首次部署前：

1. 修改 `wrangler.toml` 中的 `name`（如已占用）。
2. `npx wrangler login` 登录 Cloudflare。
3. 在 Cloudflare 控制台为 Worker 绑定自定义域名 `notion-icon.joojen.com`（Workers & Pages → 对应 Worker → Settings → Domains & Routes），DNS 会自动创建 CNAME。
4. 推送到 GitHub 后，GitHub Actions 会自动构建并部署（需配置 `CLOUDFLARE_API_TOKEN` 与 `CLOUDFLARE_ACCOUNT_ID` 两个 Secrets）。

## 项目结构

```
src/          配置站（Vite + React + TypeScript）
worker/       Cloudflare Worker（图标渲染 API）
dist/         构建产物（由 Wrangler 作为静态资源托管）
需求文档.md    需求与技术方案
```

## 详细需求

见 [需求文档.md](./需求文档.md)。
