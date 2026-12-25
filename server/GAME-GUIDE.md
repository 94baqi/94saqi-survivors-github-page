# 圖書館員問答服務

玩家在南門按「問圖書館員」發問，AI 依遊戲 Wiki 與目前角色進度回答，每段附上可以直接翻到 Wiki 條目的按鈕。

| 部分 | 位置 |
| --- | --- |
| 遊戲內視窗 | MOD：`ro-survivors-frontend-2026-12-02/extensions/guide/` |
| 問答服務 | `server/guide-server.mjs`、`guide-rag.mjs`（檢索與拒答）、`guide-model.mjs`（呼叫模型與審核） |
| 知識庫 | `server/guide-corpus.json`，由 `scripts/build-guide-corpus.mjs` 從 Wiki 產生 |

## Wiki 改版後更新知識庫

```sh
npm run guide:corpus -- --check
```

這個指令比對目前的 Wiki 與已提交的知識庫，內容不同時會失敗。更新方式：

1. 執行 `npm run guide:corpus`，提交 `server/guide-corpus.json`。
2. 依下方步驟部署新的問答服務。只更新遊戲網站不會改變 AI 的知識。

知識庫保留每個條目的章節、代號與名稱，回答才能連回原處。條目改名或移除而服務尚未更新時，按鈕會停在該章節開頭。英文名稱只用來搜尋。Wiki 的試算器帶有範例數字，不列入知識庫。

## 本機試跑

不需要模型金鑰，此模式直接列出找到的條目：

```sh
GUIDE_REQUIRE_MODEL=0 npm run guide:server
```

另開一個終端機：

```sh
python3 serve_local.py --guide-server http://127.0.0.1:8789/
```

要使用真正的模型，設定 `GUIDE_MODEL_ENDPOINT`、`GUIDE_MODEL` 與 `GUIDE_MODEL_API_KEY_FILE`，並拿掉 `GUIDE_REQUIRE_MODEL=0`。

`npm run test:guide` 執行檢索、API、模型流程與瀏覽器測試。模型回覆由測試提供，因此不能證明正式模型的回答品質。

## 回答流程

1. 拒絕程式碼、作弊、無關主題與提示詞注入。
2. 從知識庫找出最多 8 個條目。問到自己的角色時，加上進度摘要。
3. 模型依這些條目寫成最多 4 個區塊（小標、說明、重點列表），每個區塊都要引用條目原文。引用以編號指定，伺服器核對編號後才接受。
4. 第二次模型請求檢查每項事實。未通過時修正一次，仍未通過就回覆資料不足，並列出可能相關的條目。

一題通常呼叫模型 2 次，最多 4 次，共用 18 秒。`GUIDE_DAILY_MODEL_LIMIT` 限制每日題數（預設 200，依 UTC 換日，重啟後重新計算），不能取代供應商帳號的預算上限。每個 IP 每分鐘最多 30 題，同時最多處理 4 題。

瀏覽器只送出問題與 [progress.js](../ro-survivors-frontend-2026-12-02/extensions/guide/progress.js) 列出的進度欄位，不含角色名稱、ID、聊天與帳號。服務不儲存問題與存檔，反向代理也不要記錄請求內容。

## 部署

正式網址為 `https://supabase.xaidating.com/game-guide/`，由聊天主機的 Caddy 轉送到只在內部網路的容器。遊戲端的網址寫在 `extensions/guide/guide-config.json`，把 `enabled` 改為 `false` 可暫停問答。

主機上的設定在 `/opt/ro-game-guide/guide.env`，欄位見 [.env.example](.env.example)。模型金鑰放在 `/opt/ro-game-guide/secrets/model-api-key`，擁有者 UID 1000、權限 0400。每版的來源放在 `/opt/ro-game-guide/releases/<版本>/`。

1. 將要部署的提交放到新的版本目錄，並把 `guide.env` 的 `GUIDE_VERSION` 改成該版本。
2. 先以同一個映像檔啟動獨立的候選容器，用 `npm run test:guide:live -- <候選網址>` 問 20 題真實問題，並讀過每一則回答。
3. 切換正式容器：

   ```sh
   docker compose -p ro-game-guide --env-file /opt/ro-game-guide/guide.env -f server/guide.proxy.compose.yml up -d --build --wait
   ```

4. 確認 `/game-guide/health` 的 `release`、`version`（知識庫指紋）與 `passages` 是新版，再從遊戲網址發問一次。

先更新服務，再發布遊戲網站。需要回復時，用上一版的目錄與 `GUIDE_VERSION` 重新執行同一指令。

首次架設時，先建立 `GUIDE_PROXY_NETWORK` 指定的 Docker 網路並讓 Caddy 加入，再依 [Caddyfile.guide.example](Caddyfile.guide.example) 加入路徑並 reload。容器信任 Caddy 覆寫的 `X-Ro-Client-IP`，因此不可另外對外開放連接埠。
