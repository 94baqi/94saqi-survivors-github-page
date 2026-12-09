@echo off
chcp 65001 >nul
rem 房主用：在遊戲 repo 根目錄執行  ip-party\host\start-host.bat
rem 需要：Node.js、cloudflared
if not exist node_modules call npm ci
if "%ALLOWED_ORIGINS%"=="" set ALLOWED_ORIGINS=https://94baqi.github.io
if "%PORT%"=="" set PORT=8787
set HOST=127.0.0.1
start "房主服務" /min node ip-party\host\host-server.mjs
echo 戰鬥服務已啟動。下面會出現一個 https://….trycloudflare.com 網址，把它貼到遊戲的「加入 IP」。
cloudflared tunnel --url http://127.0.0.1:%PORT%
