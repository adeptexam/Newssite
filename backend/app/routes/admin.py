"""Newsroom & Administration routes linked to Supabase RLS and RPCs."""

from __future__ import annotations

import re
import uuid
from datetime import datetime, timezone

from flask import Blueprint, current_app, g, jsonify, request, send_file

from ..auth import get_supabase, require_admin, require_permission, require_staff, require_superadmin
from ..backup import create_sqlite_backup, list_backups, resolve_backup_file

admin_bp = Blueprint("admin", __name__, url_prefix="/api/admin")

_UUID_RE = re.compile(r"^[0-9a-f-]{36}$", re.IGNORECASE)
_EMAIL_RE = re.compile(r"^\S+@\S+\.\S+$")
_PHONE_RE = re.compile(r"^[+0-9 ()-]{6,30}$")
_ALL_ROLES = {"superadmin", "admin", "editor", "writer", "reporter", "user"}
_ADMIN_MANAGEABLE = {"editor", "writer", "reporter", "user"}
_STAFF_ROLES = {"superadmin", "admin", "editor", "writer", "reporter"}


# ---------------------------------------------------------------------------
# Posts, Old Drafts, Revisions & Corrections
# ---------------------------------------------------------------------------


@admin_bp.get("/posts")
@require_staff
def list_admin_posts():
    """
    Staff: list posts across statuses (draft, review, scheduled, published)
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    parameters:
      - name: status
        in: query
        type: string
      - name: limit
        in: query
        type: integer
        default: 50
      - name: offset
        in: query
        type: integer
        default: 0
    responses:
      200:
        description: Posts list
    """
    limit = min(max(request.args.get("limit", default=50, type=int), 1), 200)
    offset = max(request.args.get("offset", default=0, type=int), 0)
    filters: list[tuple[str, str]] = []
    if status := request.args.get("status"):
        filters.append(("status", f"eq.{status}"))
    rows = get_supabase().select(
        "posts",
        select="*,categories(id,name,name_np,slug,color)",
        filters=filters,
        order="updated_at.desc",
        limit=limit,
        offset=offset,
        bearer_token=g.access_token,
    )
    return jsonify({"posts": rows, "count": len(rows)})


@admin_bp.post("/posts")
@require_permission("posts.create")
def create_post():
    """
    Staff: create a new post
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [title, slug]
          properties:
            title:
              type: string
            slug:
              type: string
            content:
              type: string
            excerpt:
              type: string
            category_id:
              type: string
            status:
              type: string
              default: draft
    responses:
      201:
        description: Created post
    """
    body = request.get_json(silent=True) or {}
    if not body.get("title") or not body.get("slug"):
        return jsonify({"error": "title and slug are required."}), 400
    body.setdefault("author_id", g.user["id"])
    created = get_supabase().insert("posts", body, bearer_token=g.access_token)
    return jsonify({"post": created}), 201


@admin_bp.get("/posts/<post_id>")
@require_staff
def get_admin_post(post_id: str):
    """
    Staff: get full post by ID
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Post details
      404:
        description: Not found
    """
    rows = get_supabase().select(
        "posts",
        select="*,categories(id,name,name_np,slug,color)",
        filters={"id": f"eq.{post_id}"},
        limit=1,
        bearer_token=g.access_token,
    )
    if not rows:
        return jsonify({"error": "Post not found."}), 404
    return jsonify({"post": rows[0]})


@admin_bp.patch("/posts/<post_id>")
@require_permission("posts.edit")
def update_post(post_id: str):
    """
    Staff: update an existing post
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      200:
        description: Updated post
    """
    body = request.get_json(silent=True) or {}
    updated = get_supabase().update(
        "posts",
        {"id": f"eq.{post_id}"},
        body,
        bearer_token=g.access_token,
    )
    return jsonify({"post": updated})


@admin_bp.delete("/posts/<post_id>")
@require_permission("posts.delete")
def delete_post(post_id: str):
    """
    Staff: delete a post
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Deleted
    """
    get_supabase().delete("posts", {"id": f"eq.{post_id}"}, bearer_token=g.access_token)
    return jsonify({"deleted": True})


@admin_bp.get("/posts/<post_id>/revisions")
@require_staff
def list_post_revisions(post_id: str):
    """
    Staff: list revision snapshots for a post
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Revisions list
    """
    rows = get_supabase().select(
        "post_revisions",
        select="*",
        filters={"post_id": f"eq.{post_id}"},
        order="created_at.desc",
        bearer_token=g.access_token,
    )
    return jsonify({"revisions": rows})


@admin_bp.post("/posts/<post_id>/corrections")
@require_permission("posts.edit")
def add_post_correction(post_id: str):
    """
    Staff: add a public correction notice to a post
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [note]
          properties:
            note:
              type: string
    responses:
      201:
        description: Correction created
    """
    body = request.get_json(silent=True) or {}
    note = (body.get("note") or "").strip()
    if not note:
        return jsonify({"error": "note is required."}), 400
    created = get_supabase().insert(
        "post_corrections",
        {"post_id": post_id, "note": note, "created_by": g.user["id"]},
        bearer_token=g.access_token,
    )
    return jsonify({"correction": created}), 201


@admin_bp.post("/posts/publish-due")
@require_admin
def publish_due_posts():
    """
    Admin: trigger publish_due_posts RPC
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    responses:
      200:
        description: Count of published posts
    """
    res = get_supabase().rpc("publish_due_posts", bearer_token=g.access_token)
    return jsonify({"result": res})


