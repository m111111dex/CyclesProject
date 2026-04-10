from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from .core.config import get_settings
from .deps import db_session, get_current_user
from .repos import add_ledger_entry, create_generation_job, get_balance, get_job, list_user_jobs
from .schemas import CreateGenerationRequest, CreateGenerationResponse, GenerationJobOut
from ..worker.celery_app import celery_app


router = APIRouter(prefix="/api/generations", tags=["generations"])


@router.post("", response_model=CreateGenerationResponse)
def create_generation(payload: CreateGenerationRequest, user=Depends(get_current_user), db: Session = Depends(db_session)):
    settings = get_settings()
    cost = settings.generation_cost_credits
    balance = get_balance(db, user_id=user.id)
    if balance < cost:
        raise HTTPException(status_code=402, detail="Not enough credits")

    job = create_generation_job(db, user_id=user.id, prompt=payload.prompt, params=payload.params)
    add_ledger_entry(
        db,
        user_id=user.id,
        delta=-cost,
        reason="generation_debit",
        idempotency_key=f"job:{job.id}:debit",
        meta={"job_id": str(job.id), "cost": cost},
    )
    db.commit()

    celery_app.send_task("worker.process_generation", args=[str(job.id)])
    credits = get_balance(db, user_id=user.id)
    return CreateGenerationResponse(
        job=GenerationJobOut.model_validate(job, from_attributes=True),
        credits=credits,
    )


@router.get("", response_model=list[GenerationJobOut])
def list_generations(user=Depends(get_current_user), db: Session = Depends(db_session)):
    jobs = list_user_jobs(db, user_id=user.id, limit=100)
    return [GenerationJobOut.model_validate(j, from_attributes=True) for j in jobs]


@router.get("/{job_id}", response_model=GenerationJobOut)
def get_generation(job_id: uuid.UUID, user=Depends(get_current_user), db: Session = Depends(db_session)):
    job = get_job(db, job_id=job_id)
    if not job or job.user_id != user.id:
        raise HTTPException(status_code=404, detail="Not found")
    return GenerationJobOut.model_validate(job, from_attributes=True)

