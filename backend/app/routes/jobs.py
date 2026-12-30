"""News sources, story audio queue, AI provider keys, and AI usage routes."""

from __future__ import annotations

import re

from flask import Blueprint, g, jsonify, request

from ..auth import get_supabase, require_admin
from ..security import safe_fetch, verify_job_token

jobs_bp = Blueprint("jobs", __name__, url_prefix="/api/jobs")
_UUID_RE = re.compile(r"^[0-9a-f-]{36}$", re.IGNORECASE)


@jobs_bp.get("/news-sources")
@require_admin
def list_news_sources():
    """
    Admin: list configured RSS/feed news_sources
    ---
    tags:
      - Jobs & AI
    security:
      - BearerAuth: []
    responses:
      200:
        description: News sources
    """
    rows = get_supabase().select(
        "news_sources",
        select="*",
        order="created_at.desc",
        bearer_token=g.access_token,
    )
    return jsonify({"sources": rows})


@jobs_bp.post("/news-sources")
@require_admin
def upsert_news_source():
    """
    Admin: create or update a news source
    ---
    tags:
      - Jobs & AI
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
        description: Saved news source
    """
    body = request.get_json(silent=True) or {}
    saved = get_supabase().upsert("news_sources", body, bearer_token=g.access_token)
    return jsonify({"source": saved}), 201


@jobs_bp.patch("/news-sources/<source_id>")
@require_admin
def update_news_source(source_id: str):
    """
    Admin: update a news source
    ---
    tags:
      - Jobs & AI
    security:
      - BearerAuth: []
    parameters:
      - name: source_id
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
        description: Updated news source
      404:
        description: Not found
    """
    if not _UUID_RE.match(source_id):
        return jsonify({"error": "Invalid source ID."}), 400
    body = request.get_json(silent=True) or {}
    updated = get_supabase().update("news_sources", {"id": f"eq.{source_id}"}, body, bearer_token=g.access_token)
    if not updated:
        return jsonify({"error": "News source not found."}), 404
    return jsonify({"source": updated[0] if isinstance(updated, list) else updated})


@jobs_bp.delete("/news-sources/<source_id>")
@require_admin
def delete_news_source(source_id: str):
    """
    Admin: delete a news source
    ---
    tags:
      - Jobs & AI
    security:
      - BearerAuth: []
    parameters:
      - name: source_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Deleted
    """
    get_supabase().delete("news_sources", {"id": f"eq.{source_id}"}, bearer_token=g.access_token)
    return jsonify({"deleted": True})


@jobs_bp.get("/story-audio/dashboard")
@require_admin
def story_audio_dashboard():
    """
    Admin: view story_audio_queue and tts_usage
    ---
    tags:
      - Jobs & AI
    security:
      - BearerAuth: []
    responses:
      200:
        description: Story audio queue and TTS usage
    """
    sb = get_supabase()
    queue = sb.select(
        "story_audio_queue",
        select="*,posts(id,title,slug,audio_status,audio_url)",
        order="created_at.desc",
        limit=100,
        bearer_token=g.access_token,
    )
    usage = sb.select("tts_usage", select="*", order="month.desc", limit=12, bearer_token=g.access_token)
    return jsonify({"queue": queue, "usage": usage})


@jobs_bp.post("/story-audio/queue")
@require_admin
def queue_story_audio():
    """
    Admin: queue post IDs for ElevenLabs story audio generation
    ---
    tags:
      - Jobs & AI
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
        description: Queued count
    """
    body = request.get_json(silent=True) or {}
    ids = body.get("ids") or []
    if not isinstance(ids, list) or not ids:
        return jsonify({"error": "ids array is required."}), 400
    added = get_supabase().rpc("queue_story_audio", {"_ids": ids}, use_service_role=True)
    return jsonify({"added": added})


@jobs_bp.post("/story-audio/unqueue")
@require_admin
def unqueue_story_audio():
    """
    Admin: remove specific IDs or all items from story_audio_queue
    ---
    tags:
      - Jobs & AI
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          properties:
            all:
              type: boolean
            ids:
              type: array
              items:
                type: string
    responses:
      200:
        description: Unqueued
    """
    body = request.get_json(silent=True) or {}
    sb = get_supabase()
    if body.get("all"):
        sb.delete("story_audio_queue", {"id": "not.is.null"}, use_service_role=True)
    elif ids := body.get("ids"):
        sb.delete("story_audio_queue", {"post_id": f"in.({','.join(ids)})"}, use_service_role=True)
    return jsonify({"ok": True})


@jobs_bp.post("/fetch-url")
@require_admin
def ssrf_safe_fetch():
    """
    Admin: SSRF-guarded server-side URL fetch
    ---
    tags:
      - Jobs & AI
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [url]
          properties:
            url:
              type: string
    responses:
      200:
        description: Fetched status and content preview
      400:
        description: Disallowed URL (SSRF blocked)
    """
    body = request.get_json(silent=True) or {}
    url = str(body.get("url") or "").strip()
    try:
        resp = safe_fetch(url)
    except ValueError as exc:
        return jsonify({"error": str(exc)}), 400
    return jsonify({
        "status": resp.status_code,
        "content_type": resp.headers.get("content-type"),
        "body": resp.text[:10000],
    })