@admin_bp.get("/posts/old-drafts")
@require_admin
def list_old_drafts():
    """
    Admin: paged list of old draft posts
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    parameters:
      - name: limit
        in: query
        type: integer
        default: 50
      - name: offset
        in: query
        type: integer
        default: 0
      - name: q
        in: query
        type: string
    responses:
      200:
        description: Old drafts page
    """
    limit = min(max(request.args.get("limit", default=50, type=int), 1), 200)
    offset = max(request.args.get("offset", default=0, type=int), 0)
    filters: list[tuple[str, str]] = [("status", "eq.draft")]
    if q := (request.args.get("q") or "").strip():
        filters.append(("title", f"ilike.*{q.replace(',', ' ')}*"))
    rows = get_supabase().select(
        "posts",
        select="id,title,slug,is_sample,source_name,source_url,created_at,categories(name_np)",
        filters=filters,
        order="created_at.asc",
        limit=limit,
        offset=offset,
        bearer_token=g.access_token,
    )
    return jsonify({"drafts": rows, "count": len(rows)})


@admin_bp.delete("/posts/old-drafts")
@require_admin
def delete_old_drafts_batch():
    """
    Admin: batch delete selected old drafts
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [ids]
          properties:
            ids:
              type: array
              items:
                type: string
    responses:
      200:
        description: Deleted count
    """
    body = request.get_json(silent=True) or {}
    ids = [i for i in (body.get("ids") or []) if isinstance(i, str) and _UUID_RE.match(i)]
    if not ids:
        return jsonify({"error": "Valid ids array is required."}), 400
    deleted = get_supabase().delete(
        "posts",
        {"id": f"in.({','.join(ids)})", "status": "eq.draft"},
        bearer_token=g.access_token,
    )
    return jsonify({"deleted": len(deleted) if isinstance(deleted, list) else 0})


@admin_bp.post("/posts/bulk")
@require_permission("posts.edit")
def bulk_posts_action():
    """
    Staff: bulk publish, move to draft, or delete posts
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [action, ids]
          properties:
            action:
              type: string
              enum: [publish, draft, delete]
            ids:
              type: array
              items:
                type: string
    responses:
      200:
        description: Bulk action completed
    """
    body = request.get_json(silent=True) or {}
    action = body.get("action")
    ids = [i for i in (body.get("ids") or []) if isinstance(i, str) and _UUID_RE.match(i)]
    if action not in {"publish", "draft", "delete"} or not ids:
        return jsonify({"error": "Valid action (publish|draft|delete) and ids are required."}), 400
    sb = get_supabase()
    id_filter = {"id": f"in.({','.join(ids)})"}
    if action == "delete":
        res = sb.delete("posts", id_filter, bearer_token=g.access_token)
    elif action == "publish":
        res = sb.update(
            "posts",
            id_filter,
            {"status": "published", "published_at": datetime.now(timezone.utc).isoformat()},
            bearer_token=g.access_token,
        )
    else:
        res = sb.update("posts", id_filter, {"status": "draft"}, bearer_token=g.access_token)
    return jsonify({"ok": True, "count": len(res) if isinstance(res, list) else 0})


@admin_bp.get("/posts/<post_id>/author-history")
@require_staff
def list_post_author_history(post_id: str):
    """
    Staff: get author change history for a post
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Author history
    """
    if not _UUID_RE.match(post_id):
        return jsonify({"error": "Invalid post ID."}), 400
    rows = get_supabase().select(
        "post_author_history",
        select="*",
        filters={"post_id": f"eq.{post_id}"},
        order="changed_at.desc",
        bearer_token=g.access_token,
    )
    return jsonify({"history": rows})


@admin_bp.patch("/posts/<post_id>/manual-views")
@require_superadmin
def update_manual_views(post_id: str):
    """
    Superadmin: set manual_views on a post
    ---
    tags:
      - Admin - Posts
    security:
      - BearerAuth: []
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [manual_views]
          properties:
            manual_views:
              type: integer
    responses:
      200:
        description: Updated post
      404:
        description: Post not found
    """
    if not _UUID_RE.match(post_id):
        return jsonify({"error": "Invalid post ID."}), 400
    body = request.get_json(silent=True) or {}
    if "manual_views" not in body:
        return jsonify({"error": "manual_views is required."}), 400
    updated = get_supabase().update(
        "posts",
        {"id": f"eq.{post_id}"},
        {"manual_views": max(0, int(body["manual_views"]))},
        bearer_token=g.access_token,
    )
    if not updated:
        return jsonify({"error": "Post not found."}), 404
    return jsonify({"post": updated[0] if isinstance(updated, list) else updated})


# ---------------------------------------------------------------------------
# Categories
# ---------------------------------------------------------------------------


@admin_bp.post("/categories")
@require_permission("categories.manage")
def create_category():
    """
    Admin: create a category
    ---
    tags:
      - Admin - Categories
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [name, name_np, slug]
    responses:
      201:
        description: Created category
    """
    body = request.get_json(silent=True) or {}
    created = get_supabase().insert("categories", body, bearer_token=g.access_token)
    return jsonify({"category": created}), 201


@admin_bp.patch("/categories/<category_id>")
@require_permission("categories.manage")
def update_category(category_id: str):
    """
    Admin: update a category
    ---
    tags:
      - Admin - Categories
    security:
      - BearerAuth: []
    parameters:
      - name: category_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      200:
        description: Updated category
    """
    body = request.get_json(silent=True) or {}
    updated = get_supabase().update(
        "categories",
        {"id": f"eq.{category_id}"},
        body,
        bearer_token=g.access_token,
    )
    return jsonify({"category": updated})


@admin_bp.delete("/categories/<category_id>")
@require_permission("categories.manage")
def delete_category(category_id: str):
    """
    Admin: delete a category
    ---
    tags:
      - Admin - Categories
    security:
      - BearerAuth: []
    parameters:
      - name: category_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Deleted
    """
    get_supabase().delete("categories", {"id": f"eq.{category_id}"}, bearer_token=g.access_token)
    return jsonify({"deleted": True})


