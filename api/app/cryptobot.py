from __future__ import annotations

import hashlib
import hmac
import json
from dataclasses import dataclass

import httpx


@dataclass(frozen=True)
class CryptoBotInvoice:
    invoice_id: str
    pay_url: str


def verify_cryptobot_signature(*, api_token: str, raw_body: bytes, headers: dict) -> bool:
    sig = headers.get("crypto-pay-api-signature") or headers.get("Crypto-Pay-Api-Signature")
    if not sig:
        return False
    secret = hashlib.sha256(api_token.encode("utf-8")).digest()
    our = hmac.new(secret, raw_body, hashlib.sha256).hexdigest()
    return hmac.compare_digest(our, sig)


async def create_invoice(
    *,
    api_base: str,
    api_token: str,
    asset: str,
    amount: str,
    description: str,
    payload: str,
    expires_in: int = 3600,
) -> CryptoBotInvoice:
    async with httpx.AsyncClient(timeout=20) as client:
        res = await client.post(
            f"{api_base}/createInvoice",
            headers={"Crypto-Pay-API-Token": api_token},
            json={
                "asset": asset,
                "amount": amount,
                "description": description,
                "payload": payload,
                "expires_in": expires_in,
            },
        )
        res.raise_for_status()
        data = res.json()
        if not data.get("ok"):
            raise RuntimeError(json.dumps(data))
        result = data.get("result") or {}
        invoice_id = str(result.get("invoice_id"))
        pay_url = result.get("mini_app_invoice_url") or result.get("bot_invoice_url") or result.get("web_app_invoice_url")
        if not invoice_id or not pay_url:
            raise RuntimeError("Invalid CryptoBot invoice response")
        return CryptoBotInvoice(invoice_id=invoice_id, pay_url=str(pay_url))

