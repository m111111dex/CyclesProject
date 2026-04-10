from __future__ import annotations

import os

from dotenv import load_dotenv
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from .core.config import get_settings
from .routes_admin import router as admin_router
from .routes_auth import router as auth_router
from .routes_billing import router as billing_router
from .routes_generations import router as generations_router
from .routes_me import router as me_router
from .routes_news import router as news_router
from .routes_webhooks import router as webhooks_router


load_dotenv()

settings = get_settings()

app = FastAPI(title="Cycles API", version="0.1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"] ,
    allow_headers=["*"] ,
)

app.include_router(auth_router)
app.include_router(me_router)
app.include_router(generations_router)
app.include_router(billing_router)
app.include_router(news_router)
app.include_router(webhooks_router)
app.include_router(admin_router)

os.makedirs(settings.media_root, exist_ok=True)
app.mount("/media", StaticFiles(directory=settings.media_root), name="media")

