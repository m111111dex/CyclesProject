from __future__ import annotations

from celery import Celery

from ..app.core.config import get_settings


settings = get_settings()

broker = settings.redis_url
backend = settings.redis_url
if settings.celery_always_eager:
    broker = "memory://"
    backend = "cache+memory://"

celery_app = Celery(
    "worker",
    broker=broker,
    backend=backend,
    include=["api.worker.tasks"],
)

celery_app.conf.update(
    task_serializer="json",
    accept_content=["json"],
    result_serializer="json",
    timezone="UTC",
    enable_utc=True,
    task_always_eager=settings.celery_always_eager,
    task_eager_propagates=True,
)

