from __future__ import annotations

from fastapi import APIRouter, Depends, Header, HTTPException
from sqlalchemy.orm import Session

from .core.config import get_settings
from .core.security import create_access_token
from .core.telegram_init_data import verify_and_parse_init_data
from .deps import db_session
from .repos import get_balance, get_or_create_user
from .schemas import AuthTelegramRequest, AuthTelegramResponse, UserOut


router = APIRouter(prefix="/api/auth", tags=["auth"])


@router.post("/dev", response_model=AuthTelegramResponse)
def auth_dev(
    payload: dict,
    x_dev_secret: str | None = Header(default=None, alias="X-Dev-Secret"),
    db: Session = Depends(db_session),
):
    settings = get_settings()
    if not settings.dev_auth_enabled:
        raise HTTPException(status_code=404, detail="Not found")
    if not settings.dev_auth_secret or not x_dev_secret or x_dev_secret != settings.dev_auth_secret:
        raise HTTPException(status_code=401, detail="Unauthorized")
    if not settings.jwt_secret:
        raise HTTPException(status_code=500, detail="JWT_SECRET is not configured")

    try:
        telegram_user_id = int(payload.get("telegram_user_id"))
    except Exception:
        raise HTTPException(status_code=422, detail="telegram_user_id is required")
    if telegram_user_id <= 0:
        raise HTTPException(status_code=422, detail="telegram_user_id is invalid")

    username = payload.get("username")
    first_name = payload.get("first_name")
    last_name = payload.get("last_name")

    is_admin = telegram_user_id in settings.admin_tg_ids
    user = get_or_create_user(
        db,
        telegram_user_id=telegram_user_id,
        username=str(username) if username else None,
        first_name=str(first_name) if first_name else None,
        last_name=str(last_name) if last_name else None,
        is_admin=is_admin,
    )
    db.commit()
    credits = get_balance(db, user_id=user.id)
    token = create_access_token(
        jwt_secret=settings.jwt_secret,
        ttl_seconds=settings.jwt_ttl_seconds,
        user_id=str(user.id),
        telegram_user_id=user.telegram_user_id,
    )
    return AuthTelegramResponse(
        token=token,
        user=UserOut.model_validate(user, from_attributes=True),
        credits=credits,
    )
@router.post("/telegram", response_model=AuthTelegramResponse)
def auth_telegram(payload: AuthTelegramRequest, db: Session = Depends(db_session)):
    settings = get_settings()
    if not settings.telegram_bot_token:
        raise HTTPException(status_code=500, detail="TELEGRAM_BOT_TOKEN is not configured")
    if not settings.jwt_secret:
        raise HTTPException(status_code=500, detail="JWT_SECRET is not configured")

    try:
        init_data_len = len(payload.initData or "")
        init_data_has_hash = "hash=" in (payload.initData or "")
        init_data_has_signature = "signature=" in (payload.initData or "")
        print(
            f"AUTH_TELEGRAM_REQUEST len={init_data_len} has_hash={init_data_has_hash} has_signature={init_data_has_signature}",
            flush=True,
        )
        init = verify_and_parse_init_data(
            bot_token=settings.telegram_bot_token,
            raw_init_data=payload.initData,
            max_age_seconds=settings.telegram_init_data_max_age_seconds,
        )
    except Exception as e:
        verifier_file = getattr(getattr(verify_and_parse_init_data, "__code__", None), "co_filename", None)
        print(f"AUTH_TELEGRAM_FAIL verifier_file={verifier_file} err={type(e).__name__}: {e}", flush=True)
        raise HTTPException(status_code=401, detail=str(e))

    is_admin = init.user.id in settings.admin_tg_ids
    user = get_or_create_user(
        db,
        telegram_user_id=init.user.id,
        username=init.user.username,
        first_name=init.user.first_name,
        last_name=init.user.last_name,
        is_admin=is_admin,
    )
    db.commit()
    credits = get_balance(db, user_id=user.id)
    token = create_access_token(
        jwt_secret=settings.jwt_secret,
        ttl_seconds=settings.jwt_ttl_seconds,
        user_id=str(user.id),
        telegram_user_id=user.telegram_user_id,
    )
    return AuthTelegramResponse(
        token=token,
        user=UserOut.model_validate(user, from_attributes=True),
        credits=credits,
    )

