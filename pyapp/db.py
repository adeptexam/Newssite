"""Open the newsroom SQLite database and make sure its tables exist."""

from __future__ import annotations

import os
import sqlite3
from pathlib import Path

from pyapp.schema import create_sql, load_tables
from pyapp.seed import seed

ROOT = Path(__file__).resolve().parents[1]
DEFAULT_PATH = ROOT / "data" / "newssite.sqlite"


def connect() -> sqlite3.Connection:
    path = Path(os.environ.get("SQLITE_PATH", DEFAULT_PATH))
    path.parent.mkdir(parents=True, exist_ok=True)
    conn = sqlite3.connect(path, check_same_thread=False)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA foreign_keys = ON")
    tables = load_tables()
    conn.executescript(create_sql(tables))
    seed(conn)
    return conn
