from __future__ import annotations

import datetime as dt

from fastapi import APIRouter, Depends, HTTPException, Request
from sqlalchemy.orm import Session

from .core.config import get_settings
from .cryptobot import verify_cryptobot_signature
from .deps import db_session
from .repos import add_ledger_entry, get_payment_by_invoice


router = APIRouter(prefix="/api/payments", tags=["webhooks"])


@router.post("/cryptobot/webhook")
async def cryptobot_webhook(request: Request, db: Session = Depends(db_session)):
    settings = get_settings()
    raw = await request.body()
    if not verify_cryptobot_signature(api_token=settings.cryptobot_api_token, raw_body=raw, headers=dict(request.headers)):
        raise HTTPException(status_code=400, detail="Invalid signature")

    data = await request.json()
    update_type = data.get("update_type")
    payload = data.get("payload") or {}
    if update_type != "invoice_paid":
        return {"ok": True}

    invoice_id = str(payload.get("invoice_id") or "")
    if not invoice_id:
        return {"ok": True}
    payment = get_payment_by_invoice(db, invoice_id)
    if not payment:
        return {"ok": True}
    if payment.status == "paid":
        return {"ok": True}

    payment.status = "paid"
    payment.paid_at = dt.datetime.now(dt.UTC)
    db.add(payment)
    add_ledger_entry(
        db,
        user_id=payment.user_id,
        delta=int(payment.credits),
        reason="payment_credit",
        idempotency_key=f"payment:{payment.id}:credit",
        meta={"invoice_id": payment.invoice_id, "credits": int(payment.credits)},
    )
    db.commit()
    return {"ok": True}

