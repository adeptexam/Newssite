"""HTTP API for the newsroom. The React app talks to this process instead of Supabase."""

from __future__ import annotations

import json
import mimetypes
import os
import sqlite3
import threading
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import parse_qs, unquote, urlparse

from pyapp.auth import change_password, create_user, delete_user, login, set_banned, user_from_token
from pyapp.db import ROOT, connect
from pyapp.engine import Engine, QueryError
from pyapp import rpc
from pyapp.schema import load_tables
from pyapp.seed import ADMIN_EMAIL
from pyapp.speech import plain, rank_article, summarize, synthesize

SERVICE_TOKEN = os.environ.get("LOCAL_SERVICE_TOKEN", "local-dev-service")
HOST = os.environ.get("LOCAL_API_HOST", "0.0.0.0")
PORT = int(os.environ.get("LOCAL_API_PORT", "8000"))
SITE = os.environ.get("SITE_URL", "http://127.0.0.1:8080").rstrip("/")
STORAGE = ROOT / "data" / "storage"

CONN = connect()
TABLES = load_tables()
ENGINE = Engine(CONN, TABLES)
DB_LOCK = threading.Lock()


def actor_for(headers) -> dict:
    service = headers.get("X-Local-Service")
    if service == SERVICE_TOKEN:
        return {"service": True, "user_id": None, "roles": ["superadmin"]}
    auth = headers.get("Authorization") or ""
    token = auth[7:] if auth.lower().startswith("bearer ") else ""
    if not token:
        return {"service": False, "user_id": None, "roles": []}
    user = user_from_token(CONN, token)
    if not user:
        return {"service": False, "user_id": None, "roles": []}
    roles = [r[0] for r in CONN.execute("SELECT role FROM user_roles WHERE user_id = ?", (user["id"],)).fetchall()]
    return {"service": False, "user_id": user["id"], "roles": roles, "user": user}


