"""Environment configuration for the Flask + Supabase backend."""

from __future__ import annotations

import os
from dataclasses import dataclass
from pathlib import Path

from dotenv import load_dotenv


def _load_env_files() -> None:
    backend_dir = Path(__file__).resolve().parent.parent
    project_root = backend_dir.parent
    # Load root .env first, then allow backend/.env to override.
    load_dotenv(project_root / ".env", override=False)
    load_dotenv(backend_dir / ".env", override=True)


@dataclass(frozen=True)
class Settings:
    supabase_url: str
    supabase_anon_key: str
    supabase_service_role_key: str
    cors_origins: list[str]
    port: int
    debug: bool
    backup_dir: str = ""
    backup_interval_days: int = 7
    backup_retention_count: int = 12
    auto_backup_enabled: bool = True

    @property
    def has_supabase(self) -> bool:
        return bool(self.supabase_url and self.supabase_anon_key)

    @property
    def has_service_role(self) -> bool:
        return bool(self.supabase_url and self.supabase_service_role_key)


def load_settings() -> Settings:
    _load_env_files()
    url = (
        os.getenv("SUPABASE_URL")
        or os.getenv("VITE_SUPABASE_URL")
        or ""
    ).strip().rstrip("/")
    anon_key = (
        os.getenv("SUPABASE_PUBLISHABLE_KEY")
        or os.getenv("SUPABASE_ANON_KEY")
        or os.getenv("VITE_SUPABASE_PUBLISHABLE_KEY")
        or ""
    ).strip()
    service_key = (os.getenv("SUPABASE_SERVICE_ROLE_KEY") or "").strip()
    raw_origins = os.getenv(
        "CORS_ORIGINS",
        "http://localhost:8080,http://127.0.0.1:8080,http://localhost:5173",
    )
    cors_origins = [o.strip() for o in raw_origins.split(",") if o.strip()]
    port = int(os.getenv("PORT", "5000"))
    debug = os.getenv("FLASK_DEBUG", "false").lower() in {"1", "true", "yes"}
    backend_dir = Path(__file__).resolve().parent.parent
    backup_dir = (os.getenv("BACKUP_DIR") or str(backend_dir / "backups")).strip()
    backup_interval_days = max(1, int(os.getenv("BACKUP_INTERVAL_DAYS", "7")))
    backup_retention_count = max(1, int(os.getenv("BACKUP_RETENTION_COUNT", "12")))
    auto_backup_enabled = os.getenv("ENABLE_AUTO_BACKUP", "true").lower() in {"1", "true", "yes"}
    return Settings(
        supabase_url=url,
        supabase_anon_key=anon_key,
        supabase_service_role_key=service_key,
        cors_origins=cors_origins,
        port=port,
        debug=debug,
        backup_dir=backup_dir,
        backup_interval_days=backup_interval_days,
        backup_retention_count=backup_retention_count,
        auto_backup_enabled=auto_backup_enabled,
    )
