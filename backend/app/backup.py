"""Automatic 7-day SQLite (.db) backup engine and scheduler for Supabase tables."""

from __future__ import annotations

import hashlib
import json
import logging
import os
import re
import sqlite3
import threading
import time
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Any

from flask import Flask

from .config import Settings
from .supabase_client import SupabaseClient, SupabaseError

logger = logging.getLogger(__name__)

BACKUP_TABLES: tuple[str, ...] = (
    "categories",
    "posts",
    "profiles",
    "user_roles",
    "custom_roles",
    "role_permissions",
    "user_custom_roles",
    "user_account_status",
    "site_pages",
    "site_settings",
    "homepage_sections",
    "web_stories",
    "ads",
    "ad_events",
    "post_comments",
    "post_corrections",
    "post_revisions",
    "post_author_history",
    "media_assets",
    "news_sources",
    "appearance_templates",
    "appearance_rules",
    "saved_searches",
    "category_follows",
    "audit_logs",
    "story_audio_queue",
    "tts_usage",
    "ai_usage_daily",
    "ai_usage_limits",
)

_SAFE_BACKUP_NAME_RE = re.compile(r"^backup_\d{8}_\d{6}\.db$")
_SCHEDULER_LOCK = threading.Lock()
_CHECK_INTERVAL_SECONDS = 12 * 3600  # Check every 12 hours if 7-day backup is due


def _backup_files(backup_dir: Path) -> list[Path]:
    if not backup_dir.exists():
        return []
    files = [p for p in backup_dir.iterdir() if p.is_file() and _SAFE_BACKUP_NAME_RE.match(p.name)]
    return sorted(files, key=lambda p: p.stat().st_mtime, reverse=True)


def list_backups(backup_dir: str | Path, interval_days: int = 7) -> dict[str, Any]:
    root = Path(backup_dir)
    files = _backup_files(root)
    items = []
    for p in files:
        st = p.stat()
        items.append({
            "filename": p.name,
            "size_bytes": st.st_size,
            "created_at": datetime.fromtimestamp(st.st_mtime, tz=timezone.utc).isoformat(),
        })
    next_due = None
    if files:
        last_dt = datetime.fromtimestamp(files[0].stat().st_mtime, tz=timezone.utc)
        next_due = (last_dt + timedelta(days=interval_days)).isoformat()
    return {
        "backup_dir": str(root),
        "interval_days": interval_days,
        "backups": items,
        "next_scheduled_at": next_due,
    }


def should_run_backup(backup_dir: str | Path, interval_days: int = 7, now_ts: float | None = None) -> bool:
    files = _backup_files(Path(backup_dir))
    if not files:
        return True
    now = now_ts if now_ts is not None else time.time()
    age_seconds = now - files[0].stat().st_mtime
    return age_seconds >= interval_days * 86400


def _fetch_all_rows(sb: SupabaseClient, table: str, use_service_role: bool) -> list[dict[str, Any]]:
    rows: list[dict[str, Any]] = []
    page_size = 500
    offset = 0
    while True:
        chunk = sb.select(
            table,
            select="*",
            limit=page_size,
            offset=offset,
            use_service_role=use_service_role,
        )
        rows.extend(chunk)
        if len(chunk) < page_size:
            break
        offset += page_size
    return rows


def create_sqlite_backup(sb: SupabaseClient, settings: Settings) -> dict[str, Any]:
    """Create an atomic duplicate SQLite (.db) snapshot of Supabase tables."""
    root = Path(settings.backup_dir)
    root.mkdir(parents=True, exist_ok=True)
    ts = datetime.now(timezone.utc).strftime("%Y%m%d_%H%M%S")
    final_path = root / f"backup_{ts}.db"
    tmp_path = root / f"backup_{ts}.db.tmp"
    use_service = settings.has_service_role

    table_counts: dict[str, int] = {}
    skipped_tables: dict[str, str] = {}

    if tmp_path.exists():
        tmp_path.unlink()

    conn = sqlite3.connect(str(tmp_path))
    try:
        cur = conn.cursor()
        cur.execute(
            """
            CREATE TABLE backup_metadata (
                key TEXT PRIMARY KEY,
                value TEXT NOT NULL
            )
            """
        )
        for table in BACKUP_TABLES:
            try:
                rows = _fetch_all_rows(sb, table, use_service)
            except SupabaseError as exc:
                skipped_tables[table] = exc.message
                continue

            cur.execute(
                f"""
                CREATE TABLE "{table}" (
                    row_index INTEGER PRIMARY KEY,
                    row_id TEXT,
                    data_json TEXT NOT NULL
                )
                """
            )
            for idx, row in enumerate(rows):
                row_id = str(row.get("id") or row.get("key") or row.get("user_id") or idx)
                cur.execute(
                    f'INSERT INTO "{table}" (row_index, row_id, data_json) VALUES (?, ?, ?)',
                    (idx, row_id, json.dumps(row, ensure_ascii=False)),
                )
            table_counts[table] = len(rows)

        meta = {
            "created_at": datetime.now(timezone.utc).isoformat(),
            "supabase_url": settings.supabase_url,
            "service_role_used": use_service,
            "table_counts": table_counts,
            "skipped_tables": skipped_tables,
        }
        for k, v in meta.items():
            cur.execute(
                "INSERT INTO backup_metadata (key, value) VALUES (?, ?)",
                (k, json.dumps(v, ensure_ascii=False) if isinstance(v, (dict, list, bool)) else str(v)),
            )
        conn.commit()
    finally:
        conn.close()

    os.replace(tmp_path, final_path)

    # Prune backups older than retention count
    for old_file in _backup_files(root)[settings.backup_retention_count :]:
        try:
            old_file.unlink()
        except OSError:
            pass

    sha256 = hashlib.sha256(final_path.read_bytes()).hexdigest()
    return {
        "filename": final_path.name,
        "path": str(final_path),
        "size_bytes": final_path.stat().st_size,
        "sha256": sha256,
        "table_counts": table_counts,
        "skipped_tables": skipped_tables,
        "created_at": datetime.now(timezone.utc).isoformat(),
    }


def resolve_backup_file(backup_dir: str | Path, filename: str) -> Path | None:
    if not _SAFE_BACKUP_NAME_RE.match(filename):
        return None
    target = Path(backup_dir) / filename
    return target if target.is_file() else None


def start_backup_scheduler(app: Flask) -> None:
    """Start daemon thread that creates a duplicate .db backup every 7 days."""
    if app.extensions.get("backup_scheduler_started"):
        return

    with _SCHEDULER_LOCK:
        if app.extensions.get("backup_scheduler_started"):
            return
        app.extensions["backup_scheduler_started"] = True

        def _loop() -> None:
            # Short initial delay so server startup completes immediately
            time.sleep(5)
            while True:
                try:
                    settings: Settings = app.extensions["settings"]
                    sb: SupabaseClient = app.extensions["supabase"]
                    if settings.has_supabase and should_run_backup(
                        settings.backup_dir, settings.backup_interval_days
                    ):
                        result = create_sqlite_backup(sb, settings)
                        logger.info("7-day automatic backup created: %s", result["filename"])
                except Exception as exc:
                    logger.warning("Automatic 7-day backup check failed: %s", exc)
                time.sleep(_CHECK_INTERVAL_SECONDS)

        thread = threading.Thread(target=_loop, name="supabase-7day-backup", daemon=True)
        thread.start()
