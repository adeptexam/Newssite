"""Local accounts and sessions. Passwords stay in SQLite, never in Supabase."""

from __future__ import annotations

import hashlib
import hmac
import json
import os
import sqlite3
import uuid
from base64 import urlsafe_b64encode
from datetime import datetime, timedelta, timezone

from pyapp.engine import now

SECRET = os.environ.get("LOCAL_AUTH_SECRET", "local-sqlite-auth")
SESSION_DAYS = 30


def hash_password(password: str, salt: str | None = None) -> str:
    salt = salt or uuid.uuid4().hex
    digest = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 120_000).hex()
    return f"{salt}${digest}"


def verify_password(password: str, stored: str) -> bool:
    salt, _, digest = stored.partition("$")
    if not digest:
        return False
    check = hashlib.pbkdf2_hmac("sha256", password.encode(), salt.encode(), 120_000).hex()
    return hmac.compare_digest(check, digest)


def _b64(raw: bytes) -> str:
    return urlsafe_b64encode(raw).rstrip(b"=").decode()


def issue_token(user_id: str, email: str) -> str:
    header = _b64(json.dumps({"alg": "HS256", "typ": "JWT"}, separators=(",", ":")).encode())
    payload = {
        "sub": user_id,
        "email": email,
        "exp": int((datetime.now(timezone.utc) + timedelta(days=SESSION_DAYS)).timestamp()),
    }
    body = _b64(json.dumps(payload, separators=(",", ":")).encode())
    sig = _b64(hmac.new(SECRET.encode(), f"{header}.{body}".encode(), hashlib.sha256).digest())
    return f"{header}.{body}.{sig}"


def read_token(token: str) -> dict | None:
    try:
        header, body, sig = token.split(".")
    except ValueError:
        return None
    expected = _b64(hmac.new(SECRET.encode(), f"{header}.{body}".encode(), hashlib.sha256).digest())
    if not hmac.compare_digest(expected, sig):
        return None
    pad = "=" * (-len(body) % 4)
    payload = json.loads(urlsafe_b64decode(body + pad))
    if int(payload.get("exp") or 0) < int(datetime.now(timezone.utc).timestamp()):
        return None
    return payload


def urlsafe_b64decode(raw: str) -> bytes:
    from base64 import urlsafe_b64decode as decode

    return decode(raw)


def create_user(conn: sqlite3.Connection, email: str, password: str, full_name: str, role: str = "user") -> str:
    email = email.strip().lower()
    user_id = str(uuid.uuid4())
    conn.execute(
        "INSERT INTO local_credentials (user_id, email, password_hash, banned) VALUES (?, ?, ?, 0)",
        (user_id, email, hash_password(password)),
    )
    stamp = now()
    conn.execute(
        "INSERT INTO profiles (id, email, full_name, created_at, updated_at) VALUES (?, ?, ?, ?, ?)",
        (user_id, email, full_name, stamp, stamp),
    )
    if role and role != "user":
        conn.execute(
            "INSERT INTO user_roles (id, user_id, role, created_at) VALUES (?, ?, ?, ?)",
            (str(uuid.uuid4()), user_id, role, stamp),
        )
    conn.commit()
    return user_id


def change_password(conn: sqlite3.Connection, user_id: str, current: str, new: str) -> str | None:
    row = conn.execute("SELECT password_hash FROM local_credentials WHERE user_id = ?", (user_id,)).fetchone()
    if not row or not verify_password(current or "", row["password_hash"]):
        return "current"
    if len(new) < 12 or len(new) > 72:
        return "weak"
    conn.execute(
        "UPDATE local_credentials SET password_hash = ? WHERE user_id = ?",
        (hash_password(new), user_id),
    )
    conn.commit()
    return None


def login(conn: sqlite3.Connection, email: str, password: str) -> dict | None:
    row = conn.execute(
        "SELECT user_id, password_hash, banned FROM local_credentials WHERE email = ?",
        (email.strip().lower(),),
    ).fetchone()
    if not row or row["banned"] or not verify_password(password, row["password_hash"]):
        return None
    profile = conn.execute("SELECT id, email, full_name FROM profiles WHERE id = ?", (row["user_id"],)).fetchone()
    token = issue_token(row["user_id"], profile["email"] or email)
    expires = (datetime.now(timezone.utc) + timedelta(days=SESSION_DAYS)).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    conn.execute(
        "INSERT OR REPLACE INTO local_sessions (token, user_id, expires_at) VALUES (?, ?, ?)",
        (token, row["user_id"], expires),
    )
    conn.commit()
    return {"access_token": token, "refresh_token": token, "user": user_payload(profile)}


def user_payload(profile) -> dict:
    return {
        "id": profile["id"],
        "email": profile["email"],
        "aud": "authenticated",
        "app_metadata": {},
        "user_metadata": {"full_name": profile["full_name"]},
    }


def user_from_token(conn: sqlite3.Connection, token: str) -> dict | None:
    payload = read_token(token)
    if not payload:
        return None
    session = conn.execute("SELECT user_id, expires_at FROM local_sessions WHERE token = ?", (token,)).fetchone()
    if not session:
        return None
    profile = conn.execute("SELECT id, email, full_name FROM profiles WHERE id = ?", (session["user_id"],)).fetchone()
    if not profile:
        return None
    cred = conn.execute("SELECT banned FROM local_credentials WHERE user_id = ?", (profile["id"],)).fetchone()
    if cred and cred["banned"]:
        return None
    return user_payload(profile)


def set_banned(conn: sqlite3.Connection, user_id: str, banned: bool) -> None:
    conn.execute("UPDATE local_credentials SET banned = ? WHERE user_id = ?", (1 if banned else 0, user_id))
    if banned:
        conn.execute("DELETE FROM local_sessions WHERE user_id = ?", (user_id,))
    conn.commit()


def delete_user(conn: sqlite3.Connection, user_id: str) -> None:
    conn.execute("DELETE FROM local_sessions WHERE user_id = ?", (user_id,))
    conn.execute("DELETE FROM local_credentials WHERE user_id = ?", (user_id,))
    conn.commit()
