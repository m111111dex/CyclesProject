from __future__ import annotations

import uuid
import datetime as dt
from typing import Any

from pydantic import BaseModel, Field


class AuthTelegramRequest(BaseModel):
    initData: str = Field(min_length=1)


class UserOut(BaseModel):
    id: uuid.UUID
    telegram_user_id: int
    username: str | None
    first_name: str | None
    last_name: str | None
    is_admin: bool


class AuthTelegramResponse(BaseModel):
    token: str
    user: UserOut
    credits: int


class MeResponse(BaseModel):
    user: UserOut
    credits: int


class CreateGenerationRequest(BaseModel):
    prompt: str = Field(min_length=1, max_length=4000)
    params: dict[str, Any] = Field(default_factory=dict)


class GenerationJobOut(BaseModel):
    id: uuid.UUID
    status: str
    prompt: str
    params: dict[str, Any]
    result_files: list[str]
    error_text: str | None
    created_at: dt.datetime | None = None


class CreateGenerationResponse(BaseModel):
    job: GenerationJobOut
    credits: int


class CreateInvoiceRequest(BaseModel):
    package_id: uuid.UUID


class CreateInvoiceResponse(BaseModel):
    invoice_id: str
    pay_url: str


class PackageOut(BaseModel):
    id: uuid.UUID
    title: str
    price_usd: float
    credits: int
    is_active: bool
    sort_order: int


class PlanOut(BaseModel):
    id: uuid.UUID
    title: str
    price_usd: float
    credits_per_period: int
    period_days: int
    is_active: bool
    sort_order: int


class UpsertPackageRequest(BaseModel):
    title: str
    price_usd: float
    credits: int
    is_active: bool = True
    sort_order: int = 0


class UpsertPlanRequest(BaseModel):
    title: str
    price_usd: float
    credits_per_period: int
    period_days: int = 30
    is_active: bool = True
    sort_order: int = 0


class AdminStatsResponse(BaseModel):
    users: int
    jobs: int
    revenue_usd: float


class AdminJobOut(BaseModel):
    id: uuid.UUID
    user_id: uuid.UUID
    status: str
    prompt: str
    error_text: str | None
    created_at: dt.datetime | None = None


class AdminLookupUserOut(BaseModel):
    id: uuid.UUID
    telegram_user_id: int
    username: str | None
    first_name: str | None
    last_name: str | None


class AdminUserLookupResponse(BaseModel):
    candidates: list[AdminLookupUserOut]


class AdminTopupRequest(BaseModel):
    user_id: uuid.UUID
    delta_credits: int = Field(gt=0, le=1_000_000)
    source_username: str | None = Field(default=None, max_length=128)
    comment: str | None = Field(default=None, max_length=500)


class AdminTopupResponse(BaseModel):
    user: AdminLookupUserOut
    delta_credits: int
    balance_after: int


class NewsOut(BaseModel):
    id: uuid.UUID
    title: str
    teaser: str
    body: str
    cover_path: str | None
    is_published: bool = False
    published_at: dt.datetime | None = None


class UpsertNewsRequest(BaseModel):
    title: str
    teaser: str = ""
    body: str = ""
    cover_path: str | None = None
    is_published: bool = False

