from __future__ import annotations

import datetime as dt
import os
import shutil
import uuid

from .celery_app import celery_app
from sqlalchemy import select

from ..app.comfyui import download_image, submit_workflow, wait_result
from ..app.core.config import get_settings
from ..app.db import SessionLocal
from ..app.models import GenerationJob, User
from ..app.repos import add_ledger_entry
from ..app.telegram_bot import send_photo


@celery_app.task(name="worker.process_generation")
def process_generation(job_id: str):
    import asyncio

    settings = get_settings()
    db = SessionLocal()
    try:
        job_uuid = uuid.UUID(job_id)
        job = db.scalar(select(GenerationJob).where(GenerationJob.id == job_uuid))
        if not job:
            return
        if job.status in ("succeeded", "failed", "canceled"):
            return

        job.status = "running"
        job.updated_at = dt.datetime.now(dt.UTC)
        db.add(job)
        db.commit()

        user = db.scalar(select(User).where(User.id == job.user_id))
        if not user:
            raise RuntimeError("User not found")

        if settings.comfyui_stub:
            out_dir = os.path.join(settings.media_root, "generated", str(job.id))
            os.makedirs(out_dir, exist_ok=True)
            src = settings.comfyui_stub_source_image
            if not os.path.isabs(src):
                src = os.path.abspath(os.path.join(os.path.dirname(__file__), src))
            dst = os.path.join(out_dir, "result.png")
            shutil.copyfile(src, dst)
            job.result_files = [os.path.relpath(dst, settings.media_root).replace("\\", "/")]
            job.status = "succeeded"
            job.updated_at = dt.datetime.now(dt.UTC)
            db.add(job)
            db.commit()
            return

        async def run():
            prompt_id = await submit_workflow(
                base_url=settings.comfyui_base_url,
                workflow_path=settings.comfyui_workflow_path,
                prompt=job.prompt,
            )
            return await wait_result(base_url=settings.comfyui_base_url, prompt_id=prompt_id)

        result = asyncio.run(run())
        job.comfyui_prompt_id = result.prompt_id

        out_dir = os.path.join(settings.media_root, "generated", str(job.id))
        os.makedirs(out_dir, exist_ok=True)
        saved: list[str] = []

        async def fetch_all():
            files: list[str] = []
            for ref in result.images[:4]:
                content = await download_image(base_url=settings.comfyui_base_url, ref=ref)
                file_name = ref.filename or f"{uuid.uuid4()}.png"
                abs_path = os.path.join(out_dir, file_name)
                with open(abs_path, "wb") as f:
                    f.write(content)
                files.append(os.path.relpath(abs_path, settings.media_root).replace("\\", "/"))
            return files

        saved = asyncio.run(fetch_all())
        job.result_files = saved
        job.status = "succeeded"
        job.updated_at = dt.datetime.now(dt.UTC)
        db.add(job)
        db.commit()

        if saved:
            abs_first = os.path.join(settings.media_root, saved[0].replace("/", os.sep))
            msg_id = asyncio.run(
                send_photo(
                    bot_token=settings.telegram_bot_token,
                    chat_id=user.telegram_user_id,
                    file_path=abs_first,
                    caption="Генерация готова",
                )
            )
            if msg_id:
                job.telegram_message_id = int(msg_id)
                db.add(job)
                db.commit()
    except Exception as e:
        try:
            job_uuid = uuid.UUID(job_id)
        except Exception:
            return
        job = db.scalar(select(GenerationJob).where(GenerationJob.id == job_uuid))
        if job and job.status not in ("succeeded", "canceled"):
            job.status = "failed"
            job.error_text = str(e)
            job.updated_at = dt.datetime.now(dt.UTC)
            db.add(job)
            add_ledger_entry(
                db,
                user_id=job.user_id,
                delta=int(get_settings().generation_cost_credits),
                reason="generation_refund",
                idempotency_key=f"job:{job.id}:refund",
                meta={"job_id": str(job.id), "error": str(e)},
            )
            db.commit()
    finally:
        db.close()