# ---------------------------------------------------------------------------
# Comments Moderation & History
# ---------------------------------------------------------------------------


@admin_bp.get("/comments")
@require_permission("comments.moderate")
def list_admin_comments():
    """
    Staff: list comments for moderation
    ---
    tags:
      - Admin - Comments
    security:
      - BearerAuth: []
    parameters:
      - name: status
        in: query
        type: string
      - name: limit
        in: query
        type: integer
        default: 50
    responses:
      200:
        description: Comments list
    """
    limit = min(max(request.args.get("limit", default=50, type=int), 1), 200)
    filters = {}
    if status := request.args.get("status"):
        filters["status"] = f"eq.{status}"
    rows = get_supabase().select(
        "post_comments",
        select="*,posts(id,title,slug)",
        filters=filters,
        order="created_at.desc",
        limit=limit,
        bearer_token=g.access_token,
    )
    return jsonify({"comments": rows})


@admin_bp.patch("/comments/<comment_id>")
@require_permission("comments.moderate")
def moderate_comment(comment_id: str):
    """
    Staff: approve, hide, or update a comment
    ---
    tags:
      - Admin - Comments
    security:
      - BearerAuth: []
    parameters:
      - name: comment_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            status:
              type: string
    responses:
      200:
        description: Updated comment
    """
    body = request.get_json(silent=True) or {}
    updated = get_supabase().update(
        "post_comments",
        {"id": f"eq.{comment_id}"},
        body,
        bearer_token=g.access_token,
    )
    return jsonify({"comment": updated})


@admin_bp.delete("/comments/<comment_id>")
@require_permission("comments.moderate")
def delete_comment(comment_id: str):
    """
    Staff: delete a comment
    ---
    tags:
      - Admin - Comments
    security:
      - BearerAuth: []
    parameters:
      - name: comment_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Deleted
    """
    get_supabase().delete("post_comments", {"id": f"eq.{comment_id}"}, bearer_token=g.access_token)
    return jsonify({"deleted": True})


@admin_bp.get("/comments/history/<user_id>")
@require_permission("comments.moderate")
def commenter_history(user_id: str):
    """
    Staff: get commenter history via commenter_history RPC
    ---
    tags:
      - Admin - Comments
    security:
      - BearerAuth: []
    parameters:
      - name: user_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Commenter history
    """
    rows = get_supabase().rpc("commenter_history", {"_user_id": user_id}, bearer_token=g.access_token)
    return jsonify({"history": rows})


# ---------------------------------------------------------------------------
# Media, Web Stories, Pages, Settings & Homepage Sections
# ---------------------------------------------------------------------------


@admin_bp.get("/media")
@require_staff
def list_media():
    """
    Staff: list media library assets
    ---
    tags:
      - Admin - Media & Content
    security:
      - BearerAuth: []
    responses:
      200:
        description: Media assets
    """
    rows = get_supabase().select(
        "media_assets",
        select="*",
        order="created_at.desc",
        limit=200,
        bearer_token=g.access_token,
    )
    return jsonify({"media": rows})


@admin_bp.post("/media")
@require_staff
def create_media_record():
    """
    Staff: create a media_assets metadata record
    ---
    tags:
      - Admin - Media & Content
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      201:
        description: Media record created
    """
    body = request.get_json(silent=True) or {}
    if not body.get("url"):
        return jsonify({"error": "url is required."}), 400
    body.setdefault("uploaded_by", g.user["id"])
    created = get_supabase().insert("media_assets", body, bearer_token=g.access_token)
    return jsonify({"media": created}), 201


@admin_bp.patch("/media/<asset_id>")
@require_staff
def update_media_record(asset_id: str):
    """
    Staff: update media asset metadata (alt_text, caption, title)
    ---
    tags:
      - Admin - Media & Content
    security:
      - BearerAuth: []
    parameters:
      - name: asset_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      200:
        description: Updated media asset
      404:
        description: Media asset not found
    """
    if not _UUID_RE.match(asset_id):
        return jsonify({"error": "Invalid asset ID."}), 400
    body = request.get_json(silent=True) or {}
    updated = get_supabase().update("media_assets", {"id": f"eq.{asset_id}"}, body, bearer_token=g.access_token)
    if not updated:
        return jsonify({"error": "Media asset not found."}), 404
    return jsonify({"media": updated[0] if isinstance(updated, list) else updated})


@admin_bp.delete("/media/<asset_id>")
@require_staff
def delete_media(asset_id: str):
    """
    Staff: delete a media asset record
    ---
    tags:
      - Admin - Media & Content
    security:
      - BearerAuth: []
    parameters:
      - name: asset_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Deleted
    """
    get_supabase().delete("media_assets", {"id": f"eq.{asset_id}"}, bearer_token=g.access_token)
    return jsonify({"deleted": True})


@admin_bp.post("/media/upload")
@require_staff
def upload_media_asset():
    """
    Staff: upload a media image to owner-scoped private media bucket and return signed URL
    ---
    tags:
      - Admin - Media & Content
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
      201:
        description: Uploaded media asset with signed URL
    """
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "File is required."}), 400
    ctype = (file.mimetype or "").lower()
    if not ctype.startswith("image/") or ctype == "image/svg+xml":
        return jsonify({"error": "Upload a valid raster image."}), 400
    data = file.read()
    if len(data) > 5 * 1024 * 1024:
        return jsonify({"error": "Image must be 5 MB or smaller."}), 400

    ext = (file.filename or "webp").rsplit(".", 1)[-1].lower()
    ext = re.sub(r"[^a-z0-9]", "", ext) or "webp"
    path = f"{g.user['id']}/{uuid.uuid4()}.{ext}"
    sb = get_supabase()
    sb.storage_upload("media", path, data, content_type=ctype, bearer_token=g.access_token)
    signed_url = sb.storage_create_signed_url(
        "media", path, expires_in=60 * 60 * 24 * 365 * 10, bearer_token=g.access_token
    )
    return jsonify({"url": signed_url, "path": path}), 201


