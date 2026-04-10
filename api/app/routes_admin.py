from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import cast, func, select
from sqlalchemy import Numeric
from sqlalchemy.orm import Session

from .deps import db_session, require_admin
import datetime as dt

from .models import GenerationJob, NewsPost, Package, Payment, Plan, User
from .repos import add_ledger_entry, find_users_by_username, get_balance, list_packages, list_plans, upsert_package, upsert_plan
from .schemas import (
    AdminLookupUserOut,
    AdminJobOut,
    AdminStatsResponse,
    AdminTopupRequest,
    AdminTopupResponse,
    AdminUserLookupResponse,
    NewsOut,
    PackageOut,
    PlanOut,
    UpsertNewsRequest,
    UpsertPackageRequest,
    UpsertPlanRequest,
)


router = APIRouter(prefix="/api/admin", tags=["admin"])


@router.get("/stats", response_model=AdminStatsResponse)
def stats(_: User = Depends(require_admin), db: Session = Depends(db_session)):
    users = int(db.scalar(select(func.count()).select_from(User)) or 0)
    jobs = int(db.scalar(select(func.count()).select_from(GenerationJob)) or 0)
    revenue = db.scalar(select(func.coalesce(func.sum(cast(Payment.amount, Numeric(12, 2))), 0)).where(Payment.status == "paid"))
    try:
        revenue_usd = float(revenue or 0)
    except Exception:
        revenue_usd = 0.0
    return AdminStatsResponse(users=users, jobs=jobs, revenue_usd=revenue_usd)


@router.get("/users/by-username", response_model=AdminUserLookupResponse)
def get_users_by_username(username: str, _: User = Depends(require_admin), db: Session = Depends(db_session)):
    users = find_users_by_username(db, username=username)
    return AdminUserLookupResponse(candidates=[AdminLookupUserOut.model_validate(u, from_attributes=True) for u in users])


@router.post("/credits/topup", response_model=AdminTopupResponse)
def topup_credits(payload: AdminTopupRequest, admin: User = Depends(require_admin), db: Session = Depends(db_session)):
    user = db.scalar(select(User).where(User.id == payload.user_id))
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    source_username = payload.source_username.strip().lstrip("@") if payload.source_username else None
    comment = payload.comment.strip() if payload.comment else None
    idempotency_key = f"admin_topup:{admin.id}:{user.id}:{payload.delta_credits}:{uuid.uuid4()}"
    add_ledger_entry(
        db,
        user_id=user.id,
        delta=payload.delta_credits,
        reason="admin_topup",
        idempotency_key=idempotency_key,
        meta={
            "admin_user_id": str(admin.id),
            "admin_telegram_user_id": admin.telegram_user_id,
            "source_username": source_username,
            "comment": comment,
        },
    )
    db.commit()
    balance_after = get_balance(db, user_id=user.id)
    return AdminTopupResponse(
        user=AdminLookupUserOut.model_validate(user, from_attributes=True),
        delta_credits=payload.delta_credits,
        balance_after=balance_after,
    )


@router.get("/packages", response_model=list[PackageOut])
def get_packages(_: User = Depends(require_admin), db: Session = Depends(db_session)):
    return [PackageOut.model_validate(p, from_attributes=True) for p in list_packages(db, include_inactive=True)]


@router.post("/packages", response_model=PackageOut)
def create_package(payload: UpsertPackageRequest, _: User = Depends(require_admin), db: Session = Depends(db_session)):
    p = upsert_package(db, None, payload.model_dump())
    db.commit()
    return PackageOut.model_validate(p, from_attributes=True)


@router.patch("/packages/{package_id}", response_model=PackageOut)
def patch_package(package_id: uuid.UUID, payload: UpsertPackageRequest, _: User = Depends(require_admin), db: Session = Depends(db_session)):
    try:
        p = upsert_package(db, package_id, payload.model_dump())
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    db.commit()
    return PackageOut.model_validate(p, from_attributes=True)


