"""Security utilities: SHA-256 hashing, HIBP leaked-password check, SSRF guard, and job tokens."""

from __future__ import annotations

import hashlib
import hmac
import re
from urllib.parse import urljoin, urlparse

import httpx

from .supabase_client import SupabaseClient

# Exact rate-limit budgets from src/lib/edge/auth-gateway-limits.ts
AUTH_LIMITS: dict[str, dict[str, tuple[int, int]]] = {
    "signin": {"ip": (5, 60), "email": (10, 900)},
    "signup": {"ip": (3, 3600), "email": (3, 3600)},
    "reset": {"ip": (3, 3600), "email": (3, 3600)},
}

_BLOCKED_HOST_RE = re.compile(
    r"^(localhost|.*\.localhost|.*\.local|.*\.internal|metadata\.google\.internal)$",
    re.IGNORECASE,
)
_IPV4_RE = re.compile(r"^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$")


def sha256_hex(value: str) -> str:
    return hashlib.sha256(value.encode("utf-8")).hexdigest()


def is_pwned_password(password: str, timeout: float = 5.0) -> bool:
    """Have I Been Pwned k-anonymity check (only first 5 SHA-1 hex chars leave server)."""
    digest = hashlib.sha1(password.encode("utf-8")).hexdigest().upper()
    prefix, suffix = digest[:5], digest[5:]
    try:
        with httpx.Client(timeout=timeout) as client:
            res = client.get(
                f"https://api.pwnedpasswords.com/range/{prefix}",
                headers={"Add-Padding": "true"},
            )
        if res.status_code != 200:
            return False
        for line in res.text.splitlines():
            parts = line.strip().split(":")
            if len(parts) == 2 and parts[0] == suffix and int(parts[1]) > 0:
                return True
        return False
    except Exception:
        return False


def _is_private_ipv4(host: str) -> bool:
    m = _IPV4_RE.match(host)
    if not m:
        return False
    a, b = int(m.group(1)), int(m.group(2))
    return (
        a == 0
        or a == 10
        or a == 127
        or (a == 169 and b == 254)
        or (a == 172 and 16 <= b <= 31)
        or (a == 192 and b == 168)
        or (a == 100 and 64 <= b <= 127)
        or a >= 224
    )


def is_public_http_url(raw: str) -> bool:
    """Port of src/lib/safe-fetch.ts SSRF guard."""
    try:
        parsed = urlparse(raw)
    except Exception:
        return False
    if parsed.scheme not in {"http", "https"}:
        return False
    if parsed.username or parsed.password:
        return False
    if parsed.port is not None and parsed.port not in {80, 443}:
        return False
    host = (parsed.hostname or "").strip("[]").lower()
    if not host or _BLOCKED_HOST_RE.match(host) or _is_private_ipv4(host):
        return False
    if ":" in host:
        return False
    if host.isdigit() or host.lower().startswith("0x"):
        return False
    return True


def assert_public_http_url(raw: str) -> str:
    if not is_public_http_url(raw):
        raise ValueError("This address is not allowed")
    return raw


def safe_fetch(url: str, *, method: str = "GET", max_redirects: int = 3, timeout: float = 10.0) -> httpx.Response:
    """HTTP fetch that validates the URL and every redirect hop against SSRF."""
    current = assert_public_http_url(url)
    with httpx.Client(timeout=timeout, follow_redirects=False) as client:
        for _ in range(max_redirects + 1):
            res = client.request(method, current)
            if 300 <= res.status_code < 400 and res.headers.get("location"):
                current = assert_public_http_url(urljoin(current, res.headers["location"]))
                continue
            return res
    raise ValueError("Too many redirects")


def verify_job_token(sb: SupabaseClient, name: str, provided: str) -> bool:
    """Constant-time verification against Supabase job_tokens table."""
    if not provided:
        return False
    rows = sb.select(
        "job_tokens",
        select="token",
        filters={"name": f"eq.{name}"},
        limit=1,
        use_service_role=True,
    )
    if not rows:
        return False
    expected = rows[0].get("token") or ""
    if not expected:
        return False
    return hmac.compare_digest(provided, expected)
