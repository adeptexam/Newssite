"""Authentication, rate-limited gateway, profile, photo upload, and account deletion routes."""

from __future__ import annotations

import re
import uuid

from flask import Blueprint, g, jsonify, redirect, request

from ..auth import get_supabase, require_auth
from ..security import AUTH_LIMITS, is_pwned_password, sha256_hex

auth_bp = Blueprint("auth", __name__, url_prefix="/api/auth")

_EMAIL_RE = re.compile(r"^\S+@\S+\.\S+$")
_MAX_PHOTO_BYTES = 5 * 1024 * 1024


def _client_ip() -> str:
    forwarded = request.headers.get("X-Forwarded-For", "")
    if forwarded:
        return forwarded.split(",")[0].strip() or "unknown"
    return request.remote_addr or "unknown"


def _enforce_gateway_limits(action: str, email: str) -> bool:
    sb = get_supabase()
    limits = AUTH_LIMITS[action]
    ip = _client_ip()
    for kind, value, (max_hits, window_sec) in (
        ("ip", ip, limits["ip"]),
        ("email", email, limits["email"]),
    ):
        bucket = f"{action}:{kind}:{sha256_hex(value)}"
        ok = sb.rpc(
            "hit_rate_limit",
            {"_bucket": bucket, "_max": max_hits, "_window_seconds": window_sec},
            use_service_role=True,
        )
        if not ok:
            return False
    return True


@auth_bp.post("/login")
def login():
    """
    Sign in with email and password (SHA-256 rate-limited via Supabase auth-gateway)
    ---
    tags:
      - Auth
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [email, password]
          properties:
            email:
              type: string
            password:
              type: string
    responses:
      200:
        description: Access and refresh tokens
      401:
        description: Invalid credentials
      429:
        description: Rate limit exceeded
    """
    body = request.get_json(silent=True) or {}
    email = str(body.get("email") or "").strip().lower()
    password = str(body.get("password") or "")
    if not _EMAIL_RE.match(email) or len(email) > 255:
        return jsonify({"error": "सही इमेल राख्नुहोस्"}), 400
    if not (6 <= len(password) <= 72):
        return jsonify({"error": "पासवर्ड ६–७२ अक्षरको हुनुपर्छ"}), 400
    if not _enforce_gateway_limits("signin", email):
        return jsonify({"error": "धेरै प्रयास भयो। केही समयपछि फेरि प्रयास गर्नुहोस्।"}), 429

    session = get_supabase().auth_sign_in_password(email, password)
    return jsonify({
        "access_token": session.get("access_token"),
        "refresh_token": session.get("refresh_token"),
        "user": session.get("user"),
    })


@auth_bp.post("/signup")
def signup():
    """
    Register a reader account (rate-limited + HIBP leaked-password check + enumeration-safe)
    ---
    tags:
      - Auth
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [email, password]
          properties:
            email:
              type: string
            password:
              type: string
            full_name:
              type: string
    responses:
      200:
        description: Signup processed (enumeration-safe)
      400:
        description: Invalid input or leaked password (code=pwned)
      429:
        description: Rate limit exceeded
    """
    body = request.get_json(silent=True) or {}
    email = str(body.get("email") or "").strip().lower()
    password = str(body.get("password") or "")
    if not _EMAIL_RE.match(email) or len(email) > 255:
        return jsonify({"error": "सही इमेल राख्नुहोस्"}), 400
    if not (6 <= len(password) <= 72):
        return jsonify({"error": "पासवर्ड ६–७२ अक्षरको हुनुपर्छ"}), 400
    if not _enforce_gateway_limits("signup", email):
        return jsonify({"error": "धेरै प्रयास भयो। केही समयपछि फेरि प्रयास गर्नुहोस्।"}), 429

    if is_pwned_password(password):
        return jsonify({
            "error": "यो पासवर्ड चुहिएको सूचीमा छ। अर्को बलियो पासवर्ड राख्नुहोस्।",
            "code": "pwned",
        }), 400

    full_name = str(body.get("full_name") or body.get("username") or "").strip()[:100] or email.split("@")[0]
    try:
        get_supabase().auth_sign_up(email, password, data={"full_name": full_name})
    except Exception:
        # Same answer for existing emails (no account enumeration).
        pass
    return jsonify({"ok": True})


