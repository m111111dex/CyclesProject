from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .core.config import get_settings
from .cryptobot import create_invoice
from .deps import db_session, get_current_user
from .repos import create_payment, get_package, list_packages, list_plans
from .schemas import CreateInvoiceRequest, CreateInvoiceResponse, PackageOut, PlanOut


router = APIRouter(prefix="/api/billing", tags=["billing"])


@router.get("/packages", response_model=list[PackageOut])
def billing_packages(user=Depends(get_current_user), db: Session = Depends(db_session)):
    _ = user
    return [PackageOut.model_validate(p, from_attributes=True) for p in list_packages(db, include_inactive=False)]


@router.get("/plans", response_model=list[PlanOut])
def billing_plans(user=Depends(get_current_user), db: Session = Depends(db_session)):
    _ = user
    return [PlanOut.model_validate(p, from_attributes=True) for p in list_plans(db, include_inactive=False)]


@router.post("/invoice", response_model=CreateInvoiceResponse)
async def create_invoice_for_package(payload: CreateInvoiceRequest, user=Depends(get_current_user), db: Session = Depends(db_session)):
    settings = get_settings()
    if not settings.cryptobot_api_token:
        raise HTTPException(status_code=500, detail="CRYPTOBOT_API_TOKEN is not configured")

    package = get_package(db, payload.package_id)
    if not package or not package.is_active:
        raise HTTPException(status_code=404, detail="Package not found")

    inv = await create_invoice(
        api_base=settings.cryptobot_api_base,
        api_token=settings.cryptobot_api_token,
        asset=settings.cryptobot_asset,
        amount=str(package.price_usd),
        description=f"{package.title} ({package.credits} credits)",
        payload=str(user.telegram_user_id),
    )

    create_payment(
        db,
        user_id=user.id,
        invoice_id=inv.invoice_id,
        status="created",
        asset=settings.cryptobot_asset,
        amount=str(package.price_usd),
        credits=int(package.credits),
        payload={"package_id": str(package.id), "tg": user.telegram_user_id},
    )
    db.commit()
    return CreateInvoiceResponse(invoice_id=inv.invoice_id, pay_url=inv.pay_url)

