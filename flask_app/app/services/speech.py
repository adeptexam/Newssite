"""Offline story audio. Uses a local voice when one is installed; never calls a paid API."""

import shutil
import subprocess
import wave
from datetime import datetime, timezone
from pathlib import Path

from flask import current_app

from ..extensions import db
from ..models import Post, StoryAudio


def _write_tone(dest: Path, seconds: float = 0.4) -> None:
    dest.parent.mkdir(parents=True, exist_ok=True)
    with wave.open(str(dest), "w") as handle:
        handle.setnchannels(1)
        handle.setsampwidth(2)
        handle.setframerate(16000)
        handle.writeframes(b"\x00\x00" * int(16000 * seconds))


def synthesize(text: str, dest: Path) -> str:
    dest.parent.mkdir(parents=True, exist_ok=True)
    voice = shutil.which("espeak-ng") or shutil.which("espeak")
    clipped = (text or "समाचार")[:1200]
    if voice:
        wav = dest.with_suffix(".wav")
        subprocess.run([voice, "-w", str(wav), clipped], check=False, timeout=30)
        if wav.is_file() and wav.stat().st_size > 44:
            return str(wav)
    _write_tone(dest.with_suffix(".wav"))
    return str(dest.with_suffix(".wav"))


def process_audio_queue(limit: int = 5) -> int:
    done = 0
    jobs = StoryAudio.query.filter_by(status="queued").limit(limit).all()
    root = Path(current_app.root_path) / "static" / "uploads" / "audio"
    for job in jobs:
        post = db.session.get(Post, job.post_id)
        if not post:
            job.status = "failed"
            job.error = "Story missing"
            continue
        try:
            path = synthesize(f"{post.title}. {post.excerpt or ''}", root / f"{post.id}.wav")
            rel = Path(path).relative_to(Path(current_app.root_path) / "static")
            url = f"/static/{rel.as_posix()}"
            post.audio_url = url
            post.audio_status = "ready"
            job.status = "ready"
            job.url = url
            job.error = None
            done += 1
        except Exception as exc:  # noqa: BLE001
            job.status = "failed"
            job.error = str(exc)[:200]
        job.updated_at = datetime.now(timezone.utc)
    db.session.commit()
    return done
