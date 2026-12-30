"""Tests for the Flask + Swagger + Supabase parity backend."""

from __future__ import annotations

import os
import sqlite3
import sys
import time
from pathlib import Path

import pytest

BACKEND_DIR = Path(__file__).resolve().parent.parent
if str(BACKEND_DIR) not in sys.path:
    sys.path.insert(0, str(BACKEND_DIR))

from app import create_app  # noqa: E402
from app.backup import should_run_backup  # noqa: E402
from app.config import Settings  # noqa: E402
from app.security import is_public_http_url, sha256_hex  # noqa: E402
from app.supabase_client import SupabaseClient  # noqa: E402


class FakeSupabase(SupabaseClient):
    def __init__(self) -> None:
        super().__init__(
            url="https://example.supabase.co",
            anon_key="sb_publishable_test",
            service_role_key="sb_secret_test",
        )
        self.rpc_calls: list[tuple[str, dict]] = []
        self.deleted_calls: list[tuple[str, dict]] = []
        self.rate_limit_allow = True
        self.account_status = "active"
        self.user_roles = [{"role": "superadmin"}]

    def select(self, table: str, **kwargs):
        if table == "categories":
            return [{"id": "cat-1", "name": "National", "name_np": "राष्ट्रिय", "slug": "national", "sort_order": 1}]
        if table == "posts":
            return [{"id": "post-1", "title": "Sample", "slug": "sample", "status": "published"}]
        if table == "ads":
            return [{"id": "ad-1", "name": "Header", "slot": "header", "is_active": True}]
        if table == "job_tokens":
            return [{"token": "secret-job-token"}]
        if table == "user_roles":
            return self.user_roles
        if table == "user_account_status":
            return [{"status": self.account_status}]
        if table in {"guest_post_feelings", "reader_feelings"}:
            return [{"feeling": "happy"}]
        if table in {"web_stories", "site_pages", "category_follows", "post_reactions", "post_feelings"}:
            return [{"id": "33333333-3333-3333-3333-333333333333"}]
        return []

    def insert(self, table: str, payload, **kwargs):
        return [{"id": "33333333-3333-3333-3333-333333333333", **(payload if isinstance(payload, dict) else {})}]

    def upsert(self, table: str, payload, **kwargs):
        return [{"id": "33333333-3333-3333-3333-333333333333", **(payload if isinstance(payload, dict) else {})}]

    def update(self, table: str, filters: dict, payload: dict, **kwargs):
        if any("missing" in str(v) or "00000000" in str(v) for v in filters.values()):
            return []
        return [{"id": "33333333-3333-3333-3333-333333333333", **payload}]

    def delete(self, table: str, filters: dict, **kwargs):
        self.deleted_calls.append((table, filters))
        if any("00000000" in str(v) for v in filters.values()):
            return []
        return [{"id": "33333333-3333-3333-3333-333333333333"}]

    def storage_list(self, bucket: str, prefix: str = "", **kwargs):
        return [{"name": "avatar.webp"}]

    def storage_remove(self, bucket: str, paths: list[str], **kwargs):
        return []

    def rpc(self, fn_name: str, args=None, **kwargs):
        self.rpc_calls.append((fn_name, args or {}))
        if fn_name == "hit_rate_limit":
            return self.rate_limit_allow
        if fn_name == "author_profile":
            return [{"id": "auth-1", "username": "Reporter"}]
        if fn_name in {"is_staff", "has_role", "has_permission"}:
            return True
        return None

    def auth_user(self, bearer_token: str):
        return {"id": "11111111-1111-1111-1111-111111111111", "email": "user@example.com"}

    def auth_sign_in_password(self, email: str, password: str):
        return {"access_token": "tok", "refresh_token": "ref", "user": {"id": "111"}}

    def auth_recover(self, email: str, redirect_to=None):
        return {}

    def auth_exchange_pkce_code(self, auth_code: str, code_verifier: str):
        return {
            "access_token": "google-tok",
            "refresh_token": "google-ref",
            "user": {"id": "11111111-1111-1111-1111-111111111111", "email": "g@example.com"},
        }

    def auth_sign_in_id_token(self, provider: str, id_token: str, access_token=None):
        return {
            "access_token": "id-tok",
            "refresh_token": "id-ref",
            "user": {"id": "11111111-1111-1111-1111-111111111111", "email": "g@example.com"},
        }

    def auth_refresh_token(self, refresh_token: str):
        return {"access_token": "new-tok", "refresh_token": "new-ref", "user": {"id": "111"}}

    def auth_sign_out(self, bearer_token: str):
        return None

    def auth_admin_delete_user(self, user_id: str):
        return None