@admin_bp.get("/web-stories")
@require_staff
def list_admin_web_stories():
    """
    Staff: list all web stories
    ---
    tags:
      - Admin - Media & Content
    security:
      - BearerAuth: []
    responses:
      200:
        description: Web stories
    """
    rows = get_supabase().select(
        "web_stories",
        select="*",
        order="sort_order.asc,created_at.desc",
        bearer_token=g.access_token,
    )
    return jsonify({"stories": rows})


@admin_bp.post("/web-stories")
@require_permission("posts.publish")
def save_web_story():
    """
    Staff: create or update a web story
    ---
    tags:
      - Admin - Media & Content
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      201:
        description: Saved web story
    """
    body = request.get_json(silent=True) or {}
    saved = get_supabase().upsert("web_stories", body, bearer_token=g.access_token)
    return jsonify({"story": saved}), 201


@admin_bp.get("/web-stories/<story_id>")
@require_staff
def get_admin_web_story(story_id: str):
    """
    Staff: get a single web story by ID
    ---
    tags:
      - Admin - Media & Content
    security:
      - BearerAuth: []
    parameters:
      - name: story_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Web story
      404:
        description: Not found
    """
    if not _UUID_RE.match(story_id):
        return jsonify({"error": "Invalid story ID."}), 400
    rows = get_supabase().select("web_stories", select="*", filters={"id": f"eq.{story_id}"}, limit=1, bearer_token=g.access_token)
    if not rows:
        return jsonify({"error": "Web story not found."}), 404
    return jsonify({"story": rows[0]})


@admin_bp.patch("/web-stories/<story_id>")
@require_permission("posts.publish")
def update_web_story(story_id: str):
    """
    Staff: update a web story by ID
    ---
    tags:
      - Admin - Media & Content
    security:
      - BearerAuth: []
    parameters:
      - name: story_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      200:
        description: Updated web story
      404:
        description: Not found
    """
    if not _UUID_RE.match(story_id):
        return jsonify({"error": "Invalid story ID."}), 400
    body = request.get_json(silent=True) or {}
    updated = get_supabase().update("web_stories", {"id": f"eq.{story_id}"}, body, bearer_token=g.access_token)
    if not updated:
        return jsonify({"error": "Web story not found."}), 404
    return jsonify({"story": updated[0] if isinstance(updated, list) else updated})


@admin_bp.delete("/web-stories/<story_id>")
@require_permission("posts.publish")
def delete_web_story(story_id: str):
    """
    Staff: delete a web story
    ---
    tags:
      - Admin - Media & Content
    security:
      - BearerAuth: []
    parameters:
      - name: story_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Deleted
    """
    get_supabase().delete("web_stories", {"id": f"eq.{story_id}"}, bearer_token=g.access_token)
    return jsonify({"deleted": True})


@admin_bp.get("/pages")
@require_permission("settings.manage")
def list_admin_pages():
    """
    Admin: list all site_pages
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    responses:
      200:
        description: Site pages
    """
    rows = get_supabase().select("site_pages", select="*", order="updated_at.desc", bearer_token=g.access_token)
    return jsonify({"pages": rows})


@admin_bp.post("/pages")
@require_permission("settings.manage")
def upsert_page():
    """
    Admin: create or update a site_page
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      201:
        description: Saved page
    """
    body = request.get_json(silent=True) or {}
    saved = get_supabase().upsert("site_pages", body, bearer_token=g.access_token)
    return jsonify({"page": saved}), 201


@admin_bp.get("/pages/<page_id>")
@require_permission("settings.manage")
def get_admin_page(page_id: str):
    """
    Admin: get a single site_page by ID
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    parameters:
      - name: page_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Site page
      404:
        description: Not found
    """
    if not _UUID_RE.match(page_id):
        return jsonify({"error": "Invalid page ID."}), 400
    rows = get_supabase().select("site_pages", select="*", filters={"id": f"eq.{page_id}"}, limit=1, bearer_token=g.access_token)
    if not rows:
        return jsonify({"error": "Page not found."}), 404
    return jsonify({"page": rows[0]})


@admin_bp.patch("/pages/<page_id>")
@require_permission("settings.manage")
def update_admin_page(page_id: str):
    """
    Admin: update a site_page by ID
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    parameters:
      - name: page_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      200:
        description: Updated page
      404:
        description: Not found
    """
    if not _UUID_RE.match(page_id):
        return jsonify({"error": "Invalid page ID."}), 400
    body = request.get_json(silent=True) or {}
    updated = get_supabase().update("site_pages", {"id": f"eq.{page_id}"}, body, bearer_token=g.access_token)
    if not updated:
        return jsonify({"error": "Page not found."}), 404
    return jsonify({"page": updated[0] if isinstance(updated, list) else updated})


@admin_bp.delete("/pages/<page_id>")
@require_permission("settings.manage")
def delete_page(page_id: str):
    """
    Admin: delete a site_page
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    parameters:
      - name: page_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Deleted
    """
    get_supabase().delete("site_pages", {"id": f"eq.{page_id}"}, bearer_token=g.access_token)
    return jsonify({"deleted": True})


@admin_bp.put("/settings")
@require_permission("settings.manage")
def update_settings():
    """
    Admin: upsert site_settings key/value pairs (brand, menus, layout_options, etc.)
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          description: Map of setting key -> string value
    responses:
      200:
        description: Updated settings
    """
    body = request.get_json(silent=True) or {}
    if not isinstance(body, dict) or not body:
        return jsonify({"error": "JSON object of settings key/value pairs required."}), 400
    rows = [{"key": str(k), "value": "" if v is None else str(v)} for k, v in body.items()]
    saved = get_supabase().upsert("site_settings", rows, on_conflict="key", bearer_token=g.access_token)
    return jsonify({"settings": saved})


