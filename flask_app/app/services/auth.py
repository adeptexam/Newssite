import secrets
from datetime import datetime, timedelta, timezone

from flask import current_app, request
from werkzeug.security import check_password_hash, generate_password_hash

from ..extensions import db
from ..models import AuthAttempt, PasswordReset, User

LIMITS = {
    "signin": {"ip": (5, 60), "email": (10, 900)},
    "signup": {"ip": (3, 3600), "email": (3, 3600)},
    "reset": {"ip": (3, 3600), "email": (3, 3600)},
}


def client_ip() -> str:
    forwarded = request.headers.get("X-Forwarded-For", "")
    if forwarded:
        return forwarded.split(",")[0].strip()
    return request.remote_addr or "unknown"


def _bump(bucket: str, limit: int, window: int) -> bool:
    """Return True when the bucket is still inside its budget."""
    now = datetime.now(timezone.utc)
    row = AuthAttempt.query.filter_by(bucket=bucket).first()
    if not row or (now - (row.window_start.replace(tzinfo=timezone.utc) if row.window_start.tzinfo is None else row.window_start)).total_seconds() >= window:
        if not row:
            row = AuthAttempt(bucket=bucket, count=0, window_start=now)
            db.session.add(row)
        row.count = 0
        row.window_start = now
    if row.count >= limit:
        db.session.commit()
        return False
    row.count += 1
    db.session.commit()
    return True


def within_limit(action: str, email: str = "") -> bool:
    rules = LIMITS[action]
    ip_ok = _bump(f"{action}:ip:{client_ip()}", *rules["ip"])
    email_ok = True
    if email:
        email_ok = _bump(f"{action}:email:{email.lower()}", *rules["email"])
    return ip_ok and email_ok


def hash_password(password: str) -> str:
    return generate_password_hash(password)


def verify_password(user: User, password: str) -> bool:
    if not user or not user.password_hash:
        return False
    return check_password_hash(user.password_hash, password)


def issue_reset(email: str) -> str | None:
    user = User.query.filter(db.func.lower(User.email) == email.lower()).first()
    token = secrets.token_urlsafe(24)
    # Always store a token only when the account exists, but the caller shows the same message either way.
    if not user:
        return None
    PasswordReset.query.filter_by(email=user.email, used=False).delete()
    db.session.add(PasswordReset(email=user.email, token=token))
    db.session.commit()
    current_app.logger.info("password reset for %s token=%s", user.email, token)
    return token


def consume_reset(token: str, password: str) -> bool:
    row = PasswordReset.query.filter_by(token=token, used=False).first()
    if not row:
        return False
    created = row.created_at
    if created and created.tzinfo is None:
        created = created.replace(tzinfo=timezone.utc)
    if created and datetime.now(timezone.utc) - created > timedelta(hours=2):
        return False
    user = User.query.filter(db.func.lower(User.email) == row.email.lower()).first()
    if not user:
        return False
    user.password_hash = hash_password(password)
    row.used = True
    db.session.commit()
    return True
