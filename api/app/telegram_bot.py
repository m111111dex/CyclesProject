from __future__ import annotations

import httpx


async def send_photo(*, bot_token: str, chat_id: int, file_path: str, caption: str) -> int | None:
    if not bot_token:
        return None
    url = f"https://api.telegram.org/bot{bot_token}/sendPhoto"
    async with httpx.AsyncClient(timeout=30) as client:
        with open(file_path, "rb") as f:
            files = {"photo": f}
            data = {"chat_id": str(chat_id), "caption": caption}
            res = await client.post(url, data=data, files=files)
        if res.status_code != 200:
            return None
        payload = res.json()
        if not payload.get("ok"):
            return None
        msg = payload.get("result") or {}
        return int(msg.get("message_id")) if msg.get("message_id") else None

