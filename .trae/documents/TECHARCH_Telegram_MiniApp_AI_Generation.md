## 1.Architecture design
```mermaid
graph TD
  U["User (Telegram)"] --> W["Telegram WebView"]
  W --> F["React Telegram Mini App"]
  F --> B["Backend API (Node.js)"]
  B --> S["Supabase (Postgres + Storage)"]
  B --> C["ComfyUI Server"]
  P["CryptoBot"] -->|"Webhook"| B

  subgraph "Frontend Layer"
    F
  end

  subgraph "Backend Layer"
    B
  end

  subgraph "Service Layer (Provided by Supabase)"
    S
  end

  subgraph "External Services"
    C
    P
  end
```

## 2.Technology Description
- Frontend: React@18 + TypeScript + vite + (стили строго по Figma: CSS Modules или tailwindcss@3) + Telegram Mini App SDK (@twa-dev/sdk)
- Backend: Node.js + Fastify/Express (REST API) + ComfyUI HTTP/WebSocket integration + CryptoBot webhook handler
- Database/Storage: Supabase (PostgreSQL + Storage для результатов генерации)

## 3.Route definitions
| Route | Purpose |
|-------|---------|
| / | Экран генерации: ввод промпта/параметров, запуск, статус текущей задачи |
| /queue | Очередь и история: список задач, детали и результат |
| /billing | Тарифы и оплата: пакеты/тарифы, инвойс CryptoBot, баланс |
| /admin | Админка: тарифы/пакеты, контроль очереди |

## 4.API definitions (If it includes backend services)
### 4.1 Core API
**Telegram initData (авторизация Mini App)**
```
POST /api/auth/telegram
```
Request:
| Param Name| Param Type  | isRequired  | Description |
|-----------|-------------|-------------|-------------|
| initData  | string      | true        | Telegram initData, присланный Mini App |
Response:
| Param Name| Param Type  | Description |
|-----------|-------------|-------------|
| token     | string      | App JWT для дальнейших запросов |
| user      | object      | Профиль пользователя |

**Создание генерации (постановка в очередь ComfyUI)**
```
POST /api/generations
```
Request:
| Param Name| Param Type  | isRequired  | Description |
|-----------|-------------|-------------|-------------|
| prompt    | string      | true        | Текстовый промпт |
| params    | object      | true        | Параметры генерации (строго по Figma) |
Response:
| Param Name| Param Type  | Description |
|-----------|-------------|-------------|
| jobId     | string      | ID задачи |
| status    | string      | queued |

**Список/детали генераций**
```
GET /api/generations
GET /api/generations/:jobId
```

**CryptoBot webhook (подтверждение платежей)**
```
POST /api/payments/cryptobot/webhook
```

**Admin: тарифы/пакеты**
```
GET /api/admin/plans
POST /api/admin/plans
PATCH /api/admin/plans/:id
GET /api/admin/packages
POST /api/admin/packages
PATCH /api/admin/packages/:id
```

## 5.Server architecture diagram (If it includes backend services)
```mermaid
graph TD
  A["Client / Frontend"] --> C1["Auth Controller"]
  A --> C2["Generation Controller"]
  A --> C3["Billing Controller"]
  A --> C4["Admin Controller"]

  C1 --> S1["Auth Service (Telegram initData verify)"]
  C2 --> S2["Generation Service (Queue + ComfyUI)"]
  C3 --> S3["Payment Service (CryptoBot)"]
  C4 --> S4["Admin Service"]

  S1 --> R1["Supabase Repository"]
  S2 --> R1
  S3 --> R1
  S4 --> R1

  S2 --> E1["ComfyUI Adapter"]

  R1 --> D1["Supabase Database"]
  R1 --> D2["Supabase Storage"]

  subgraph "Server"
    C1
    C2
    C3
    C4
    S1
    S2
    S3
    S4
    R1
    E1
  end
```

## 6.Data model(if applicable)
### 6.1 Data model definition
- users: telegram_user_id, username, role
- plans: тариф (подписка) с ценой и лимитами/кредитами
- packages: пакет кредитов (разовая покупка)
- user_credits: баланс кредитов пользователя
- generation_jobs: постановка/статус/параметры/ссылки на результаты, связь с ComfyUI prompt_id
- payments: платежи CryptoBot (invoice_id, amount, status, metadata)

### 6.2 Data Definition Language
Users (users)
```
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  telegram_user_id BIGINT UNIQUE NOT NULL,
  username TEXT,
  role TEXT NOT NULL DEFAULT 'user' CHECK (role IN ('user','admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_users_telegram_user_id ON users(telegram_user_id);
```

Credits (user_credits)
```
CREATE TABLE user_credits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  balance INT NOT NULL DEFAULT 0,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_user_credits_user_id ON user_credits(user_id);
```

Tariffs (plans) and packages (packages)
```
CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  price_usd NUMERIC(12,2) NOT NULL,
  credits_per_period INT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0
);

CREATE TABLE packages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  price_usd NUMERIC(12,2) NOT NULL,
  credits INT NOT NULL,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  sort_order INT NOT NULL DEFAULT 0
);
```

Generation jobs (generation_jobs)
```
CREATE TABLE generation_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('queued','running','succeeded','failed','canceled')),
  prompt TEXT NOT NULL,
  params JSONB NOT NULL DEFAULT '{}'::jsonb,
  comfyui_prompt_id TEXT,
  result_paths JSONB NOT NULL DEFAULT '[]'::jsonb,
  error_text TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);
CREATE INDEX idx_generation_jobs_user_created ON generation_jobs(user_id, created_at DESC);
CREATE INDEX idx_generation_jobs_status ON generation_jobs(status);
```

Payments (payments)
```
CREATE TABLE payments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL,
  provider TEXT NOT NULL DEFAULT 'cryptobot',
  invoice_id TEXT UNIQUE NOT NULL,
  status TEXT NOT NULL CHECK (status IN ('created','paid','canceled','failed')),
  amount_usd NUMERIC(12,2) NOT NULL,
  payload JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  paid_at TIMESTAMPTZ
);
CREATE INDEX idx_payments_user_created ON payments(user_id, created_at DESC);
```
