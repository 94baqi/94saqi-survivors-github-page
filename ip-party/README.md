# 訪客大廳 IP 連線（普隆德拉噴泉廣場）

用訪客身分按 **Play!** 進入的噴泉廣場，原本在單機版被關閉的連線大廳，現在可以連到「房主自己架的伺服器」：玩家輸入房主位址後，同一個大廳裡的人可以互相看見、走動、聊天、密語、表情。

**不會修改任何南門檔案。**

## 現在能做什麼

| 功能 | 狀態 |
|---|---|
| 標題畫面「加入 IP」輸入房主位址（遮罩、不顯示、不存進存檔） | ✅ |
| 訪客 Play! 進噴泉廣場，自動連到房主大廳 | ✅ 已用兩個瀏覽器實測 |
| 互相看見、走動、聊天、密語、表情、外觀同步 | ✅ |
| 三人組隊戰鬥（各自角色與本機存檔，由其中一位玩家主持） | ✅ 目前從「南門組隊聊天」→「組隊」進行，使用同一個房主位址 |
| 在噴泉廣場上直接組隊、戰鬥後回到噴泉廣場 | ⏳ 尚未完成 |
| 好友、交易、檢視裝備 | ❌ 不提供（需要帳號系統） |

## 安裝（在你的測試分支）

把這個 `ip-party` 資料夾放進 repo 根目錄：

```sh
python3 ip-party/apply.py
```

它會放入 `standalone-ip-party.js`、套用補丁（`index.html`、`standalone-splash.css`、`standalone-party-invite.js`）、修改遊戲主程式 `build/main-*.js` 的兩個片段（讓訪客大廳連到房主、並在連線時允許訪客聊天）、把新檔加入離線快取清單，再執行 `update-precache.py` 與 `check-deployment.py`。可重複執行；任何一步對不上時都會停下來，不會改壞檔案。

## 房主

```sh
sh ip-party/host/start-host.sh        # Windows：ip-party\host\start-host.bat
```

畫面會出現 `https://….trycloudflare.com`，貼給朋友。同一個位址同時提供「噴泉廣場大廳」與「組隊戰鬥」。預設只允許 `https://94baqi.github.io` 的網頁連入，可用環境變數 `ALLOWED_ORIGINS` 修改。需要 Node.js 與 cloudflared。

## 玩家

1. 標題畫面按「加入 IP」分頁，貼上位址，按「連線」，看到「已使用私人戰鬥服務 ●」。
2. 回到第一個分頁按 **Play!**，選或建立角色，進入噴泉廣場。畫面右上角的狀態列會顯示「Asgard · Channel 1 · N players」。
3. 在聊天框輸入文字，同一個大廳的人都會看到。

位址必須是 https 網域（本機測試的 `127.0.0.1` 例外），因為網站本身是 HTTPS。

## 隱私與安全

- 畫面不顯示位址或 IP；位址只存在該分頁的 sessionStorage。
- 房主服務不記錄聊天、不轉送玩家 IP、不保存任何存檔。
- 外觀資料經過格式驗證，其他玩家的遊戲只會載入已知形狀的外觀；名稱、聊天內容都會清掉控制字元並限制長度；有頻率限制與人數上限（64 人）。
- 開啟帶有房主位址的邀請連結時會先詢問，確定後才會採用。
- 房主的電腦與 cloudflared 看得到連線來源；玩家彼此看不到對方 IP。

## 注意

- 安裝會修改 `index.html`、`standalone-splash.css`、`standalone-party-invite.js` 與遊戲主程式。遊戲更新後主程式檔名會變，需要重新執行 `apply.py`；它找不到預期片段時會停下並告知。
- 沒輸入位址時，遊戲行為與原本完全相同（單機）。

## 測試

```sh
# 在遊戲 repo 內，需要 Node.js 與 Playwright
node --test ip-party/test/plaza.test.mjs                                   # 大廳協定（三項）
RO_GAME_DIR=<前端資料夾> node ip-party/test/plaza-e2e.mjs                   # 兩個瀏覽器：訪客進噴泉廣場、互相看見、聊天（約 6 分鐘）
RO_GAME_DIR=<前端資料夾> node --test ip-party/test/ip-party.test.mjs        # 標題畫面位址模組
RO_GAME_DIR=<前端資料夾> RO_PARTY_SERVER=<server 資料夾> node ip-party/test/ip-party-e2e.mjs   # 南門組隊戰鬥
```