@auth_bp.post("/reset-password")
def reset_password():
    """
    Request a password reset email (rate-limited + enumeration-safe)
    ---
    tags:
      - Auth
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [email]
          properties:
            email:
              type: string
            redirect_to:
              type: string
    responses:
      200:
        description: Reset processed (enumeration-safe)
      429:
        description: Rate limit exceeded
    """
    body = request.get_json(silent=True) or {}
    email = str(body.get("email") or "").strip().lower()
    if not _EMAIL_RE.match(email) or len(email) > 255:
        return jsonify({"error": "सही इमेल राख्नुहोस्"}), 400
    if not _enforce_gateway_limits("reset", email):
        return jsonify({"error": "धेरै प्रयास भयो। केही समयपछि फेरि प्रयास गर्नुहोस्।"}), 429

    try:
        get_supabase().auth_recover(email, redirect_to=body.get("redirect_to"))
    except Exception:
        pass
    return jsonify({"ok": True})


@auth_bp.get("/oauth/google")
def google_oauth_start():
    """
    Get or redirect to Supabase Google OAuth authorization URL
    ---
    tags:
      - Auth
    parameters:
      - name: redirect_to
        in: query
        type: string
      - name: code_challenge
        in: query
        type: string
      - name: code_challenge_method
        in: query
        type: string
        default: S256
      - name: redirect
        in: query
        type: boolean
        default: false
    responses:
      200:
        description: Google OAuth authorization URL
      302:
        description: Redirect to Google OAuth
    """
    sb = get_supabase()
    oauth_url = sb.auth_oauth_url(
        "google",
        redirect_to=request.args.get("redirect_to"),
        code_challenge=request.args.get("code_challenge"),
        code_challenge_method=request.args.get("code_challenge_method", "S256"),
    )
    if request.args.get("redirect") in {"true", "1"}:
        return redirect(oauth_url, code=302)
    return jsonify({"url": oauth_url, "provider": "google"})


@auth_bp.post("/oauth/google/callback")
def google_oauth_callback():
    """
    Exchange Google PKCE auth_code or Google ID token for a Supabase session
    ---
    tags:
      - Auth
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            auth_code:
              type: string
            code_verifier:
              type: string
            id_token:
              type: string
            access_token:
              type: string
    responses:
      200:
        description: Authenticated Supabase session
      400:
        description: Missing PKCE or ID token parameters
      403:
        description: Account is trashed/suspended
    """
    body = request.get_json(silent=True) or {}
    sb = get_supabase()
    if body.get("auth_code") and body.get("code_verifier"):
        session = sb.auth_exchange_pkce_code(str(body["auth_code"]), str(body["code_verifier"]))
    elif body.get("id_token"):
        session = sb.auth_sign_in_id_token(
            "google",
            str(body["id_token"]),
            access_token=body.get("access_token"),
        )
    else:
        return jsonify({"error": "Provide either (auth_code + code_verifier) or id_token."}), 400

    user = session.get("user") or {}
    access_token = session.get("access_token")
    user_id = user.get("id")
    if user_id and access_token:
        statuses = sb.select(
            "user_account_status",
            select="status",
            filters={"user_id": f"eq.{user_id}"},
            bearer_token=access_token,
        )
        if statuses and statuses[0].get("status") == "trash":
            try:
                sb.auth_sign_out(access_token)
            except Exception:
                pass
            return jsonify({"error": "यो खाता निष्क्रिय गरिएको छ।"}), 403

    return jsonify({
        "access_token": access_token,
        "refresh_token": session.get("refresh_token"),
        "user": user,
    })


@auth_bp.post("/refresh")
def refresh_session():
    """
    Refresh an expired Supabase access token
    ---
    tags:
      - Auth
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [refresh_token]
          properties:
            refresh_token:
              type: string
    responses:
      200:
        description: Refreshed tokens and user
    """
    body = request.get_json(silent=True) or {}
    token = str(body.get("refresh_token") or "").strip()
    if not token:
        return jsonify({"error": "refresh_token is required."}), 400
    session = get_supabase().auth_refresh_token(token)
    return jsonify({
        "access_token": session.get("access_token"),
        "refresh_token": session.get("refresh_token"),
        "user": session.get("user"),
    })


