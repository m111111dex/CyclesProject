from __future__ import annotations

import uuid

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from .deps import db_session, get_current_user
from .models import NewsPost
from .schemas import NewsOut


router = APIRouter(prefix="/api/news", tags=["news"])


@router.get("", response_model=list[NewsOut])
def list_news(_: object = Depends(get_current_user), db: Session = Depends(db_session)):
    items = list(
        db.scalars(
            select(NewsPost)
            .where(NewsPost.is_published.is_(True))
            .order_by(NewsPost.published_at.desc().nullslast(), NewsPost.created_at.desc())
            .limit(100)
        )
    )
    return [NewsOut.model_validate(n, from_attributes=True) for n in items]


@router.get("/{news_id}", response_model=NewsOut)
def get_news(news_id: uuid.UUID, _: object = Depends(get_current_user), db: Session = Depends(db_session)):
    item = db.scalar(select(NewsPost).where(NewsPost.id == news_id))
    if not item or not item.is_published:
        raise HTTPException(status_code=404, detail="Not found")
    return NewsOut.model_validate(item, from_attributes=True)