@admin_bp.put("/homepage-sections")
@require_permission("settings.manage")
def save_homepage_sections():
    """
    Admin: upsert homepage_sections order and layout configuration
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [sections]
          properties:
            sections:
              type: array
              items:
                type: object
    responses:
      200:
        description: Saved homepage sections
    """
    body = request.get_json(silent=True) or {}
    sections = body.get("sections")
    if not isinstance(sections, list):
        return jsonify({"error": "sections array is required."}), 400
    saved = get_supabase().upsert("homepage_sections", sections, bearer_token=g.access_token)
    return jsonify({"sections": saved})


# ---------------------------------------------------------------------------
# Users, Roles, Analytics & Audit Logs
# ---------------------------------------------------------------------------


def _caller_roles(sb, user_id: str) -> list[str]:
    rows = sb.select("user_roles", select="role", filters={"user_id": f"eq.{user_id}"}, use_service_role=True)
    return [r["role"] for r in rows if r.get("role")]


def _assert_manageable_target(sb, caller_id: str, target_id: str) -> tuple[bool, tuple[dict, int] | None]:
    if not _UUID_RE.match(target_id):
        return False, ({"error": "Invalid user."}, 400)
    if target_id == caller_id:
        return False, ({"error": "You can't change your own account here. Use your profile page."}, 400)
    mine = _caller_roles(sb, caller_id)
    is_super = "superadmin" in mine
    if not is_super and "admin" not in mine:
        return False, ({"error": "You don't have permission to manage users."}, 403)
    theirs = _caller_roles(sb, target_id)
    if not is_super and any(r not in _ADMIN_MANAGEABLE for r in theirs):
        return False, ({"error": "Only a Super Admin can manage this account."}, 403)
    return True, None


@admin_bp.get("/users")
@require_admin
def list_users():
    """
    Admin: list profiles, roles, and account statuses
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
    responses:
      200:
        description: Users, roles, and statuses
    """
    sb = get_supabase()
    profiles = sb.select("profiles", select="*", order="created_at.desc", bearer_token=g.access_token)
    roles = sb.select("user_roles", select="*", bearer_token=g.access_token)
    statuses = sb.select("user_account_status", select="*", bearer_token=g.access_token)
    return jsonify({"profiles": profiles, "roles": roles, "statuses": statuses})


@admin_bp.post("/users")
@require_admin
def create_staff_user():
    """
    Admin: create a new user account enforcing role hierarchy (admin vs superadmin)
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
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
            role:
              type: string
              default: user
            custom_role_id:
              type: string
    responses:
      201:
        description: User created
      403:
        description: Role assignment not allowed for caller
    """
    body = request.get_json(silent=True) or {}
    email = str(body.get("email") or "").strip().lower()
    password = str(body.get("password") or "")
    role = str(body.get("role") or "user")
    custom_role_id = body.get("custom_role_id")

    if not _EMAIL_RE.match(email):
        return jsonify({"error": "सही इमेल राख्नुहोस्"}), 400
    if len(password) < 8:
        return jsonify({"error": "पासवर्ड कम्तीमा ८ अक्षरको हुनुपर्छ"}), 400
    if role not in _ALL_ROLES:
        return jsonify({"error": "अमान्य भूमिका"}), 400

    sb = get_supabase()
    mine = _caller_roles(sb, g.user["id"])
    is_super = "superadmin" in mine
    if not is_super and role not in _ADMIN_MANAGEABLE:
        return jsonify({"error": "यो भूमिका सुपर एडमिनले मात्र दिन सक्छन्"}), 403
    if custom_role_id and not is_super:
        return jsonify({"error": "कस्टम भूमिका सुपर एडमिनले मात्र दिन सक्छन्"}), 403

    name = str(body.get("full_name") or body.get("username") or "").strip()[:100] or email.split("@")[0]
    created = sb.auth_admin_create_user(email, password, user_metadata={"full_name": name})
    user_id = created.get("id")
    if not user_id:
        return jsonify({"error": "खाता बन्न सकेन"}), 400

    sb.upsert("profiles", {"id": user_id, "email": created.get("email", email), "full_name": name}, use_service_role=True)
    if role != "user":
        sb.upsert("user_roles", {"user_id": user_id, "role": role}, on_conflict="user_id,role", use_service_role=True)
    if custom_role_id:
        sb.insert("user_custom_roles", {"user_id": user_id, "role_id": custom_role_id}, use_service_role=True)
    return jsonify({"id": user_id, "user": created}), 201


@admin_bp.patch("/users/<user_id>")
@require_admin
def update_managed_user(user_id: str):
    """
    Admin: update a managed user's full_name and phone
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
    parameters:
      - name: user_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            full_name:
              type: string
            phone:
              type: string
    responses:
      200:
        description: Updated
    """
    sb = get_supabase()
    ok, err = _assert_manageable_target(sb, g.user["id"], user_id)
    if not ok and err:
        return jsonify(err[0]), err[1]

    body = request.get_json(silent=True) or {}
    patch: dict[str, str | None] = {}
    if isinstance(body.get("full_name"), str):
        patch["full_name"] = body["full_name"].strip()[:100] or None
    if isinstance(body.get("phone"), str):
        phone = body["phone"].strip()[:30]
        if phone and not _PHONE_RE.match(phone):
            return jsonify({"error": "Enter a valid contact number."}), 400
        patch["phone"] = phone or None
    if patch:
        sb.update("profiles", {"id": f"eq.{user_id}"}, patch, use_service_role=True)
    return jsonify({"ok": True})