@pytest.fixture()
def fake_sb():
    return FakeSupabase()


@pytest.fixture()
def client(fake_sb, tmp_path):
    settings = Settings(
        supabase_url="https://example.supabase.co",
        supabase_anon_key="sb_publishable_test",
        supabase_service_role_key="sb_secret_test",
        cors_origins=["*"],
        port=5000,
        debug=False,
        backup_dir=str(tmp_path / "backups"),
        backup_interval_days=7,
        backup_retention_count=12,
        auto_backup_enabled=False,
    )
    app = create_app(settings=settings, supabase_client=fake_sb)
    app.config["TESTING"] = True
    return app.test_client()


def test_root_and_health(client):
    res = client.get("/")
    assert res.status_code == 200
    assert res.get_json()["swagger_ui"] == "/apidocs/"

    health = client.get("/api/health")
    assert health.status_code == 200
    assert health.get_json()["ok"] is True
    assert health.get_json()["supabase"] == "connected"


def test_swagger_spec_contains_all_parity_routes(client):
    ui = client.get("/apidocs/")
    assert ui.status_code == 200

    spec = client.get("/apispec_1.json")
    assert spec.status_code == 200
    paths = spec.get_json()["paths"]
    for expected in (
        "/api/public/posts",
        "/api/public/posts/{post_id}/guest-react",
        "/api/public/fonts/{font_id}",
        "/api/auth/login",
        "/api/auth/delete-account",
        "/api/auth/profile/photo",
        "/api/ads/",
        "/api/ads/upload",
        "/api/admin/posts",
        "/api/admin/users/{user_id}/trash",
        "/api/admin/users/{user_id}/restore",
        "/api/admin/media/upload",
        "/api/jobs/story-audio/unqueue",
        "/api/jobs/fetch-url",
        "/api/jobs/cron/{job_name}",
    ):
        assert expected in paths


def test_auth_gateway_sha256_rate_limit_and_reset(client, fake_sb):
    res = client.post("/api/auth/login", json={"email": "Reader@Example.com", "password": "secretPassword1"})
    assert res.status_code == 200
    rate_calls = [args for fn, args in fake_sb.rpc_calls if fn == "hit_rate_limit"]
    assert len(rate_calls) == 2
    assert rate_calls[1]["_bucket"] == f"signin:email:{sha256_hex('reader@example.com')}"
    assert rate_calls[1]["_max"] == 10
    assert rate_calls[1]["_window_seconds"] == 900

    fake_sb.rate_limit_allow = False
    blocked = client.post("/api/auth/reset-password", json={"email": "reader@example.com"})
    assert blocked.status_code == 429


def test_guest_reaction_sets_httponly_cookie_and_hashes_visitor(client, fake_sb):
    post_id = "22222222-2222-2222-2222-222222222222"
    res = client.post(f"/api/public/posts/{post_id}/guest-react", json={"feeling": "happy"})
    assert res.status_code == 200
    assert res.get_json()["feeling"] == "happy"
    cookie_header = res.headers.get("Set-Cookie", "")
    assert "ronb_reader=" in cookie_header
    assert "HttpOnly" in cookie_header
    guest_calls = [args for fn, args in fake_sb.rpc_calls if fn == "react_guest_to_post"]
    assert len(guest_calls) == 1
    assert len(guest_calls[0]["_visitor_hash"]) == 64


def test_ssrf_guard_blocks_internal_hosts():
    assert is_public_http_url("https://example.com/feed.xml") is True
    assert is_public_http_url("http://127.0.0.1/admin") is False
    assert is_public_http_url("http://169.254.169.254/latest/meta-data/") is False
    assert is_public_http_url("http://localhost:5000/") is False
    assert is_public_http_url("http://192.168.1.1/") is False


