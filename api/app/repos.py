from __future__ import annotations

import datetime as dt
import uuid

from sqlalchemy import func, select
from sqlalchemy.orm import Session

from .models import GenerationJob, LedgerEntry, Package, Payment, Plan, User


def get_or_create_user(db: Session, *, telegram_user_id: int, username: str | None, first_name: str | None, last_name: str | None, is_admin: bool) -> User:
    user = db.scalar(select(User).where(User.telegram_user_id == telegram_user_id))
    if user:
        user.username = username
        user.first_name = first_name
        user.last_name = last_name
        user.is_admin = is_admin
        user.updated_at = dt.datetime.now(dt.UTC)
        db.add(user)
        return user

    user = User(
        telegram_user_id=telegram_user_id,
        username=username,
        first_name=first_name,
        last_name=last_name,
        is_admin=is_admin,
    )
    db.add(user)
    db.flush()
    return user


def get_balance(db: Session, *, user_id: uuid.UUID) -> int:
    total = db.scalar(select(func.coalesce(func.sum(LedgerEntry.delta), 0)).where(LedgerEntry.user_id == user_id))
    return int(total or 0)


def find_users_by_username(db: Session, *, username: str, limit: int = 20) -> list[User]:
    clean = username.strip().lstrip("@").strip()
    if not clean:
        return []
    return list(
        db.scalars(
            select(User)
            .where(func.lower(User.username) == clean.lower())
            .order_by(User.updated_at.desc())
            .limit(limit)
        )
    )


def add_ledger_entry(db: Session, *, user_id: uuid.UUID, delta: int, reason: str, idempotency_key: str, meta: dict) -> LedgerEntry:
    existing = db.scalar(select(LedgerEntry).where(LedgerEntry.idempotency_key == idempotency_key))
    if existing:
        return existing
    entry = LedgerEntry(user_id=user_id, delta=delta, reason=reason, idempotency_key=idempotency_key, meta=meta)
    db.add(entry)
    return entry


def create_generation_job(db: Session, *, user_id: uuid.UUID, prompt: str, params: dict) -> GenerationJob:
    job = GenerationJob(user_id=user_id, status="queued", prompt=prompt, params=params)
    db.add(job)
    db.flush()
    return job


def list_user_jobs(db: Session, *, user_id: uuid.UUID, limit: int = 50) -> list[GenerationJob]:
    return list(db.scalars(select(GenerationJob).where(GenerationJob.user_id == user_id).order_by(GenerationJob.created_at.desc()).limit(limit)))


def get_job(db: Session, *, job_id: uuid.UUID) -> GenerationJob | None:
    return db.scalar(select(GenerationJob).where(GenerationJob.id == job_id))


def list_packages(db: Session, *, include_inactive: bool = False) -> list[Package]:
    q = select(Package)
    if not include_inactive:
        q = q.where(Package.is_active.is_(True))
    return list(db.scalars(q.order_by(Package.sort_order.asc(), Package.created_at.desc())))


def list_plans(db: Session, *, include_inactive: bool = False) -> list[Plan]:
    q = select(Plan)
    if not include_inactive:
        q = q.where(Plan.is_active.is_(True))
    return list(db.scalars(q.order_by(Plan.sort_order.asc(), Plan.created_at.desc())))


def get_package(db: Session, package_id: uuid.UUID) -> Package | None:
    return db.scalar(select(Package).where(Package.id == package_id))


def upsert_package(db: Session, package_id: uuid.UUID | None, data: dict) -> Package:
    if package_id:
        p = db.scalar(select(Package).where(Package.id == package_id))
        if not p:
            raise ValueError("package not found")
        for k, v in data.items():
            setattr(p, k, v)
        p.updated_at = dt.datetime.now(dt.UTC)
        db.add(p)
        return p

    p = Package(**data)
    db.add(p)
    db.flush()
    return p


def upsert_plan(db: Session, plan_id: uuid.UUID | None, data: dict) -> Plan:
    if plan_id:
        p = db.scalar(select(Plan).where(Plan.id == plan_id))
        if not p:
            raise ValueError("plan not found")
        for k, v in data.items():
            setattr(p, k, v)
        p.updated_at = dt.datetime.now(dt.UTC)
        db.add(p)
        return p

    p = Plan(**data)
    db.add(p)
    db.flush()
    return p


def create_payment(db: Session, *, user_id: uuid.UUID, invoice_id: str, status: str, asset: str, amount: str, credits: int, payload: dict) -> Payment:
    existing = db.scalar(select(Payment).where(Payment.invoice_id == invoice_id))
    if existing:
        return existing
    payment = Payment(
        user_id=user_id,
        invoice_id=invoice_id,
        status=status,
        asset=asset,
        amount=amount,
        credits=credits,
        payload=payload,
    )
    db.add(payment)
    db.flush()
    return payment


def get_payment_by_invoice(db: Session, invoice_id: str) -> Payment | None:
    return db.scalar(select(Payment).where(Payment.invoice_id == invoice_id))

