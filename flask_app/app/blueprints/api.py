"""Scheduled jobs: feed import and post-publish extras. Both require the private job token."""

import uuid
from datetime import datetime, timezone
from xml.etree import ElementTree

import urllib.request

from flask import Blueprint, current_app, jsonify, request

from ..extensions import db
from ..models import JobToken, NewsSource, Post
from ..services.sanitize import sanitize_html
from ..services.text import slugify, strip_html

api_bp = Blueprint("api", __name__)


def probe_feed(url: str):
    try:
        with urllib.request.urlopen(url, timeout=15) as resp:
            payload = resp.read()
        root = ElementTree.fromstring(payload)
        return len(root.findall(".//item")), None
    except Exception as exc:  # noqa: BLE001
        return 0, str(exc)[:200]


def _token_ok(name: str) -> bool:
    supplied = request.headers.get("x-job-token") or ""
    row = db.session.get(JobToken, name)
    expected = row.token if row else ""
    if not expected or len(supplied) != len(expected):
        return False
    # Constant-ish compare without leaking which character mismatched.
    diff = 0
    for a, b in zip(supplied, expected):
        diff |= ord(a) ^ ord(b)
    return diff == 0


def _text(node, path):
    el = node.find(path)
    return (el.text or "").strip() if el is not None and el.text else ""


def import_feeds():
    inserted = skipped = 0
    report = []
    sources = NewsSource.query.filter_by(is_active=True).all()
    for source in sources:
        try:
            with urllib.request.urlopen(source.url, timeout=20) as resp:
                payload = resp.read()
            root = ElementTree.fromstring(payload)
        except Exception as exc:  # noqa: BLE001 — a bad source must not abort the whole run
            report.append({"source": source.name, "error": str(exc)[:200]})
            continue
        items = root.findall(".//item")
        added = 0
        for item in items:
            link = _text(item, "link")
            title = _text(item, "title")
            if not link or not title:
                skipped += 1
                continue
            if Post.query.filter_by(source_url=link).first() or Post.query.filter_by(slug=slugify(title)).first():
                skipped += 1
                continue
            description = _text(item, "description")
            content = sanitize_html(description)
            superadmin = None
            from ..models import User

            superadmin = User.query.filter_by(role="superadmin").order_by(User.created_at).first()
            image_url = None
            if getattr(source, "image_mode", "keep") in {"ai", "default"}:
                image_url = "/static/l5e/featured.jpg"
            post = Post(
                id=str(uuid.uuid4()),
                title=title[:500],
                slug=slugify(title)[:280],
                excerpt=strip_html(description)[:400],
                content=content,
                status="draft",
                source_name=source.name,
                source_url=link,
                category_id=source.category_id,
                author_id=superadmin.id if superadmin else None,
                author_name=superadmin.full_name if superadmin else source.name,
                image_url=image_url,
                is_sample=False,
                created_at=datetime.now(timezone.utc),
                updated_at=datetime.now(timezone.utc),
            )
            # Unique slug if the title collided with a different URL after slugify truncation.
            if Post.query.filter_by(slug=post.slug).first():
                post.slug = f"{post.slug}-{post.id[:8]}"
            db.session.add(post)
            added += 1
            inserted += 1
            source.imported_total = (source.imported_total or 0) + 1
            source.imported_today = (source.imported_today or 0) + 1
        report.append({"source": source.name, "inserted": added})
    db.session.commit()
    return {"inserted": inserted, "skipped": skipped, "sources": len(report), "report": report}


@api_bp.post("/api/public/import-news")
def import_news():
    if not _token_ok("news_import"):
        return "Forbidden", 403
    try:
        result = import_feeds()
    except Exception:
        current_app.logger.exception("scheduled import failed")
        return jsonify({"error": "Import failed"}), 500
    return jsonify({"inserted": result["inserted"], "skipped": result["skipped"], "sources": result["sources"]})


@api_bp.post("/api/public/scheduled-extras")
def scheduled_extras():
    if not _token_ok("scheduled_extras"):
        return "Forbidden", 403
    slug = (request.get_json(silent=True) or {}).get("slug") or request.args.get("slug")
    query = Post.query.filter(Post.status == "published")
    if slug:
        query = query.filter_by(slug=slug)
    else:
        query = query.filter((Post.excerpt.is_(None)) | (Post.excerpt == "") | (Post.audio_status.is_(None)))
    updated = 0
    for post in query.limit(25):
        if not (post.excerpt or "").strip():
            text = strip_html(post.content)
            if text:
                post.excerpt = text[:320]
                updated += 1
        if not post.audio_status:
            # The original newsroom calls a private audio model. Without that gateway
            # we record that audio was not produced instead of inventing a file.
            post.audio_status = "unavailable"
            updated += 1
    db.session.commit()
    return jsonify({"updated": updated})


@api_bp.post("/api/public/story-audio")
def story_audio():
    if not _token_ok("scheduled_extras"):
        return "Forbidden", 403
    from ..services.speech import process_audio_queue

    return jsonify({"synthesized": process_audio_queue(limit=5)})


@api_bp.post("/api/public/story-audio-backfill")
def story_audio_backfill():
    if not _token_ok("scheduled_extras"):
        return "Forbidden", 403
    from ..models import StoryAudio

    queued = 0
    rows = Post.query.filter(Post.status == "published", (Post.audio_url.is_(None)) | (Post.audio_url == "")).limit(20).all()
    for post in rows:
        if not StoryAudio.query.filter_by(post_id=post.id).first():
            db.session.add(StoryAudio(post_id=post.id, status="queued"))
            queued += 1
    db.session.commit()
    return jsonify({"queued": queued})