def test_delete_account_requires_confirm_and_blocks_superadmin(client):
    headers = {"Authorization": "Bearer valid-token"}
    bad = client.post("/api/auth/delete-account", json={"confirm": "NO"}, headers=headers)
    assert bad.status_code == 400

    blocked = client.post("/api/auth/delete-account", json={"confirm": "DELETE"}, headers=headers)
    assert blocked.status_code == 403


def test_cron_job_token_verification(client):
    forbidden = client.post("/api/jobs/cron/import-news", headers={"x-job-token": "wrong"})
    assert forbidden.status_code == 403

    allowed = client.post("/api/jobs/cron/import-news", headers={"x-job-token": "secret-job-token"})
    assert allowed.status_code == 200
    assert allowed.get_json()["ok"] is True


def test_protected_routes_require_bearer_token(client):
    assert client.get("/api/auth/me").status_code == 401
    assert client.get("/api/admin/posts").status_code == 401
    assert client.get("/api/ads/all").status_code == 401
    assert client.get("/api/jobs/ai-keys").status_code == 401


def test_full_crud_and_validation(client):
    headers = {"Authorization": "Bearer valid-token"}
    valid_id = "33333333-3333-3333-3333-333333333333"
    missing_id = "00000000-0000-0000-0000-000000000000"

    # Public follows & reactions
    assert client.get("/api/public/categories/follows", headers=headers).status_code == 200
    assert client.get(f"/api/public/posts/{valid_id}/reactions").status_code == 200

    # Bulk posts & old drafts
    bulk = client.post("/api/admin/posts/bulk", json={"action": "publish", "ids": [valid_id]}, headers=headers)
    assert bulk.status_code == 200
    assert client.get("/api/admin/posts/old-drafts", headers=headers).status_code == 200
    assert client.delete("/api/admin/posts/old-drafts", json={"ids": [valid_id]}, headers=headers).status_code == 200

    # Media, web-stories, pages, appearance, roles CRUD + 404/400 checks
    assert client.post("/api/admin/media", json={"url": "https://img/a.webp"}, headers=headers).status_code == 201
    assert client.patch(f"/api/admin/media/{valid_id}", json={"alt_text": "News"}, headers=headers).status_code == 200
    assert client.patch("/api/admin/media/not-a-uuid", json={"alt_text": "News"}, headers=headers).status_code == 400
    assert client.patch(f"/api/admin/media/{missing_id}", json={"alt_text": "News"}, headers=headers).status_code == 404

    assert client.get(f"/api/admin/web-stories/{valid_id}", headers=headers).status_code == 200
    assert client.patch(f"/api/admin/web-stories/{valid_id}", json={"title": "Story"}, headers=headers).status_code == 200
    assert client.get(f"/api/admin/pages/{valid_id}", headers=headers).status_code == 200
    assert client.patch(f"/api/admin/pages/{valid_id}", json={"title": "About"}, headers=headers).status_code == 200

    assert client.get("/api/admin/appearance", headers=headers).status_code == 200
    assert client.post("/api/admin/appearance/templates", json={"name": "Main"}, headers=headers).status_code == 201
    assert client.patch(f"/api/admin/appearance/templates/{valid_id}", json={"name": "Updated"}, headers=headers).status_code == 200

    assert client.post("/api/admin/roles", json={"name": "copyeditor"}, headers=headers).status_code == 201
    assert client.put("/api/admin/roles/editor/permissions", json={"permissions": ["posts.edit"]}, headers=headers).status_code == 200

    # Jobs PATCH/PUT
    assert client.patch(f"/api/jobs/news-sources/{valid_id}", json={"is_active": False}, headers=headers).status_code == 200
    assert client.patch(f"/api/jobs/ai-keys/{valid_id}", json={"is_active": True}, headers=headers).status_code == 200
    assert client.put("/api/jobs/ai-usage/limits", json={"daily_limit": 100}, headers=headers).status_code == 200