@admin_bp.post("/users/<user_id>/trash")
@require_admin
def trash_user(user_id: str):
    """
    Admin: ban and move a user account to Trash
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
    parameters:
      - name: user_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: User trashed
    """
    sb = get_supabase()
    ok, err = _assert_manageable_target(sb, g.user["id"], user_id)
    if not ok and err:
        return jsonify(err[0]), err[1]

    sb.auth_admin_update_user(user_id, {"ban_duration": "876000h"})
    sb.upsert(
        "user_account_status",
        {
            "user_id": user_id,
            "status": "trash",
            "updated_by": g.user["id"],
            "updated_at": datetime.now(timezone.utc).isoformat(),
        },
        use_service_role=True,
    )
    return jsonify({"ok": True})


@admin_bp.post("/users/<user_id>/restore")
@require_admin
def restore_user(user_id: str):
    """
    Admin: unban and restore a trashed user account
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
    parameters:
      - name: user_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: User restored
    """
    sb = get_supabase()
    ok, err = _assert_manageable_target(sb, g.user["id"], user_id)
    if not ok and err:
        return jsonify(err[0]), err[1]

    sb.auth_admin_update_user(user_id, {"ban_duration": "none"})
    sb.upsert(
        "user_account_status",
        {
            "user_id": user_id,
            "status": "active",
            "updated_by": g.user["id"],
            "updated_at": datetime.now(timezone.utc).isoformat(),
        },
        use_service_role=True,
    )
    return jsonify({"ok": True})


@admin_bp.delete("/users/<user_id>")
@require_admin
def delete_user_with_reassign(user_id: str):
    """
    Admin: permanently delete a trashed user after reassigning posts & media to an active staff member
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
    parameters:
      - name: user_id
        in: path
        required: true
        type: string
      - name: reassign_to
        in: query
        required: true
        type: string
    responses:
      200:
        description: User deleted
      400:
        description: Must be trashed and have valid staff reassign_to
    """
    sb = get_supabase()
    ok, err = _assert_manageable_target(sb, g.user["id"], user_id)
    if not ok and err:
        return jsonify(err[0]), err[1]

    status_rows = sb.select("user_account_status", select="status", filters={"user_id": f"eq.{user_id}"}, use_service_role=True)
    if not status_rows or status_rows[0].get("status") != "trash":
        return jsonify({"error": "Move the user to Trash before deleting permanently."}), 400

    reassign_to = request.args.get("reassign_to") or (request.get_json(silent=True) or {}).get("reassign_to") or ""
    if not _UUID_RE.match(reassign_to) or reassign_to == user_id:
        return jsonify({"error": "Choose who should own this user's posts."}), 400

    to_roles = _caller_roles(sb, reassign_to)
    if not any(r in _STAFF_ROLES for r in to_roles):
        return jsonify({"error": "Posts can only be given to an Admin, Editor, Writer or Reporter."}), 400

    to_status = sb.select("user_account_status", select="status", filters={"user_id": f"eq.{reassign_to}"}, use_service_role=True)
    if to_status and to_status[0].get("status") == "trash":
        return jsonify({"error": "Posts can't be given to a trashed account."}), 400

    to_profiles = sb.select("profiles", select="full_name,email", filters={"id": f"eq.{reassign_to}"}, use_service_role=True)
    tp = to_profiles[0] if to_profiles else {}
    name = tp.get("full_name") or (tp.get("email") or "").split("@")[0] or None

    sb.rpc(
        "reassign_user_content",
        {"_from": user_id, "_to": reassign_to, "_name": name},
        use_service_role=True,
    )
    sb.auth_admin_delete_user(user_id)
    sb.delete("user_account_status", {"user_id": f"eq.{user_id}"}, use_service_role=True)
    return jsonify({"ok": True})


@admin_bp.get("/appearance")
@require_permission("settings.manage")
def list_appearance():
    """
    Admin: list appearance_templates and appearance_rules
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    responses:
      200:
        description: Appearance templates and rules
    """
    sb = get_supabase()
    templates = sb.select("appearance_templates", select="*", order="updated_at.desc", bearer_token=g.access_token)
    rules = sb.select("appearance_rules", select="*", order="priority.asc", bearer_token=g.access_token)
    return jsonify({"templates": templates, "rules": rules})


@admin_bp.post("/appearance/templates")
@require_permission("settings.manage")
def create_appearance_template():
    """
    Admin: create an appearance_templates record
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      201:
        description: Template created
    """
    body = request.get_json(silent=True) or {}
    created = get_supabase().insert("appearance_templates", body, bearer_token=g.access_token)
    return jsonify({"template": created}), 201


@admin_bp.patch("/appearance/templates/<template_id>")
@require_permission("settings.manage")
def update_appearance_template(template_id: str):
    """
    Admin: update an appearance_templates record
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    parameters:
      - name: template_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      200:
        description: Template updated
      404:
        description: Not found
    """
    if not _UUID_RE.match(template_id):
        return jsonify({"error": "Invalid template ID."}), 400
    body = request.get_json(silent=True) or {}
    updated = get_supabase().update("appearance_templates", {"id": f"eq.{template_id}"}, body, bearer_token=g.access_token)
    if not updated:
        return jsonify({"error": "Template not found."}), 404
    return jsonify({"template": updated[0] if isinstance(updated, list) else updated})


@admin_bp.delete("/appearance/templates/<template_id>")
@require_permission("settings.manage")
def delete_appearance_template(template_id: str):
    """
    Admin: delete an appearance_templates record
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    parameters:
      - name: template_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Deleted
      404:
        description: Not found
    """
    if not _UUID_RE.match(template_id):
        return jsonify({"error": "Invalid template ID."}), 400
    deleted = get_supabase().delete("appearance_templates", {"id": f"eq.{template_id}"}, bearer_token=g.access_token)
    if not deleted:
        return jsonify({"error": "Template not found."}), 404
    return jsonify({"deleted": True})


