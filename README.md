# Cycles Project (Telegram Mini App)

Монорепо для Telegram Mini App:
- Frontend: React + Vite + Tailwind, экраны из `.figma/*`.
- Backend: FastAPI + Postgres + Redis + Celery.
- Генерация: ComfyUI (через HTTP API).
- Оплата: CryptoBot (Crypto Pay API) invoices + webhook.
- Админка: доступ по TG ID из `ADMIN_TG_IDS`.

## Быстрый старт (локально)

1) Подготовь `.env`
- Скопируй `.env.example` → `.env`.
- Заполни как минимум: `TELEGRAM_BOT_TOKEN`, `JWT_SECRET`, `CRYPTOBOT_API_TOKEN`.
- Укажи `ADMIN_TG_IDS` (через запятую) для доступа в `/admin`.

2) Подними инфраструктуру и backend
```bash
docker compose up -d --build
```

3) Запусти frontend
```bash
npm install
npm run dev
```

## Важно про ComfyUI
- `COMFYUI_WORKFLOW_PATH` указывает на `api/workflows/default.json`.
- Этот файл нужно заменить на реальный workflow ComfyUI (в workflow можно использовать плейсхолдер `{{prompt}}`).

## CryptoBot webhook
- Webhook endpoint: `/api/payments/cryptobot/webhook`.
- Webhook может приходить повторно — обработка сделана идемпотентно.

## Команды качества
```bash
npm run check
npm run lint
npm test
```