@jobs_bp.post("/cron/<any('import-news','story-audio','story-audio-backfill','scheduled-extras'):job_name>")
def run_cron_job(job_name: str):
    """
    Scheduled cron/trigger webhook authenticated via constant-time x-job-token against job_tokens table
    ---
    tags:
      - Jobs & AI
    parameters:
      - name: job_name
        in: path
        required: true
        type: string
        enum: [import-news, story-audio, story-audio-backfill, scheduled-extras]
      - name: x-job-token
        in: header
        required: true
        type: string
    responses:
      200:
        description: Job accepted
      403:
        description: Forbidden (invalid or missing x-job-token)
    """
    token_name = {
        "import-news": "news_import",
        "story-audio": "story_audio",
        "story-audio-backfill": "story_audio",
        "scheduled-extras": "scheduled_extras",
    }[job_name]
    provided = request.headers.get("x-job-token", "")
    sb = get_supabase()
    if not verify_job_token(sb, token_name, provided):
        return jsonify({"error": "Forbidden"}), 403
    return jsonify({"ok": True, "job": job_name})


@jobs_bp.get("/ai-keys")
@require_admin
def list_ai_keys():
    """
    Admin: list configured AI provider keys (masked)
    ---
    tags:
      - Jobs & AI
    security:
      - BearerAuth: []
    responses:
      200:
        description: Masked AI provider keys
    """
    rows = get_supabase().select(
        "ai_provider_keys",
        select="id,label,provider,api_key,is_active,last_used_at,last_error,cooldown_until,created_at",
        order="created_at.asc",
        use_service_role=True,
    )
    masked = []
    for r in rows:
        key = r.pop("api_key", "") or ""
        r["masked"] = f"••••{key[-4:]}" if len(key) >= 4 else "••••"
        masked.append(r)
    return jsonify({"keys": masked})


@jobs_bp.post("/ai-keys")
@require_admin
def add_ai_key():
    """
    Admin: add an AI provider key
    ---
    tags:
      - Jobs & AI
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [provider, label, api_key]
          properties:
            provider:
              type: string
              enum: [gemini, openai, openrouter]
            label:
              type: string
            api_key:
              type: string
    responses:
      201:
        description: Key added
    """
    body = request.get_json(silent=True) or {}
    if not body.get("api_key") or not body.get("provider"):
        return jsonify({"error": "provider and api_key are required."}), 400
    created = get_supabase().insert(
        "ai_provider_keys",
        {
            "provider": body["provider"],
            "label": body.get("label") or f"{body['provider']} key",
            "api_key": body["api_key"],
        },
        use_service_role=True,
    )
    return jsonify({"key": created}), 201


@jobs_bp.patch("/ai-keys/<key_id>")
@require_admin
def update_ai_key(key_id: str):
    """
    Admin: update an AI provider key (toggle is_active, rename label, clear cooldown)
    ---
    tags:
      - Jobs & AI
    security:
      - BearerAuth: []
    parameters:
      - name: key_id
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
        description: Key updated
      404:
        description: Not found
    """
    if not _UUID_RE.match(key_id):
        return jsonify({"error": "Invalid key ID."}), 400
    body = request.get_json(silent=True) or {}
    allowed = {"label", "is_active", "cooldown_until", "last_error"}
    patch = {k: v for k, v in body.items() if k in allowed}
    if not patch:
        return jsonify({"error": "No valid fields provided."}), 400
    updated = get_supabase().update("ai_provider_keys", {"id": f"eq.{key_id}"}, patch, use_service_role=True)
    if not updated:
        return jsonify({"error": "Key not found."}), 404
    return jsonify({"key": updated[0] if isinstance(updated, list) else updated})


@jobs_bp.delete("/ai-keys/<key_id>")
@require_admin
def delete_ai_key(key_id: str):
    """
    Admin: delete an AI provider key
    ---
    tags:
      - Jobs & AI
    security:
      - BearerAuth: []
    parameters:
      - name: key_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Deleted
    """
    get_supabase().delete("ai_provider_keys", {"id": f"eq.{key_id}"}, use_service_role=True)
    return jsonify({"deleted": True})


@jobs_bp.get("/ai-usage")
@require_admin
def get_ai_usage():
    """
    Admin: read daily AI usage and limits
    ---
    tags:
      - Jobs & AI
    security:
      - BearerAuth: []
    responses:
      200:
        description: AI usage and limits
    """
    sb = get_supabase()
    daily = sb.select("ai_usage_daily", select="*", order="day.desc", limit=30, bearer_token=g.access_token)
    limits = sb.select("ai_usage_limits", select="*", bearer_token=g.access_token)
    return jsonify({"daily": daily, "limits": limits})


@jobs_bp.put("/ai-usage/limits")
@require_admin
def update_ai_usage_limits():
    """
    Admin: upsert ai_usage_limits configuration
    ---
    tags:
      - Jobs & AI
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
    responses:
      200:
        description: Limits updated
    """
    body = request.get_json(silent=True) or {}
    saved = get_supabase().upsert("ai_usage_limits", body, bearer_token=g.access_token)
    return jsonify({"limits": saved})
