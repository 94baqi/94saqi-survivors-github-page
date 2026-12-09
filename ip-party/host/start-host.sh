#!/bin/sh
# 房主用：在遊戲 repo 根目錄執行  sh ip-party/host/start-host.sh
# 需要：Node.js、cloudflared（https://developers.cloudflare.com/cloudflare-one/connections/connect-networks/downloads/）
set -e
[ -d node_modules ] || npm ci
export ALLOWED_ORIGINS="${ALLOWED_ORIGINS:-https://94baqi.github.io}"
export PORT="${PORT:-8787}" HOST=127.0.0.1
node ip-party/host/host-server.mjs &
SERVER=$!
trap 'kill $SERVER 2>/dev/null' EXIT INT TERM
echo "戰鬥服務已啟動。下面會出現一個 https://….trycloudflare.com 網址，把它貼到遊戲的「加入 IP」。"
cloudflared tunnel --url "http://127.0.0.1:$PORT"