@admin_bp.post("/appearance/rules")
@require_permission("settings.manage")
def upsert_appearance_rule():
    """
    Admin: create or update an appearance_rules entry
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      201:
        description: Rule saved
    """
    body = request.get_json(silent=True) or {}
    saved = get_supabase().upsert("appearance_rules", body, bearer_token=g.access_token)
    return jsonify({"rule": saved}), 201


@admin_bp.delete("/appearance/rules/<rule_id>")
@require_permission("settings.manage")
def delete_appearance_rule(rule_id: str):
    """
    Admin: delete an appearance_rules entry
    ---
    tags:
      - Admin - Settings & Pages
    security:
      - BearerAuth: []
    parameters:
      - name: rule_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Deleted
      404:
        description: Not found
    """
    if not _UUID_RE.match(rule_id):
        return jsonify({"error": "Invalid rule ID."}), 400
    deleted = get_supabase().delete("appearance_rules", {"id": f"eq.{rule_id}"}, bearer_token=g.access_token)
    if not deleted:
        return jsonify({"error": "Rule not found."}), 404
    return jsonify({"deleted": True})


@admin_bp.get("/roles")
@require_admin
def list_roles_and_permissions():
    """
    Admin: list custom roles and role_permissions
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
    responses:
      200:
        description: Roles and permissions
    """
    sb = get_supabase()
    custom_roles = sb.select("custom_roles", select="*", bearer_token=g.access_token)
    role_perms = sb.select("role_permissions", select="*", bearer_token=g.access_token)
    return jsonify({"custom_roles": custom_roles, "role_permissions": role_perms})


@admin_bp.post("/roles")
@require_superadmin
def create_custom_role():
    """
    Superadmin: create a custom role
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [name]
    responses:
      201:
        description: Custom role created
    """
    body = request.get_json(silent=True) or {}
    if not body.get("name"):
        return jsonify({"error": "name is required."}), 400
    created = get_supabase().insert("custom_roles", body, bearer_token=g.access_token)
    return jsonify({"role": created}), 201


@admin_bp.patch("/roles/<role_id>")
@require_superadmin
def update_custom_role(role_id: str):
    """
    Superadmin: update a custom role
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
    parameters:
      - name: role_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      200:
        description: Updated custom role
      404:
        description: Not found
    """
    if not _UUID_RE.match(role_id):
        return jsonify({"error": "Invalid role ID."}), 400
    body = request.get_json(silent=True) or {}
    updated = get_supabase().update("custom_roles", {"id": f"eq.{role_id}"}, body, bearer_token=g.access_token)
    if not updated:
        return jsonify({"error": "Role not found."}), 404
    return jsonify({"role": updated[0] if isinstance(updated, list) else updated})


@admin_bp.delete("/roles/<role_id>")
@require_superadmin
def delete_custom_role(role_id: str):
    """
    Superadmin: delete a custom role
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
    parameters:
      - name: role_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Deleted
      404:
        description: Not found
    """
    if not _UUID_RE.match(role_id):
        return jsonify({"error": "Invalid role ID."}), 400
    deleted = get_supabase().delete("custom_roles", {"id": f"eq.{role_id}"}, bearer_token=g.access_token)
    if not deleted:
        return jsonify({"error": "Role not found."}), 404
    return jsonify({"deleted": True})


@admin_bp.put("/roles/<role_key>/permissions")
@require_superadmin
def set_role_permissions(role_key: str):
    """
    Superadmin: replace permissions for a role key
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
    parameters:
      - name: role_key
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [permissions]
          properties:
            permissions:
              type: array
              items:
                type: string
    responses:
      200:
        description: Permissions updated
    """
    body = request.get_json(silent=True) or {}
    perms = body.get("permissions")
    if not isinstance(perms, list):
        return jsonify({"error": "permissions array is required."}), 400
    sb = get_supabase()
    sb.delete("role_permissions", {"role": f"eq.{role_key}"}, bearer_token=g.access_token)
    rows = [{"role": role_key, "permission": str(p)} for p in perms if p]
    saved = sb.insert("role_permissions", rows, bearer_token=g.access_token) if rows else []
    return jsonify({"permissions": saved})


@admin_bp.post("/users/<user_id>/roles")
@require_admin
def assign_user_role(user_id: str):
    """
    Admin: assign a built-in or custom role to a user (enforcing admin vs superadmin hierarchy)
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
    parameters:
      - name: user_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            role:
              type: string
            custom_role_id:
              type: string
    responses:
      201:
        description: Role assigned
      403:
        description: Forbidden
    """
    sb = get_supabase()
    ok, err = _assert_manageable_target(sb, g.user["id"], user_id)
    if not ok and err:
        return jsonify(err[0]), err[1]

    body = request.get_json(silent=True) or {}
    mine = _caller_roles(sb, g.user["id"])
    is_super = "superadmin" in mine
    if role := body.get("role"):
        if role not in _ALL_ROLES:
            return jsonify({"error": "Invalid role."}), 400
        if not is_super and role not in _ADMIN_MANAGEABLE:
            return jsonify({"error": "Only a Super Admin can grant this role."}), 403
        sb.upsert("user_roles", {"user_id": user_id, "role": role}, on_conflict="user_id,role", use_service_role=True)
    if custom_role_id := body.get("custom_role_id"):
        if not is_super:
            return jsonify({"error": "Only a Super Admin can assign custom roles."}), 403
        sb.insert("user_custom_roles", {"user_id": user_id, "role_id": custom_role_id}, use_service_role=True)
    return jsonify({"ok": True}), 201


