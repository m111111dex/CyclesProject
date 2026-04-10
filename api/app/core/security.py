from __future__ import annotations

import time
from dataclasses import dataclass

import jwt


@dataclass(frozen=True)
class TokenData:
    user_id: str
    telegram_user_id: int


def create_access_token(*, jwt_secret: str, ttl_seconds: int, user_id: str, telegram_user_id: int) -> str:
    now = int(time.time())
    payload = {
        "sub": user_id,
        "tg": telegram_user_id,
        "iat": now,
        "exp": now + ttl_seconds,
    }
    return jwt.encode(payload, jwt_secret, algorithm="HS256")


def verify_access_token(*, jwt_secret: str, token: str) -> TokenData:
    payload = jwt.decode(token, jwt_secret, algorithms=["HS256"])
    return TokenData(user_id=str(payload["sub"]), telegram_user_id=int(payload["tg"]))

