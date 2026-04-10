#!/usr/bin/env bash
set -euo pipefail

APP_DIR="/var/www/valentine"
BRANCH="main"

cd "$APP_DIR"

git fetch origin "$BRANCH"
git reset --hard "origin/$BRANCH"

if [ -f "$APP_DIR/api/requirements.txt" ] && [ -x "$APP_DIR/.venv/bin/python3" ] && [ -x "$APP_DIR/.venv/bin/pip" ]; then
  "$APP_DIR/.venv/bin/pip" install -r "$APP_DIR/api/requirements.txt"
fi

npm ci
npm run build

sudo systemctl restart valentine-api
sudo systemctl restart valentine-worker
sudo systemctl reload nginx

curl -fsS http://127.0.0.1:8000/openapi.json >/tmp/valentine-openapi.json
