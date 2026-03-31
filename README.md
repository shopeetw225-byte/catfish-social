# 貓魚社群助手 🐱🐟

AI 驅動的社群內容生成平台 — 一鍵生成四格信息圖。

## 產品

輸入文字內容，Gemini AI 自動生成精美四格圖，直接下載發布到小紅書、IG、微博等平台。

## 技術棧

| 層級 | 技術 |
|------|------|
| 前端 | React 19 + Vite 7 + Tailwind CSS v4 |
| 後端 | Cloudflare Workers + Hono |
| 資料庫 | Cloudflare D1 (SQLite) |
| Session | Cloudflare KV |
| 支付 | ECPay (台灣) + 微信支付 + 支付寶 (大陸) |
| AI 生圖 | Google Gemini API |
| AI 輔助 | Cloudflare Workers AI |
| Agent 平台 | Paperclip |

## 目標市場

台灣 + 大陸

## 開發

```bash
# 安裝依賴
pnpm install

# 啟動前端
pnpm dev:web

# 啟動後端
pnpm dev:api

# 部署
pnpm deploy
```

## License

MIT
