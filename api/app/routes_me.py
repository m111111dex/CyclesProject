from __future__ import annotations

from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from .deps import db_session, get_current_user
from .repos import get_balance
from .schemas import MeResponse, UserOut


router = APIRouter(prefix="/api", tags=["me"])


@router.get("/me", response_model=MeResponse)
def me(user=Depends(get_current_user), db: Session = Depends(db_session)):
    credits = get_balance(db, user_id=user.id)
    return MeResponse(user=UserOut.model_validate(user, from_attributes=True), credits=credits)