@router.get("/plans", response_model=list[PlanOut])
def get_plans(_: User = Depends(require_admin), db: Session = Depends(db_session)):
    return [PlanOut.model_validate(p, from_attributes=True) for p in list_plans(db, include_inactive=True)]


@router.post("/plans", response_model=PlanOut)
def create_plan(payload: UpsertPlanRequest, _: User = Depends(require_admin), db: Session = Depends(db_session)):
    p = upsert_plan(db, None, payload.model_dump())
    db.commit()
    return PlanOut.model_validate(p, from_attributes=True)


@router.patch("/plans/{plan_id}", response_model=PlanOut)
def patch_plan(plan_id: uuid.UUID, payload: UpsertPlanRequest, _: User = Depends(require_admin), db: Session = Depends(db_session)):
    try:
        p = upsert_plan(db, plan_id, payload.model_dump())
    except ValueError as e:
        raise HTTPException(status_code=404, detail=str(e))
    db.commit()
    return PlanOut.model_validate(p, from_attributes=True)


@router.get("/jobs", response_model=list[AdminJobOut])
def list_jobs(
    status: str | None = None,
    _: User = Depends(require_admin),
    db: Session = Depends(db_session),
):
    q = select(GenerationJob).order_by(GenerationJob.created_at.desc()).limit(100)
    if status:
        q = select(GenerationJob).where(GenerationJob.status == status).order_by(GenerationJob.created_at.desc()).limit(100)
    jobs = list(db.scalars(q))
    return [AdminJobOut.model_validate(j, from_attributes=True) for j in jobs]


@router.post("/jobs/{job_id}/cancel", response_model=AdminJobOut)
def cancel_job(job_id: uuid.UUID, _: User = Depends(require_admin), db: Session = Depends(db_session)):
    job = db.scalar(select(GenerationJob).where(GenerationJob.id == job_id))
    if not job:
        raise HTTPException(status_code=404, detail="Not found")
    if job.status in ("succeeded", "failed", "canceled"):
        return AdminJobOut.model_validate(job, from_attributes=True)
    job.status = "canceled"
    db.add(job)
    db.commit()
    return AdminJobOut.model_validate(job, from_attributes=True)


@router.get("/news", response_model=list[NewsOut])
def list_news(_: User = Depends(require_admin), db: Session = Depends(db_session)):
    items = list(db.scalars(select(NewsPost).order_by(NewsPost.created_at.desc()).limit(200)))
    return [NewsOut.model_validate(n, from_attributes=True) for n in items]


@router.post("/news", response_model=NewsOut)
def create_news(payload: UpsertNewsRequest, _: User = Depends(require_admin), db: Session = Depends(db_session)):
    now = dt.datetime.now(dt.UTC)
    item = NewsPost(
        title=payload.title,
        teaser=payload.teaser,
        body=payload.body,
        cover_path=payload.cover_path,
        is_published=payload.is_published,
        published_at=now if payload.is_published else None,
        created_at=now,
        updated_at=now,
    )
    db.add(item)
    db.commit()
    return NewsOut.model_validate(item, from_attributes=True)


@router.patch("/news/{news_id}", response_model=NewsOut)
def patch_news(news_id: uuid.UUID, payload: UpsertNewsRequest, _: User = Depends(require_admin), db: Session = Depends(db_session)):
    item = db.scalar(select(NewsPost).where(NewsPost.id == news_id))
    if not item:
        raise HTTPException(status_code=404, detail="Not found")
    item.title = payload.title
    item.teaser = payload.teaser
    item.body = payload.body
    item.cover_path = payload.cover_path
    if payload.is_published and not item.is_published:
        item.published_at = dt.datetime.now(dt.UTC)
    if not payload.is_published:
        item.published_at = None
    item.is_published = payload.is_published
    item.updated_at = dt.datetime.now(dt.UTC)
    db.add(item)
    db.commit()
    return NewsOut.model_validate(item, from_attributes=True)