class Handler(BaseHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def log_message(self, fmt: str, *args) -> None:
        print(f"[pyapp] {self.address_string()} {fmt % args}")

    def _send(self, status: int, body, content_type: str = "application/json; charset=utf-8") -> None:
        if not isinstance(body, (bytes, bytearray)):
            body = json.dumps(body, ensure_ascii=False).encode()
        self.send_response(status)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(body)))
        self.send_header("Access-Control-Allow-Origin", "*")
        self.send_header("Access-Control-Allow-Headers", "authorization, content-type, x-local-service")
        self.send_header("Access-Control-Allow-Methods", "GET, POST, DELETE, OPTIONS")
        self.end_headers()
        self.wfile.write(body)

    def do_OPTIONS(self) -> None:
        self._send(204, b"")

    def do_GET(self) -> None:
        path = urlparse(self.path)
        if path.path == "/health":
            self._send(200, {"ok": True, "database": "sqlite", "admin": ADMIN_EMAIL})
            return
        if path.path.startswith("/media/"):
            self._media(path.path[len("/media/") :])
            return
        if path.path == "/auth/me":
            user = actor_for(self.headers).get("user")
            self._send(200 if user else 401, {"user": user})
            return
        if path.path == "/feeds":
            kind = (parse_qs(path.query).get("type") or ["rss"])[0]
            body, ctype = render_feed(kind)
            self._send(200, body.encode(), ctype)
            return
        if path.path.startswith("/storage/") and path.path.endswith("/list"):
            self._list_storage(path)
            return
        self._send(404, {"error": "Not found"})

    def do_POST(self) -> None:
        path = urlparse(self.path).path
        try:
            with DB_LOCK:
                if path == "/db/query":
                    self._query()
                    return
                if path == "/db/rpc":
                    self._rpc()
                    return
                if path == "/auth/gateway":
                    self._gateway()
                    return
                if path == "/auth/admin/users":
                    self._create_user()
                    return
                if path.startswith("/auth/admin/users/"):
                    self._patch_user(path.rsplit("/", 1)[-1])
                    return
                if path.startswith("/storage/") and path.endswith("/upload"):
                    self._upload(path.split("/")[2])
                    return
                if path.startswith("/storage/") and path.endswith("/remove"):
                    self._remove(path.split("/")[2])
                    return
                if path == "/auth/password":
                    self._password()
                    return
                if path == "/audio/article":
                    self._article_audio()
                    return
                if path == "/editorial/rank":
                    self._rank()
                    return
                self._send(404, {"error": "Not found"})
        except sqlite3.IntegrityError as exc:
            code = "23505" if "UNIQUE" in str(exc).upper() else "23503"
            self._send(409, {"data": None, "error": {"message": str(exc), "code": code}, "count": None})
        except QueryError as exc:
            self._send(400, {"data": None, "error": {"message": exc.message}, "count": None})
        except PermissionError as exc:
            self._send(403, {"data": None, "error": {"message": str(exc)}, "count": None})
        except Exception as exc:  # noqa: BLE001 — surface a message to the UI, keep the server up
            self._send(500, {"data": None, "error": {"message": str(exc)}, "count": None})

    def do_DELETE(self) -> None:
        path = urlparse(self.path).path
        if path.startswith("/auth/admin/users/"):
            actor = actor_for(self.headers)
            if not actor.get("service"):
                self._send(403, {"error": {"message": "Not allowed"}})
                return
            user_id = path.rsplit("/", 1)[-1]
            delete_user(CONN, user_id)
            self._send(200, {"data": {"user": None}, "error": None})
            return
        self._send(404, {"error": "Not found"})

    def _body(self) -> dict:
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length) if length else b"{}"
        if not raw:
            return {}
        ctype = self.headers.get("Content-Type") or ""
        if "application/json" in ctype:
            return json.loads(raw.decode() or "{}")
        return {"_raw": raw, "_type": ctype}

    def _query(self) -> None:
        body = self._body()
        result = ENGINE.execute(body, actor_for(self.headers))
        self._send(200, result)

    def _rpc(self) -> None:
        body = self._body()
        data = rpc.call(CONN, body.get("fn") or "", body.get("args") or {}, actor_for(self.headers))
        self._send(200, {"data": data, "error": None})

    def _newsroom(self) -> dict:
        actor = actor_for(self.headers)
        roles = set(actor.get("roles") or [])
        allowed = actor.get("service") or bool(roles & {"superadmin", "admin", "editor", "writer"})
        if not allowed:
            raise PermissionError("सम्पादकलाई मात्र अनुमति छ")
        return actor

    def _article_audio(self) -> None:
        self._newsroom()
        body = self._body()
        post_id = str(body.get("post_id") or "")
        row = CONN.execute("SELECT id, title, excerpt, content FROM posts WHERE id = ?", (post_id,)).fetchone()
        if not row:
            raise QueryError("समाचार भेटिएन")
        CONN.execute("UPDATE posts SET audio_status = 'processing' WHERE id = ?", (post_id,))
        CONN.commit()
        article = plain(row["content"] or "")
        summary = (row["excerpt"] or "").strip()
        if not summary and len(article) > 40:
            summary = summarize(article)
            CONN.execute("UPDATE posts SET excerpt = ? WHERE id = ?", (summary, post_id))
            CONN.commit()
        script = f"{row['title'] or ''}। {article}".strip()
        dest = STORAGE / "article-audio" / f"{post_id}.wav"
        seconds = synthesize(script, dest)
        url = f"http://127.0.0.1:{PORT}/media/article-audio/{post_id}.wav?"
        CONN.execute(
            "UPDATE posts SET audio_url = ?, audio_status = 'ready' WHERE id = ?",
            (url, post_id),
        )
        CONN.commit()
        self._send(200, {"audio_url": url, "summary": summary, "seconds": round(seconds)})

    def _rank(self) -> None:
        self._newsroom()
        body = self._body()
        text = str(body.get("text") or "")
        if len(plain(text)) < 80:
            raise QueryError("कम्तीमा केही अनुच्छेद लेख्नुहोस्")
        self._send(200, rank_article(text, str(body.get("title") or "")))

    def _password(self) -> None:
        actor = actor_for(self.headers)
        if not actor.get("user_id"):
            self._send(401, {"data": {"user": None}, "error": {"message": "Unauthorized", "code": "401"}})
            return
        body = self._body()
        reason = change_password(CONN, actor["user_id"], str(body.get("current_password") or ""), str(body.get("password") or ""))
        if reason == "weak":
            self._send(400, {"data": {"user": None}, "error": {"message": "Weak password", "code": "weak_password"}})
            return
        if reason:
            self._send(400, {"data": {"user": None}, "error": {"message": "Current password is wrong", "code": "invalid_password"}})
            return
        self._send(200, {"data": {"user": actor.get("user")}, "error": None})

    def _gateway(self) -> None:
        body = self._body()
        action = body.get("action")
        email = str(body.get("email") or "").strip().lower()
        password = str(body.get("password") or "")
        ip = (self.headers.get("X-Forwarded-For") or self.client_address[0] or "unknown").split(",")[0].strip()
        limits = {
            "signin": {"ip": (5, 60), "email": (10, 900)},
            "signup": {"ip": (3, 3600), "email": (3, 3600)},
            "reset": {"ip": (3, 3600), "email": (3, 3600)},
        }
        if action not in limits:
            self._send(400, {"error": "अमान्य अनुरोध"})
            return
        if "@" not in email or len(email) > 255:
            self._send(400, {"error": "सही इमेल राख्नुहोस्"})
            return
        if action != "reset" and not (6 <= len(password) <= 72):
            self._send(400, {"error": "पासवर्ड ६–७२ अक्षरको हुनुपर्छ"})
            return
        import hashlib

        for kind, value, (maximum, window) in (
            ("ip", ip, limits[action]["ip"]),
            ("email", email, limits[action]["email"]),
        ):
            bucket = f"{action}:{kind}:{hashlib.sha256(value.encode()).hexdigest()}"
            allowed = rpc.hit_rate_limit(CONN, {"_bucket": bucket, "_max": maximum, "_window_seconds": window}, {})
            if not allowed:
                self._send(429, {"error": "धेरै प्रयास भयो। केही समयपछि फेरि प्रयास गर्नुहोस्।"})
                return
        if action == "signin":
            session = login(CONN, email, password)
            if not session:
                self._send(401, {"error": "इमेल वा पासवर्ड मिलेन"})
                return
            self._send(200, {"access_token": session["access_token"], "refresh_token": session["refresh_token"]})
            return
        if action == "signup":
            exists = CONN.execute("SELECT 1 FROM local_credentials WHERE email = ?", (email,)).fetchone()
            if not exists:
                name = str(body.get("full_name") or "").strip()[:100] or email.split("@")[0]
                create_user(CONN, email, password, name, "user")
            self._send(200, {"ok": True})
            return
        self._send(200, {"ok": True})

    def _create_user(self) -> None:
        actor = actor_for(self.headers)
        if not actor.get("service"):
            self._send(403, {"error": {"message": "Not allowed"}})
            return
        body = self._body()
        try:
            user_id = create_user(
                CONN,
                str(body.get("email") or ""),
                str(body.get("password") or ""),
                str((body.get("user_metadata") or {}).get("full_name") or body.get("full_name") or ""),
                "user",
            )
        except Exception as exc:  # noqa: BLE001
            self._send(400, {"data": {"user": None}, "error": {"message": str(exc)}})
            return
        email = str(body.get("email") or "").strip().lower()
        self._send(200, {"data": {"user": {"id": user_id, "email": email}}, "error": None})

    def _patch_user(self, user_id: str) -> None:
        actor = actor_for(self.headers)
        if not actor.get("service"):
            self._send(403, {"error": {"message": "Not allowed"}})
            return
        body = self._body()
        ban = str(body.get("ban_duration") or "")
        set_banned(CONN, user_id, ban not in {"", "none"})
        self._send(200, {"data": {"user": {"id": user_id}}, "error": None})

    def _upload(self, bucket: str) -> None:
        actor = actor_for(self.headers)
        if not actor.get("user_id") and not actor.get("service"):
            self._send(401, {"data": None, "error": {"message": "Sign in required"}})
            return
        length = int(self.headers.get("Content-Length") or 0)
        raw = self.rfile.read(length)
        ctype = self.headers.get("Content-Type") or ""
        path, content, file_type = _parse_upload(raw, ctype)
        if not path:
            self._send(400, {"data": None, "error": {"message": "Missing path"}})
            return
        dest = _safe_path(bucket, path)
        dest.parent.mkdir(parents=True, exist_ok=True)
        dest.write_bytes(content)
        url = f"http://127.0.0.1:{PORT}/media/{bucket}/{path}?"
        self._send(200, {"data": {"path": path, "signedUrl": url.rstrip()}, "error": None, "content_type": file_type})

    def _remove(self, bucket: str) -> None:
        body = self._body()
        for rel in body.get("paths") or []:
            dest = _safe_path(bucket, rel)
            if dest.exists():
                dest.unlink()
        self._send(200, {"data": [], "error": None})

    def _list_storage(self, path) -> None:
        parts = path.path.split("/")
        bucket = parts[2] if len(parts) > 2 else ""
        prefix = (parse_qs(path.query).get("prefix") or [""])[0]
        folder = _safe_path(bucket, prefix or ".")
        names = []
        if folder.exists():
            for child in folder.iterdir():
                if child.is_file():
                    names.append({"name": child.name})
        self._send(200, {"data": names, "error": None})

    def _media(self, rel: str) -> None:
        bucket, _, rest = rel.partition("/")
        dest = _safe_path(bucket, rest)
        if not dest.is_file():
            self._send(404, b"Not found", "text/plain; charset=utf-8")
            return
        mime = mimetypes.guess_type(dest.name)[0] or "application/octet-stream"
        self._send(200, dest.read_bytes(), mime)


