from __future__ import annotations

import json
import os
import time
from dataclasses import dataclass

import httpx


def _replace_placeholders(obj, prompt: str):
    if isinstance(obj, dict):
        return {k: _replace_placeholders(v, prompt) for k, v in obj.items()}
    if isinstance(obj, list):
        return [_replace_placeholders(v, prompt) for v in obj]
    if isinstance(obj, str):
        return obj.replace("{{prompt}}", prompt)
    return obj


@dataclass(frozen=True)
class ComfyImageRef:
    filename: str
    subfolder: str
    type: str


@dataclass(frozen=True)
class ComfyResult:
    prompt_id: str
    images: list[ComfyImageRef]


async def submit_workflow(*, base_url: str, workflow_path: str, prompt: str) -> str:
    if not os.path.exists(workflow_path):
        raise RuntimeError(f"Workflow not found: {workflow_path}")
    with open(workflow_path, "r", encoding="utf-8") as f:
        workflow = json.load(f)
    workflow = _replace_placeholders(workflow, prompt)

    async with httpx.AsyncClient(timeout=60) as client:
        res = await client.post(f"{base_url}/prompt", json={"prompt": workflow})
        res.raise_for_status()
        data = res.json()
        pid = data.get("prompt_id")
        if not pid:
            raise RuntimeError("ComfyUI did not return prompt_id")
        return str(pid)


async def wait_result(*, base_url: str, prompt_id: str, timeout_seconds: int = 300) -> ComfyResult:
    started = time.time()
    async with httpx.AsyncClient(timeout=30) as client:
        while True:
            if time.time() - started > timeout_seconds:
                raise TimeoutError("ComfyUI generation timeout")
            res = await client.get(f"{base_url}/history/{prompt_id}")
            res.raise_for_status()
            hist = res.json() or {}
            record = hist.get(prompt_id)
            if record and record.get("outputs"):
                images: list[ComfyImageRef] = []
                outputs = record.get("outputs") or {}
                for out in outputs.values():
                    for img in out.get("images", []) or []:
                        images.append(
                            ComfyImageRef(
                                filename=str(img.get("filename")),
                                subfolder=str(img.get("subfolder") or ""),
                                type=str(img.get("type") or "output"),
                            )
                        )
                if images:
                    return ComfyResult(prompt_id=prompt_id, images=images)
            await asyncio_sleep(1.5)


async def asyncio_sleep(seconds: float):
    import asyncio

    await asyncio.sleep(seconds)


async def download_image(*, base_url: str, ref: ComfyImageRef) -> bytes:
    async with httpx.AsyncClient(timeout=60) as client:
        res = await client.get(
            f"{base_url}/view",
            params={"filename": ref.filename, "subfolder": ref.subfolder, "type": ref.type},
        )
        res.raise_for_status()
        return res.content

