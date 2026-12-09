#!/bin/bash
# 逐屏截图：./shoot.sh scene_name [scene_name...]
# 依赖：先 npm run build:h5，并让 preview.mjs 跑在 5199 端口（会把 shot2.html 拷进 dist）
set -u
APP="D:/deepseekwork/sp3b/software-project-3-main/前端/app"
EDGE="/c/Program Files (x86)/Microsoft/Edge/Application/msedge.exe"
cp "$APP/shot2.html" "$APP/dist/build/h5/shot2.html"
mkdir -p "$APP/shots"
for s in "$@"; do
  rm -rf "/tmp/eshot_$s"
  "$EDGE" --headless=new --disable-gpu --hide-scrollbars --force-device-scale-factor=2 \
    --virtual-time-budget=8000 --user-data-dir="/tmp/eshot_$s" \
    --window-size=390,844 \
    --screenshot="$APP/shots/$s.png" \
    "http://127.0.0.1:5199/shot2.html?scene=$s" >/dev/null 2>&1
  echo "$s -> $(ls -la "$APP/shots/$s.png" 2>/dev/null | awk '{print $5}') bytes"
done
