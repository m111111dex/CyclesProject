from __future__ import annotations

from dataclasses import dataclass
from os import getenv


def _split_csv_int(value: str) -> set[int]:
    out: set[int] = set()
    for part in value.split(","):
        part = part.strip()
        if not part:
            continue
        out.add(int(part))
    return out


@dataclass(frozen=True)
class Settings:
    app_env: str
    api_base_url: str

    telegram_bot_token: str
    admin_tg_ids: set[int]
    jwt_secret: str
    jwt_ttl_seconds: int
    telegram_init_data_max_age_seconds: int

    database_url: str
    redis_url: str
    media_root: str
    generation_cost_credits: int

    comfyui_base_url: str
    comfyui_workflow_path: str
    comfyui_stub: bool
    comfyui_stub_source_image: str

    cryptobot_api_token: str
    cryptobot_api_base: str
    cryptobot_asset: str

    dev_auth_enabled: bool
    dev_auth_secret: str

    celery_always_eager: bool


def get_settings() -> Settings:
    admin_ids_raw = getenv("ADMIN_TG_IDS", "")

    return Settings(
        app_env=getenv("APP_ENV", "dev"),
        api_base_url=getenv("API_BASE_URL", "http://localhost:8000"),

        telegram_bot_token=getenv("TELEGRAM_BOT_TOKEN", "").strip().strip("'\""),
        admin_tg_ids=_split_csv_int(admin_ids_raw) if admin_ids_raw else set(),
        jwt_secret=getenv("JWT_SECRET", ""),
        jwt_ttl_seconds=int(getenv("JWT_TTL_SECONDS", "2592000")),
        telegram_init_data_max_age_seconds=int(getenv("TELEGRAM_INIT_DATA_MAX_AGE_SECONDS", "86400")),

        database_url=getenv(
            "DATABASE_URL",
            "postgresql+psycopg://postgres:postgres@localhost:5432/cycles",
        ),
        redis_url=getenv("REDIS_URL", "redis://localhost:6379/0"),
        media_root=getenv("MEDIA_ROOT", "./storage"),
        generation_cost_credits=int(getenv("GENERATION_COST_CREDITS", "1")),

        comfyui_base_url=getenv("COMFYUI_BASE_URL", "http://localhost:8188"),
        comfyui_workflow_path=getenv("COMFYUI_WORKFLOW_PATH", "./workflows/default.json"),
        comfyui_stub=getenv("COMFYUI_STUB", "false").lower() in ("1", "true", "yes"),
        comfyui_stub_source_image=getenv("COMFYUI_STUB_SOURCE_IMAGE", "../../.figma/image/mnpcus72-20bkctd.png"),

        cryptobot_api_token=getenv("CRYPTOBOT_API_TOKEN", ""),
        cryptobot_api_base=getenv("CRYPTOBOT_API_BASE", "https://pay.crypt.bot/api"),
        cryptobot_asset=getenv("CRYPTOBOT_ASSET", "USDT"),

        dev_auth_enabled=getenv("DEV_AUTH_ENABLED", "false").lower() in ("1", "true", "yes"),
        dev_auth_secret=getenv("DEV_AUTH_SECRET", ""),

        celery_always_eager=getenv("CELERY_ALWAYS_EAGER", "false").lower() in ("1", "true", "yes"),
    )

