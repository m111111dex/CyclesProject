from __future__ import annotations

import hashlib
import hmac
import json
import time
from dataclasses import dataclass
from urllib.parse import parse_qsl, unquote


@dataclass(frozen=True)
class TelegramUser:
    id: int
    username: str | None
    first_name: str | None
    last_name: str | None


@dataclass(frozen=True)
class InitData:
    raw: str
    auth_date: int
    user: TelegramUser


def verify_and_parse_init_data(*, bot_token: str, raw_init_data: str, max_age_seconds: int) -> InitData:
    secret_key = hmac.new(b"WebAppData", bot_token.encode(), hashlib.sha256).digest()
    prepared_raw = (raw_init_data or "").strip()
    if prepared_raw.startswith("?"):
        prepared_raw = prepared_raw[1:]
    candidates = [prepared_raw]
    decoded_once = unquote(prepared_raw)
    decoded_twice = unquote(decoded_once)
    for candidate in (decoded_once, decoded_twice):
        if candidate not in candidates:
            candidates.append(candidate)

    matched_data: dict[str, str] | None = None
    matched_auth_date_raw: str | None = None
    debug_rows: list[tuple[int, str, str, str, str | None, str]] = []

    for idx, candidate_raw in enumerate(candidates, start=1):
        pairs = parse_qsl(candidate_raw, keep_blank_values=True)
        data = dict(pairs)
        their_hash = data.get("hash")
        if not their_hash:
            debug_rows.append((idx, candidate_raw, "", "", None))
            continue

        variants = [
            ("exclude_hash", {"hash"}),
            ("exclude_hash_signature", {"hash", "signature"}),
        ]
        for variant_name, excluded_fields in variants:
            lines = [f"{k}={v}" for k, v in sorted(pairs) if k not in excluded_fields]
            dcs = "\n".join(lines)
            our_hash = hmac.new(secret_key, dcs.encode(), hashlib.sha256).hexdigest()
            debug_rows.append((idx, candidate_raw, dcs, our_hash, their_hash, variant_name))
            if hmac.compare_digest(our_hash, their_hash):
                matched_data = data
                matched_auth_date_raw = data.get("auth_date")
                break
        if matched_data is not None:
            break

    if matched_data is None:
        print("\n--- DEBUG AUTH FAILED ---", flush=True)
        print(f"TOKEN USED: {bot_token[:5]}...{bot_token[-5:]}", flush=True)
        for idx, candidate_raw, dcs, our_hash, their_hash, variant_name in debug_rows:
            print(f"[CANDIDATE #{idx}] RAW:\n{candidate_raw}", flush=True)
            print(f"[CANDIDATE #{idx}] MODE: {variant_name}", flush=True)
            print(f"[CANDIDATE #{idx}] DCS:\n{dcs}", flush=True)
            print(f"[CANDIDATE #{idx}] OUR HASH:   {our_hash}", flush=True)
            print(f"[CANDIDATE #{idx}] THEIR HASH: {their_hash}", flush=True)
        print("--------------------------\n", flush=True)
        compact_rows = []
        for idx, candidate_raw, dcs, our_hash, their_hash, variant_name in debug_rows:
            preview = candidate_raw[:200].replace("\n", "\\n")
            compact_rows.append(
                f"#{idx} mode={variant_name} our={our_hash} their={their_hash} raw={preview}"
            )
        raise ValueError("initData signature mismatch | " + " | ".join(compact_rows))

    auth_date = int(matched_auth_date_raw or "0")
    if auth_date <= 0:
        raise ValueError("initData.auth_date missing")

    now = int(time.time())
    if now - auth_date > max_age_seconds:
        raise ValueError("initData expired")

    user_raw = matched_data.get("user")
    if not user_raw:
        raise ValueError("initData.user missing")
    user_obj = json.loads(user_raw)
    user = TelegramUser(
        id=int(user_obj["id"]),
        username=user_obj.get("username"),
        first_name=user_obj.get("first_name"),
        last_name=user_obj.get("last_name"),
    )

    return InitData(raw=raw_init_data, auth_date=auth_date, user=user)
