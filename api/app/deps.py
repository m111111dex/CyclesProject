from __future__ import annotations

from fastapi import Depends, HTTPException, Request
from sqlalchemy.orm import Session

from .core.config import get_settings
from .core.security import verify_access_token
from .db import SessionLocal
from .models import User
from sqlalchemy import select


def db_session() -> Session:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def get_current_user(request: Request, db: Session = Depends(db_session)) -> User:
    settings = get_settings()
    auth = request.headers.get("authorization") or request.headers.get("Authorization")
    if not auth or not auth.lower().startswith("bearer "):
        raise HTTPException(status_code=401, detail="Missing bearer token")
    token = auth.split(" ", 1)[1].strip()
    try:
        data = verify_access_token(jwt_secret=settings.jwt_secret, token=token)
    except Exception:
        raise HTTPException(status_code=401, detail="Invalid token")

    user = db.scalar(select(User).where(User.id == data.user_id))
    if not user:
        raise HTTPException(status_code=401, detail="Unknown user")
    return user


def require_admin(user: User = Depends(get_current_user)) -> User:
    settings = get_settings()
    if user.telegram_user_id in settings.admin_tg_ids:
        return user
    if user.is_admin:
        return user
    raise HTTPException(status_code=403, detail="Admin only")

