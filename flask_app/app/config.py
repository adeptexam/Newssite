import os
from pathlib import Path

ROOT = Path(__file__).resolve().parent.parent


class Config:
    SECRET_KEY = os.environ.get("SECRET_KEY", "dev-ronb-secret-change-me")
    SQLALCHEMY_DATABASE_URI = os.environ.get(
        "DATABASE_URL", f"sqlite:///{ROOT / 'instance' / 'news.db'}"
    )
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    JSON_AS_ASCII = False
    MAX_CONTENT_LENGTH = 8 * 1024 * 1024
    SEED_ON_START = os.environ.get("SEED_ON_START", "1") == "1"
    AUTH_AUTO_CONFIRM = os.environ.get("AUTH_AUTO_CONFIRM", "1") == "1"
    ADMIN_EMAIL = os.environ.get("ADMIN_EMAIL", "newsroom@ronbupdate.local")
    ADMIN_PASSWORD = os.environ.get("ADMIN_PASSWORD", "Newsroom!2026")
    ADMIN_NAME = os.environ.get("ADMIN_NAME", "RONB Newsroom")
    NEWS_IMPORT_TOKEN = os.environ.get("NEWS_IMPORT_TOKEN", "dev-news-import-token")
    SCHEDULED_EXTRAS_TOKEN = os.environ.get("SCHEDULED_EXTRAS_TOKEN", "dev-scheduled-extras-token")
    GOOGLE_CLIENT_ID = os.environ.get("GOOGLE_CLIENT_ID", "")
    GOOGLE_CLIENT_SECRET = os.environ.get("GOOGLE_CLIENT_SECRET", "")
    SITE_BASE_URL = os.environ.get("SITE_BASE_URL", "")
    SNAPSHOT_PATH = os.environ.get("SNAPSHOT_PATH", str(ROOT / "data" / "snapshot.json.gz"))


class TestConfig(Config):
    TESTING = True
    SECRET_KEY = "test-secret"
    SQLALCHEMY_DATABASE_URI = "sqlite://"
    SEED_ON_START = False
    AUTH_AUTO_CONFIRM = True
    NEWS_IMPORT_TOKEN = "test-import-token"
    SCHEDULED_EXTRAS_TOKEN = "test-extras-token"
    WTF_CSRF_ENABLED = False