def _safe_path(bucket: str, rel: str) -> Path:
    bucket = bucket.replace("..", "")
    rel = unquote(rel).lstrip("/")
    if ".." in rel.split("/"):
        raise QueryError("Invalid path")
    return STORAGE / bucket / rel


def _parse_upload(raw: bytes, ctype: str) -> tuple[str, bytes, str]:
    if "multipart/form-data" not in ctype:
        return "", b"", ""
    boundary = ctype.split("boundary=")[-1].strip().strip('"')
    marker = ("--" + boundary).encode()
    path = ""
    content = b""
    file_type = "application/octet-stream"
    for chunk in raw.split(marker):
        if b"Content-Disposition" not in chunk:
            continue
        head, _, data = chunk.partition(b"\r\n\r\n")
        data = data.removesuffix(b"\r\n")
        header = head.decode(errors="replace")
        if 'name="path"' in header:
            path = data.decode().strip()
        elif 'name="file"' in header:
            content = data
            if "Content-Type:" in header:
                file_type = header.split("Content-Type:")[-1].strip()
    return path, content, file_type


def render_feed(kind: str) -> tuple[str, str]:
    if kind not in {"rss", "sitemap", "news"}:
        kind = "rss"
    rows = CONN.execute(
        """SELECT p.title, p.slug, p.excerpt, p.published_at, p.updated_at, c.name_np
           FROM posts p LEFT JOIN categories c ON c.id = p.category_id
           WHERE p.status = 'published' AND COALESCE(p.is_sample, 0) = 0
           ORDER BY p.published_at DESC LIMIT ?""",
        (5000 if kind != "rss" else 50,),
    ).fetchall()
    if kind == "news":
        from datetime import datetime, timedelta, timezone

        cutoff = (datetime.now(timezone.utc) - timedelta(days=2)).isoformat().replace("+00:00", "Z")
        rows = [r for r in rows if (r["published_at"] or "") >= cutoff][:1000]

    def esc(value: str) -> str:
        return (
            str(value)
            .replace("&", "&amp;")
            .replace("<", "&lt;")
            .replace(">", "&gt;")
            .replace('"', "&quot;")
            .replace("'", "&apos;")
        )

    if kind == "sitemap":
        cats = CONN.execute("SELECT slug FROM categories").fetchall()
        static = ["/", "/latest", "/search", "/about", "/contact", "/advertise", "/privacy", "/terms"]
        urls = [f"<url><loc>{SITE}{item}</loc></url>" for item in static]
        urls += [f"<url><loc>{SITE}/category/{r['slug']}</loc></url>" for r in cats]
        urls += [
            f"<url><loc>{SITE}/post/{r['slug']}</loc><lastmod>{r['updated_at'] or r['published_at']}</lastmod></url>"
            for r in rows
        ]
        body = (
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
            + "".join(urls)
            + "</urlset>"
        )
        return body, "application/xml; charset=utf-8"
    if kind == "news":
        urls = []
        for row in rows:
            urls.append(
                "<url><loc>"
                + f"{SITE}/post/{row['slug']}</loc><news:news><news:publication><news:name>RONB Update</news:name>"
                + f"<news:language>ne</news:language></news:publication><news:publication_date>{row['published_at']}</news:publication_date>"
                + f"<news:title>{esc(row['title'])}</news:title></news:news></url>"
            )
        body = (
            '<?xml version="1.0" encoding="UTF-8"?>\n'
            '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">'
            + "".join(urls)
            + "</urlset>"
        )
        return body, "application/xml; charset=utf-8"
    items = []
    for row in rows:
        link = f"{SITE}/post/{row['slug']}"
        items.append(
            f"<item><title>{esc(row['title'])}</title><link>{link}</link><guid isPermaLink=\"true\">{link}</guid>"
            + (f"<pubDate>{row['published_at']}</pubDate>" if row["published_at"] else "")
            + (f"<description>{esc(row['excerpt'])}</description>" if row["excerpt"] else "")
            + (f"<category>{esc(row['name_np'])}</category>" if row["name_np"] else "")
            + "</item>"
        )
    body = (
        '<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>RONB Update</title>'
        + f"<link>{SITE}</link><description>नेपालका ताजा समाचार</description><language>ne</language>"
        + "".join(items)
        + "</channel></rss>"
    )
    return body, "application/rss+xml; charset=utf-8"


def main() -> None:
    server = ThreadingHTTPServer((HOST, PORT), Handler)
    print(f"Newsroom SQLite API on http://{HOST}:{PORT}")
    server.serve_forever()


if __name__ == "__main__":
    main()