@admin_bp.delete("/users/<user_id>/roles")
@require_admin
def remove_user_role(user_id: str):
    """
    Admin: remove a built-in or custom role from a user
    ---
    tags:
      - Admin - Users & RBAC
    security:
      - BearerAuth: []
    parameters:
      - name: user_id
        in: path
        required: true
        type: string
      - name: role
        in: query
        type: string
      - name: custom_role_id
        in: query
        type: string
    responses:
      200:
        description: Role removed
    """
    sb = get_supabase()
    ok, err = _assert_manageable_target(sb, g.user["id"], user_id)
    if not ok and err:
        return jsonify(err[0]), err[1]

    if role := request.args.get("role"):
        sb.delete("user_roles", {"user_id": f"eq.{user_id}", "role": f"eq.{role}"}, use_service_role=True)
    if custom_role_id := request.args.get("custom_role_id"):
        sb.delete("user_custom_roles", {"user_id": f"eq.{user_id}", "role_id": f"eq.{custom_role_id}"}, use_service_role=True)
    return jsonify({"ok": True})


@admin_bp.get("/analytics")
@require_permission("analytics.view")
def get_analytics():
    """
    Staff: read post_reads analytics and post_view_counts
    ---
    tags:
      - Admin - Analytics & Audit
    security:
      - BearerAuth: []
    parameters:
      - name: from
        in: query
        type: string
      - name: to
        in: query
        type: string
    responses:
      200:
        description: Analytics summary
    """
    sb = get_supabase()
    filters: list[tuple[str, str]] = []
    if start := request.args.get("from"):
        filters.append(("created_at", f"gte.{start}"))
    if end := request.args.get("to"):
        filters.append(("created_at", f"lte.{end}"))
    reads = sb.select(
        "post_reads",
        select="id,post_id,duration_seconds,created_at",
        filters=filters,
        order="created_at.desc",
        limit=1000,
        bearer_token=g.access_token,
    )
    return jsonify({"reads": reads, "count": len(reads)})


@admin_bp.get("/analytics/views")
@require_superadmin
def get_raw_view_counts():
    """
    Superadmin: read raw view counts via post_view_counts RPC
    ---
    tags:
      - Admin - Analytics & Audit
    security:
      - BearerAuth: []
    responses:
      200:
        description: Post view counts
    """
    rows = get_supabase().rpc("post_view_counts", bearer_token=g.access_token)
    return jsonify({"views": rows})


@admin_bp.post("/analytics/grow-views")
@require_superadmin
def grow_manual_views():
    """
    Superadmin: run grow_manual_views RPC
    ---
    tags:
      - Admin - Analytics & Audit
    security:
      - BearerAuth: []
    responses:
      200:
        description: Updated post count
    """
    updated = get_supabase().rpc("grow_manual_views", bearer_token=g.access_token)
    return jsonify({"updated": updated})


@admin_bp.get("/audit-logs")
@require_admin
def list_audit_logs():
    """
    Admin: list database-backed audit_logs
    ---
    tags:
      - Admin - Analytics & Audit
    security:
      - BearerAuth: []
    parameters:
      - name: limit
        in: query
        type: integer
        default: 100
    responses:
      200:
        description: Audit logs
    """
    limit = min(max(request.args.get("limit", default=100, type=int), 1), 500)
    rows = get_supabase().select(
        "audit_logs",
        select="*",
        order="created_at.desc",
        limit=limit,
        bearer_token=g.access_token,
    )
    return jsonify({"logs": rows})


# ---------------------------------------------------------------------------
# Automatic 7-Day Database Backups (.db)
# ---------------------------------------------------------------------------


@admin_bp.get("/backups")
@require_admin
def list_db_backups():
    """
    Admin: list 7-day SQLite (.db) database backup files
    ---
    tags:
      - Admin - Backups
    security:
      - BearerAuth: []
    responses:
      200:
        description: Backup files list and next scheduled timestamp
    """
    cfg = current_app.extensions["settings"]
    return jsonify(list_backups(cfg.backup_dir, cfg.backup_interval_days))


@admin_bp.post("/backups/run")
@require_admin
def run_db_backup_now():
    """
    Admin: trigger an immediate SQLite (.db) backup snapshot of Supabase tables
    ---
    tags:
      - Admin - Backups
    security:
      - BearerAuth: []
    responses:
      201:
        description: Backup created
    """
    cfg = current_app.extensions["settings"]
    result = create_sqlite_backup(get_supabase(), cfg)
    return jsonify(result), 201


@admin_bp.get("/backups/<filename>/download")
@require_admin
def download_db_backup(filename: str):
    """
    Admin: download a .db backup file
    ---
    tags:
      - Admin - Backups
    security:
      - BearerAuth: []
    parameters:
      - name: filename
        in: path
        required: true
        type: string
    responses:
      200:
        description: SQLite .db file download
      404:
        description: Backup not found
    """
    cfg = current_app.extensions["settings"]
    target = resolve_backup_file(cfg.backup_dir, filename)
    if not target:
        return jsonify({"error": "Backup file not found."}), 404
    return send_file(target, as_attachment=True, download_name=target.name)


@admin_bp.delete("/backups/<filename>")
@require_admin
def delete_db_backup(filename: str):
    """
    Admin: delete a .db backup file
    ---
    tags:
      - Admin - Backups
    security:
      - BearerAuth: []
    parameters:
      - name: filename
        in: path
        required: true
        type: string
    responses:
      200:
        description: Backup deleted
      404:
        description: Backup not found
    """
    cfg = current_app.extensions["settings"]
    target = resolve_backup_file(cfg.backup_dir, filename)
    if not target:
        return jsonify({"error": "Backup file not found."}), 404
    target.unlink()
    return jsonify({"deleted": True})