@auth_bp.post("/logout")
@require_auth
def logout():
    """
    Sign out and revoke the current Supabase session
    ---
    tags:
      - Auth
    security:
      - BearerAuth: []
    responses:
      200:
        description: Signed out
    """
    get_supabase().auth_sign_out(g.access_token)
    return jsonify({"ok": True})


@auth_bp.get("/me")
@require_auth
def get_me():
    """
    Get authenticated user, profile, roles, account status, and permissions
    ---
    tags:
      - Auth
    security:
      - BearerAuth: []
    responses:
      200:
        description: Current user profile, status, roles, and permissions
    """
    sb = get_supabase()
    user_id = g.user["id"]
    profiles = sb.select("profiles", select="*", filters={"id": f"eq.{user_id}"}, bearer_token=g.access_token)
    roles = sb.select("user_roles", select="role", filters={"user_id": f"eq.{user_id}"}, bearer_token=g.access_token)
    statuses = sb.select("user_account_status", select="status", filters={"user_id": f"eq.{user_id}"}, bearer_token=g.access_token)
    permissions = sb.rpc("my_permissions", bearer_token=g.access_token)
    return jsonify({
        "user": g.user,
        "profile": profiles[0] if profiles else None,
        "roles": [r["role"] for r in roles],
        "account_status": statuses[0]["status"] if statuses else "active",
        "permissions": permissions or [],
    })


@auth_bp.patch("/profile")
@require_auth
def update_profile():
    """
    Update authenticated user's profile fields (preserving avatar_url when omitted)
    ---
    tags:
      - Auth
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            full_name:
              type: string
            username:
              type: string
            bio:
              type: string
            phone:
              type: string
            avatar_url:
              type: string
            facebook_url:
              type: string
            twitter_url:
              type: string
            youtube_url:
              type: string
            website_url:
              type: string
    responses:
      200:
        description: Updated profile
    """
    body = request.get_json(silent=True) or {}
    allowed = {
        "full_name",
        "username",
        "bio",
        "phone",
        "avatar_url",
        "facebook_url",
        "twitter_url",
        "youtube_url",
        "website_url",
    }
    updates = {k: v for k, v in body.items() if k in allowed}
    if not updates:
        return jsonify({"error": "No valid profile fields provided."}), 400
    updated = get_supabase().update(
        "profiles",
        {"id": f"eq.{g.user['id']}"},
        updates,
        bearer_token=g.access_token,
    )
    return jsonify({"profile": updated[0] if isinstance(updated, list) and updated else updated})


@auth_bp.post("/profile/photo")
@require_auth
def upload_profile_photo():
    """
    Upload self-service profile photo to private bucket and return signed URL
    ---
    tags:
      - Auth
    security:
      - BearerAuth: []
    consumes:
      - multipart/form-data
    parameters:
      - name: file
        in: formData
        type: file
        required: true
    responses:
      200:
        description: Signed avatar URL
    """
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "Image file is required."}), 400
    ctype = (file.mimetype or "").lower()
    if not ctype.startswith("image/") or ctype == "image/svg+xml":
        return jsonify({"error": "Upload a valid raster image (SVG is not allowed)."}), 400
    data = file.read()
    if len(data) > _MAX_PHOTO_BYTES:
        return jsonify({"error": "Image must be 5 MB or smaller."}), 400

    ext = (file.filename or "webp").rsplit(".", 1)[-1].lower()
    ext = re.sub(r"[^a-z0-9]", "", ext) or "webp"
    path = f"{g.user['id']}/{uuid.uuid4()}.{ext}"
    sb = get_supabase()
    sb.storage_upload("profile-photos", path, data, content_type=ctype, bearer_token=g.access_token)
    signed_url = sb.storage_create_signed_url(
        "profile-photos", path, expires_in=60 * 60 * 24 * 365 * 10, bearer_token=g.access_token
    )
    return jsonify({"url": signed_url, "path": path})


