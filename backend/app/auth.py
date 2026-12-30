"""Authentication and RBAC decorators backed by Supabase Auth & RPCs."""

from __future__ import annotations

from functools import wraps
from typing import Callable

from flask import current_app, g, jsonify, request

from .supabase_client import SupabaseClient, SupabaseError


def get_supabase() -> SupabaseClient:
    return current_app.extensions["supabase"]


def extract_bearer_token() -> str | None:
    auth_header = request.headers.get("Authorization", "")
    if auth_header.lower().startswith("bearer "):
        token = auth_header[7:].strip()
        return token or None
    return None


def _resolve_user(token: str) -> dict:
    sb = get_supabase()
    return sb.auth_user(token)


def optional_auth(fn: Callable) -> Callable:
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = extract_bearer_token()
        g.access_token = token
        g.user = None
        if token:
            try:
                g.user = _resolve_user(token)
            except SupabaseError:
                g.user = None
        return fn(*args, **kwargs)

    return wrapper


def require_auth(fn: Callable) -> Callable:
    @wraps(fn)
    def wrapper(*args, **kwargs):
        token = extract_bearer_token()
        if not token:
            return jsonify({"error": "Missing Bearer access token."}), 401
        try:
            user = _resolve_user(token)
        except SupabaseError as exc:
            return jsonify({"error": exc.message}), 401
        g.access_token = token
        g.user = user
        return fn(*args, **kwargs)

    return wrapper


def require_staff(fn: Callable) -> Callable:
    @wraps(fn)
    @require_auth
    def wrapper(*args, **kwargs):
        sb = get_supabase()
        user_id = g.user.get("id")
        is_staff = sb.rpc("is_staff", {"_user_id": user_id}, bearer_token=g.access_token)
        if not is_staff:
            return jsonify({"error": "Staff privileges required."}), 403
        return fn(*args, **kwargs)

    return wrapper


def require_admin(fn: Callable) -> Callable:
    @wraps(fn)
    @require_auth
    def wrapper(*args, **kwargs):
        sb = get_supabase()
        user_id = g.user.get("id")
        is_admin = sb.rpc("has_role", {"_user_id": user_id, "_role": "admin"}, bearer_token=g.access_token)
        is_super = sb.rpc("has_role", {"_user_id": user_id, "_role": "superadmin"}, bearer_token=g.access_token)
        if not is_admin and not is_super:
            return jsonify({"error": "Admin privileges required."}), 403
        return fn(*args, **kwargs)

    return wrapper


def require_superadmin(fn: Callable) -> Callable:
    @wraps(fn)
    @require_auth
    def wrapper(*args, **kwargs):
        sb = get_supabase()
        user_id = g.user.get("id")
        is_super = sb.rpc("has_role", {"_user_id": user_id, "_role": "superadmin"}, bearer_token=g.access_token)
        if not is_super:
            return jsonify({"error": "Superadmin privileges required."}), 403
        return fn(*args, **kwargs)

    return wrapper


def require_permission(perm: str) -> Callable:
    def decorator(fn: Callable) -> Callable:
        @wraps(fn)
        @require_auth
        def wrapper(*args, **kwargs):
            sb = get_supabase()
            user_id = g.user.get("id")
            allowed = sb.rpc(
                "has_permission",
                {"_user_id": user_id, "_perm": perm},
                bearer_token=g.access_token,
            )
            if not allowed:
                return jsonify({"error": f"Missing required permission: {perm}"}), 403
            return fn(*args, **kwargs)

        return wrapper

    return decorator