def test_google_oauth_refresh_and_logout(client, fake_sb):
    start = client.get("/api/auth/oauth/google?redirect_to=http://localhost:8080/auth")
    assert start.status_code == 200
    url = start.get_json()["url"]
    assert "provider=google" in url
    assert "redirect_to=" in url

    cb_pkce = client.post(
        "/api/auth/oauth/google/callback",
        json={"auth_code": "code123", "code_verifier": "verifier123"},
    )
    assert cb_pkce.status_code == 200
    assert cb_pkce.get_json()["access_token"] == "google-tok"

    cb_id = client.post("/api/auth/oauth/google/callback", json={"id_token": "google-id-jwt"})
    assert cb_id.status_code == 200
    assert cb_id.get_json()["access_token"] == "id-tok"

    fake_sb.account_status = "trash"
    trashed = client.post("/api/auth/oauth/google/callback", json={"id_token": "google-id-jwt"})
    assert trashed.status_code == 403

    refreshed = client.post("/api/auth/refresh", json={"refresh_token": "google-ref"})
    assert refreshed.status_code == 200
    assert refreshed.get_json()["access_token"] == "new-tok"

    out = client.post("/api/auth/logout", headers={"Authorization": "Bearer google-tok"})
    assert out.status_code == 200
    assert out.get_json()["ok"] is True


def test_seven_day_sqlite_backup_and_admin_routes(client, tmp_path):
    headers = {"Authorization": "Bearer valid-token"}
    backup_dir = tmp_path / "backups"
    assert should_run_backup(backup_dir, interval_days=7) is True

    created = client.post("/api/admin/backups/run", headers=headers)
    assert created.status_code == 201
    payload = created.get_json()
    filename = payload["filename"]
    assert filename.startswith("backup_") and filename.endswith(".db")
    db_path = Path(payload["path"])
    assert db_path.is_file()

    # Verify SQLite .db contents
    conn = sqlite3.connect(str(db_path))
    try:
        tables = {r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'").fetchall()}
        assert "backup_metadata" in tables
        assert "posts" in tables
        assert "categories" in tables
        post_count = conn.execute("SELECT COUNT(*) FROM posts").fetchone()[0]
        assert post_count == 1
    finally:
        conn.close()

    # Just backed up -> should_run_backup is False until 7 days pass
    assert should_run_backup(backup_dir, interval_days=7) is False
    eight_days_ago = time.time() - (8 * 86400)
    os.utime(db_path, (eight_days_ago, eight_days_ago))
    assert should_run_backup(backup_dir, interval_days=7) is True

    listed = client.get("/api/admin/backups", headers=headers)
    assert listed.status_code == 200
    assert len(listed.get_json()["backups"]) == 1

    dl = client.get(f"/api/admin/backups/{filename}/download", headers=headers)
    assert dl.status_code == 200
    dl.close()

    deleted = client.delete(f"/api/admin/backups/{filename}", headers=headers)
    assert deleted.status_code == 200
    assert not db_path.exists()


def test_engagement_delete_and_reader_account_deletion(client, fake_sb):
    headers = {"Authorization": "Bearer valid-token"}
    valid_id = "33333333-3333-3333-3333-333333333333"
    missing_id = "00000000-0000-0000-0000-000000000000"

    # Engagement lookup & delete (authenticated + guest)
    assert client.get(f"/api/public/posts/{valid_id}/my-feeling", headers=headers).status_code == 200
    assert client.delete(f"/api/public/posts/{valid_id}/like", headers=headers).status_code == 200
    assert client.delete(f"/api/public/posts/{valid_id}/react", headers=headers).status_code == 200

    client.set_cookie("ronb_reader", valid_id)
    guest_del = client.delete(f"/api/public/posts/{valid_id}/react")
    assert guest_del.status_code == 200
    assert guest_del.get_json()["feeling"] is None

    assert client.delete(f"/api/public/comments/{valid_id}", headers=headers).status_code == 200
    assert client.delete(f"/api/public/comments/{missing_id}", headers=headers).status_code == 404
    assert client.delete(f"/api/public/comments/{valid_id}/vote", headers=headers).status_code == 200

    # Self-service account deletion for non-superadmin reader
    fake_sb.user_roles = [{"role": "user"}]
    fake_sb.deleted_calls.clear()
    res = client.post("/api/auth/delete-account", json={"confirm": "DELETE"}, headers=headers)
    assert res.status_code == 200
    assert res.get_json()["ok"] is True
    deleted_tables = {t for t, _ in fake_sb.deleted_calls}
    for expected in (
        "comment_votes",
        "reader_feelings",
        "post_reactions",
        "saved_searches",
        "category_follows",
        "user_custom_roles",
        "user_roles",
        "user_account_status",
        "profiles",
    ):
        assert expected in deleted_tables