def _perform_account_deletion() -> tuple[dict, int]:
    body = request.get_json(silent=True) or {}
    if body.get("confirm") != "DELETE":
        return {"error": "पुष्टि आवश्यक छ"}, 400

    sb = get_supabase()
    user_id = g.user["id"]
    roles = sb.select("user_roles", select="role", filters={"user_id": f"eq.{user_id}"}, use_service_role=True)
    if any(r.get("role") == "superadmin" for r in roles):
        return {"error": "सुपर एडमिन खाता यहाँबाट मेटाउन मिल्दैन"}, 403

    files = sb.storage_list("profile-photos", prefix=user_id, use_service_role=True)
    paths = [f"{user_id}/{f['name']}" for f in files if f.get("name")]
    if paths:
        sb.storage_remove("profile-photos", paths, use_service_role=True)

    sb.update(
        "post_comments",
        {"user_id": f"eq.{user_id}"},
        {"user_id": None, "author_name": "हटाइएको प्रयोगकर्ता"},
        use_service_role=True,
    )
    for table in (
        "comment_votes",
        "reader_feelings",
        "post_reactions",
        "saved_searches",
        "category_follows",
        "user_custom_roles",
        "user_roles",
        "user_account_status",
    ):
        sb.delete(table, {"user_id": f"eq.{user_id}"}, use_service_role=True)
    sb.delete("profiles", {"id": f"eq.{user_id}"}, use_service_role=True)
    sb.auth_admin_delete_user(user_id)
    return {"ok": True, "deleted_user_id": user_id}, 200


@auth_bp.post("/delete-account")
@require_auth
def delete_account_post():
    """
    Self-service permanent account deletion (requires confirm='DELETE', blocks superadmin)
    ---
    tags:
      - Auth
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [confirm]
          properties:
            confirm:
              type: string
              enum: [DELETE]
    responses:
      200:
        description: Account deleted
      400:
        description: Missing confirmation
      403:
        description: Superadmin cannot self-delete here
    """
    payload, status = _perform_account_deletion()
    return jsonify(payload), status


@auth_bp.delete("/account")
@require_auth
def delete_own_account():
    """
    Self-service permanent account deletion (DELETE alias)
    ---
    tags:
      - Auth
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [confirm]
          properties:
            confirm:
              type: string
              enum: [DELETE]
    responses:
      200:
        description: Account deleted
    """
    payload, status = _perform_account_deletion()
    return jsonify(payload), status


@auth_bp.get("/saved-searches")
@require_auth
def list_saved_searches():
    """
    List saved searches for the authenticated user
    ---
    tags:
      - Auth
    security:
      - BearerAuth: []
    responses:
      200:
        description: Saved searches
    """
    rows = get_supabase().select(
        "saved_searches",
        select="*",
        filters={"user_id": f"eq.{g.user['id']}"},
        order="created_at.desc",
        bearer_token=g.access_token,
    )
    return jsonify({"saved_searches": rows})


@auth_bp.post("/saved-searches")
@require_auth
def create_saved_search():
    """
    Save a search query for the authenticated user
    ---
    tags:
      - Auth
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [query]
          properties:
            query:
              type: string
    responses:
      201:
        description: Saved search created
    """
    body = request.get_json(silent=True) or {}
    query_text = (body.get("query") or "").strip()
    if not query_text:
        return jsonify({"error": "query is required."}), 400
    created = get_supabase().insert(
        "saved_searches",
        {"user_id": g.user["id"], "query": query_text},
        bearer_token=g.access_token,
    )
    return jsonify({"saved_search": created}), 201


@auth_bp.delete("/saved-searches/<search_id>")
@require_auth
def delete_saved_search(search_id: str):
    """
    Delete a saved search belonging to the authenticated user
    ---
    tags:
      - Auth
    security:
      - BearerAuth: []
    parameters:
      - name: search_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Deleted
    """
    get_supabase().delete(
        "saved_searches",
        {"id": f"eq.{search_id}", "user_id": f"eq.{g.user['id']}"},
        bearer_token=g.access_token,
    )
    return jsonify({"deleted": True})
