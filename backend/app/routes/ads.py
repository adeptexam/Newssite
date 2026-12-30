"""Ad slot delivery, event logging, and admin ad management routes."""

from __future__ import annotations

import re
import uuid
from datetime import datetime, timezone

from flask import Blueprint, g, jsonify, request

from ..auth import get_supabase, optional_auth, require_admin

ads_bp = Blueprint("ads", __name__, url_prefix="/api/ads")


_UUID_RE = re.compile(r"^[0-9a-f-]{36}$", re.IGNORECASE)


@ads_bp.get("/")
def list_active_ads():
    """
    List currently active scheduled ads (optionally filtered by slot)
    ---
    tags:
      - Ads
    parameters:
      - name: slot
        in: query
        type: string
    responses:
      200:
        description: Active ads
    """
    slot = request.args.get("slot")
    filters: dict[str, str] = {"is_active": "eq.true"}
    if slot:
        filters["slot"] = f"eq.{slot}"
    rows = get_supabase().select("ads", select="*", filters=filters, order="sort_order.asc")
    now = datetime.now(timezone.utc)
    active = []
    for ad in rows:
        starts_at = ad.get("starts_at")
        ends_at = ad.get("ends_at")
        if starts_at and datetime.fromisoformat(starts_at.replace("Z", "+00:00")) > now:
            continue
        if ends_at and datetime.fromisoformat(ends_at.replace("Z", "+00:00")) < now:
            continue
        active.append(ad)
    return jsonify({"ads": active})


@ads_bp.post("/events")
@optional_auth
def log_ad_event():
    """
    Log an ad impression or click event via Supabase RPC
    ---
    tags:
      - Ads
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [ad_id, event_type]
          properties:
            ad_id:
              type: string
            event_type:
              type: string
              enum: [impression, click]
            slot:
              type: string
    responses:
      204:
        description: Event logged
    """
    body = request.get_json(silent=True) or {}
    ad_id = body.get("ad_id")
    event_type = body.get("event_type")
    if not ad_id or event_type not in {"impression", "click"}:
        return jsonify({"error": "Valid ad_id and event_type (impression|click) required."}), 400
    get_supabase().rpc(
        "log_ad_event",
        {"_ad_id": ad_id, "_event_type": event_type, "_slot": body.get("slot", "")},
        bearer_token=g.access_token,
    )
    return "", 204


@ads_bp.get("/all")
@require_admin
def list_all_ads():
    """
    Admin: list all ads (active and inactive)
    ---
    tags:
      - Ads
    security:
      - BearerAuth: []
    responses:
      200:
        description: All ads
    """
    rows = get_supabase().select(
        "ads",
        select="*",
        order="slot.asc,sort_order.asc",
        bearer_token=g.access_token,
    )
    return jsonify({"ads": rows})


@ads_bp.post("/")
@require_admin
def create_ad():
    """
    Admin: create a new ad
    ---
    tags:
      - Ads
    security:
      - BearerAuth: []
    parameters:
      - in: body
        name: body
        required: true
        schema:
          type: object
          required: [name, slot]
          properties:
            name:
              type: string
            slot:
              type: string
            image_url:
              type: string
            link_url:
              type: string
            html:
              type: string
            is_active:
              type: boolean
            sort_order:
              type: integer
    responses:
      201:
        description: Ad created
    """
    body = request.get_json(silent=True) or {}
    if not body.get("name") or not body.get("slot"):
        return jsonify({"error": "name and slot are required."}), 400
    created = get_supabase().insert("ads", body, bearer_token=g.access_token)
    return jsonify({"ad": created}), 201


@ads_bp.patch("/<ad_id>")
@require_admin
def update_ad(ad_id: str):
    """
    Admin: update an existing ad
    ---
    tags:
      - Ads
    security:
      - BearerAuth: []
    parameters:
      - name: ad_id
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
        description: Ad updated
      404:
        description: Ad not found
    """
    if not _UUID_RE.match(ad_id):
        return jsonify({"error": "Invalid ad ID."}), 400
    body = request.get_json(silent=True) or {}
    if not body:
        return jsonify({"error": "Update payload is required."}), 400
    updated = get_supabase().update("ads", {"id": f"eq.{ad_id}"}, body, bearer_token=g.access_token)
    if not updated:
        return jsonify({"error": "Ad not found."}), 404
    return jsonify({"ad": updated[0] if isinstance(updated, list) else updated})


@ads_bp.delete("/<ad_id>")
@require_admin
def delete_ad(ad_id: str):
    """
    Admin: delete an ad
    ---
    tags:
      - Ads
    security:
      - BearerAuth: []
    parameters:
      - name: ad_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Ad deleted
      404:
        description: Ad not found
    """
    if not _UUID_RE.match(ad_id):
        return jsonify({"error": "Invalid ad ID."}), 400
    deleted = get_supabase().delete("ads", {"id": f"eq.{ad_id}"}, bearer_token=g.access_token)
    if not deleted:
        return jsonify({"error": "Ad not found."}), 404
    return jsonify({"deleted": True})


@ads_bp.post("/upload")
@require_admin
def upload_ad_image():
    """
    Admin: upload an ad banner image to ad-images bucket and return signed URL
    ---
    tags:
      - Ads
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
        description: Uploaded ad image URL
    """
    file = request.files.get("file")
    if not file:
        return jsonify({"error": "Image file is required."}), 400
    ctype = (file.mimetype or "").lower()
    if not ctype.startswith("image/"):
        return jsonify({"error": "Upload an image file only."}), 400
    data = file.read()
    if len(data) > 5 * 1024 * 1024:
        return jsonify({"error": "Image must be no larger than 5 MB."}), 400
    ext = (file.filename or "jpg").rsplit(".", 1)[-1].lower()
    ext = re.sub(r"[^a-z0-9]", "", ext) or "jpg"
    path = f"{uuid.uuid4()}.{ext}"
    sb = get_supabase()
    sb.storage_upload("ad-images", path, data, content_type=ctype, bearer_token=g.access_token)
    signed_url = sb.storage_create_signed_url(
        "ad-images", path, expires_in=60 * 60 * 24 * 365 * 10, bearer_token=g.access_token
    )
    return jsonify({"url": signed_url, "path": path}), 201


@ads_bp.get("/events")
@require_admin
def list_ad_events():
    """
    Admin: read ad_events analytics
    ---
    tags:
      - Ads
    security:
      - BearerAuth: []
    parameters:
      - name: limit
        in: query
        type: integer
        default: 200
    responses:
      200:
        description: Ad events list
    """
    limit = min(max(request.args.get("limit", default=200, type=int), 1), 1000)
    rows = get_supabase().select(
        "ad_events",
        select="*",
        order="created_at.desc",
        limit=limit,
        bearer_token=g.access_token,
    )
    return jsonify({"events": rows})
