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

if ! command -v npm >/dev/null 2>&1; then
  export PATH="/usr/local/bin:/usr/bin:/bin:$PATH"
fi

if ! command -v npm >/dev/null 2>&1 && [ -s "/home/deployer/.nvm/nvm.sh" ]; then
  . "/home/deployer/.nvm/nvm.sh"
fi

if ! command -v npm >/dev/null 2>&1; then
  echo "npm is not available for deploy user" >&2
  exit 1
fi

npm ci
npm run build

sudo systemctl restart valentine-api
sudo systemctl restart valentine-worker
sudo systemctl reload nginx

curl -fsS http://127.0.0.1:8000/openapi.json >/tmp/valentine-openapi.json
