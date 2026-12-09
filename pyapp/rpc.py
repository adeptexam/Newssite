"""Database functions the newsroom UI calls through supabase.rpc."""

from __future__ import annotations

import json
import sqlite3
from datetime import datetime, timedelta, timezone
from typing import Any

from pyapp.engine import NEWSROOM, now

STAFF = {"superadmin", "admin", "editor"}


def call(conn: sqlite3.Connection, name: str, args: dict[str, Any], actor: dict[str, Any]) -> Any:
    fn = {
        "author_profile": author_profile,
        "my_permissions": my_permissions,
        "has_role": has_role,
        "has_permission": has_permission,
        "is_staff": is_staff,
        "is_writer": is_writer,
        "is_reporter": is_reporter,
        "hit_rate_limit": hit_rate_limit,
        "increment_post_views": increment_post_views,
        "like_post": like_post,
        "log_ad_event": log_ad_event,
        "post_view_counts": post_view_counts,
        "publish_due_posts": publish_due_posts,
        "published_appearance": published_appearance,
        "react_to_post": react_to_post,
        "reassign_user_content": reassign_user_content,
        "record_page_view": record_page_view,
        "record_post_read": record_post_read,
        "post_read_stats": post_read_stats,
        "perm_aliases": perm_aliases,
    }.get(name)
    if not fn:
        raise ValueError(f"Unknown function {name}")
    return fn(conn, args or {}, actor)


def _roles(conn: sqlite3.Connection, user_id: str | None) -> list[str]:
    if not user_id:
        return []
    return [r[0] for r in conn.execute("SELECT role FROM user_roles WHERE user_id = ?", (user_id,)).fetchall()]


def author_profile(conn, args, _actor):
    row = conn.execute(
        """SELECT p.id, COALESCE(NULLIF(trim(p.full_name), ''), 'लेखक') AS username, p.avatar_url,
                  p.created_at AS joined_at, p.bio, p.facebook_url, p.twitter_url, p.youtube_url, p.website_url,
                  (SELECT r.role FROM user_roles r WHERE r.user_id = p.id ORDER BY r.role LIMIT 1) AS role
           FROM profiles p WHERE p.id = ?""",
        (args.get("_id"),),
    ).fetchone()
    if not row:
        return []
    return [dict(row)]


def my_permissions(conn, _args, actor):
    user_id = actor.get("user_id")
    if not user_id:
        return []
    roles = _roles(conn, user_id)
    found: set[str] = set()
    for role in roles:
        row = conn.execute("SELECT permissions FROM role_permissions WHERE role = ?", (role,)).fetchone()
        if row and row["permissions"]:
            try:
                found.update(json.loads(row["permissions"]))
            except json.JSONDecodeError:
                pass
    custom = conn.execute(
        """SELECT c.permissions FROM user_custom_roles u
           JOIN custom_roles c ON c.id = u.role_id WHERE u.user_id = ?""",
        (user_id,),
    ).fetchall()
    for row in custom:
        try:
            found.update(json.loads(row["permissions"] or "[]"))
        except json.JSONDecodeError:
            pass
    return sorted(found)


def has_role(conn, args, _actor):
    return args.get("_role") in _roles(conn, args.get("_user_id"))


def has_permission(conn, args, actor):
    return args.get("_perm") in my_permissions(conn, {}, {"user_id": args.get("_user_id") or actor.get("user_id")})


def is_staff(conn, args, _actor):
    return bool(set(_roles(conn, args.get("_user_id"))) & STAFF)


def is_writer(conn, args, _actor):
    return "writer" in _roles(conn, args.get("_user_id"))


def is_reporter(conn, args, _actor):
    return "reporter" in _roles(conn, args.get("_user_id"))


def hit_rate_limit(conn, args, _actor):
    bucket = str(args.get("_bucket") or "")
    maximum = int(args.get("_max") or 1)
    window = int(args.get("_window_seconds") or 60)
    cutoff = (datetime.now(timezone.utc) - timedelta(seconds=window)).replace(microsecond=0).isoformat().replace("+00:00", "Z")
    count = conn.execute(
        "SELECT count(*) FROM auth_rate_limits WHERE bucket = ? AND created_at >= ?",
        (bucket, cutoff),
    ).fetchone()[0]
    if count >= maximum:
        return False
    conn.execute("INSERT INTO auth_rate_limits (bucket, created_at) VALUES (?, ?)", (bucket, now()))
    conn.commit()
    return True


def increment_post_views(conn, args, _actor):
    conn.execute(
        """UPDATE posts
           SET views = COALESCE(views, 0) + 1,
               total_views = COALESCE(views, 0) + 1 + COALESCE(manual_views, 0)
           WHERE slug = ? AND status = 'published'""",
        (args.get("_slug"),),
    )
    conn.commit()
    return None


def like_post(conn, args, _actor):
    post_id = args.get("_post_id")
    row = conn.execute("SELECT likes FROM post_reactions WHERE post_id = ?", (post_id,)).fetchone()
    likes = (row["likes"] if row else 0) + 1
    conn.execute(
        """INSERT INTO post_reactions (post_id, likes, updated_at) VALUES (?, ?, ?)
           ON CONFLICT(post_id) DO UPDATE SET likes = excluded.likes, updated_at = excluded.updated_at""",
        (post_id, likes, now()),
    )
    conn.commit()
    return likes


def log_ad_event(conn, args, _actor):
    conn.execute(
        """INSERT INTO ad_events (id, ad_id, slot, kind, device, source, created_at)
           VALUES (lower(hex(randomblob(16))), ?, ?, ?, ?, ?, ?)""",
        (
            args.get("_ad_id"),
            args.get("_slot") or "",
            args.get("_kind") or "impression",
            args.get("_device") or "desktop",
            args.get("_source") or "site",
            now(),
        ),
    )
    conn.commit()
    return None


def post_view_counts(conn, args, actor):
    roles = set(actor.get("roles") or [])
    if "superadmin" not in roles and not actor.get("service"):
        raise PermissionError("Only a superadmin can read raw view counts")
    row = conn.execute(
        "SELECT views, manual_views, total_views FROM posts WHERE id = ?",
        (args.get("_post_id"),),
    ).fetchone()
    if not row:
        return []
    return [
        {
            "views": row["views"] or 0,
            "manual_views": row["manual_views"] or 0,
            "total_views": row["total_views"] or ((row["views"] or 0) + (row["manual_views"] or 0)),
        }
    ]


def publish_due_posts(conn, _args, _actor):
    conn.execute(
        """UPDATE posts
           SET status = 'published', published_at = COALESCE(scheduled_at, published_at, ?), scheduled_at = NULL
           WHERE status = 'scheduled' AND scheduled_at IS NOT NULL AND scheduled_at <= ?""",
        (now(), now()),
    )
    conn.commit()
    return None


def published_appearance(conn, _args, _actor):
    rows = conn.execute(
        "SELECT id, kind, name, published FROM appearance_templates WHERE published IS NOT NULL AND published != ''"
    ).fetchall()
    out = []
    for row in rows:
        config = row["published"]
        try:
            config = json.loads(config) if isinstance(config, str) else config
        except json.JSONDecodeError:
            continue
        out.append({"id": row["id"], "kind": row["kind"], "name": row["name"], "config": config})
    return out


def react_to_post(conn, args, _actor):
    post_id = args.get("_post_id")
    feeling = args.get("_feeling")
    conn.execute(
        """INSERT INTO post_feelings (post_id, feeling, count, updated_at) VALUES (?, ?, 1, ?)
           ON CONFLICT(post_id, feeling) DO UPDATE SET count = count + 1, updated_at = excluded.updated_at""",
        (post_id, feeling, now()),
    )
    conn.commit()
    return None


def reassign_user_content(conn, args, _actor):
    source = args.get("_from")
    target = args.get("_to")
    name = args.get("_name")
    conn.execute(
        "UPDATE posts SET author_id = ?, author_name = COALESCE(?, author_name) WHERE author_id = ?",
        (target, name, source),
    )
    if "media_assets" in {r[0] for r in conn.execute("SELECT name FROM sqlite_master WHERE type='table'")}:
        cols = {r[1] for r in conn.execute("PRAGMA table_info(media_assets)")}
        if "owner_id" in cols:
            conn.execute("UPDATE media_assets SET owner_id = ? WHERE owner_id = ?", (target, source))
        elif "uploaded_by" in cols:
            conn.execute("UPDATE media_assets SET uploaded_by = ? WHERE uploaded_by = ?", (target, source))
    conn.commit()
    return {"ok": True}


def record_page_view(conn, args, _actor):
    conn.execute(
        """UPDATE site_pages
           SET view_count = COALESCE(view_count, 0) + 1
           WHERE slug = ? AND status = 'published'""",
        (args.get("_slug"),),
    )
    conn.commit()
    return None


def record_post_read(conn, args, _actor):
    post_id = args.get("_post_id")
    session = args.get("_session_id") or ""
    existing = conn.execute(
        "SELECT id FROM post_reads WHERE post_id = ? AND session_id = ?",
        (post_id, session),
    ).fetchone()
    stamp = now()
    if existing:
        conn.execute(
            """UPDATE post_reads
               SET seconds_read = ?, scroll_depth = ?, section_reached = ?, updated_at = ?
               WHERE id = ?""",
            (int(args.get("_seconds") or 0), int(args.get("_scroll_depth") or 0), args.get("_section") or "intro", stamp, existing["id"]),
        )
    else:
        conn.execute(
            """INSERT INTO post_reads
               (id, post_id, session_id, seconds_read, scroll_depth, section_reached, created_at, updated_at)
               VALUES (lower(hex(randomblob(16))), ?, ?, ?, ?, ?, ?, ?)""",
            (post_id, session, int(args.get("_seconds") or 0), int(args.get("_scroll_depth") or 0), args.get("_section") or "intro", stamp, stamp),
        )
    conn.commit()
    return None


def post_read_stats(conn, args, actor):
    roles = set(actor.get("roles") or [])
    if not actor.get("service") and not (roles & (NEWSROOM | STAFF)):
        raise PermissionError("Not allowed")
    start = args.get("_from")
    end = args.get("_to")
    where = "p.status = 'published'"
    params: list[Any] = []
    if start:
        where += " AND r.created_at >= ?"
        params.append(start)
    if end:
        where += " AND r.created_at <= ?"
        params.append(end)
    rows = conn.execute(
        f"""SELECT p.id AS post_id, p.title, p.slug, c.name_np AS category_np, p.published_at,
                  count(DISTINCT r.session_id) AS readers,
                  COALESCE(avg(r.seconds_read), 0) AS avg_seconds,
                  COALESCE(sum(r.seconds_read), 0) AS total_seconds,
                  COALESCE(avg(r.scroll_depth), 0) AS avg_scroll,
                  sum(CASE WHEN r.scroll_depth >= 25 THEN 1 ELSE 0 END) AS depth_25,
                  sum(CASE WHEN r.scroll_depth >= 50 THEN 1 ELSE 0 END) AS depth_50,
                  sum(CASE WHEN r.scroll_depth >= 75 THEN 1 ELSE 0 END) AS depth_75,
                  sum(CASE WHEN r.scroll_depth >= 100 THEN 1 ELSE 0 END) AS depth_100,
                  sum(CASE WHEN r.section_reached IN ('comments','end') THEN 1 ELSE 0 END) AS reached_comments,
                  sum(CASE WHEN r.section_reached IN ('related','comments','end') THEN 1 ELSE 0 END) AS reached_related,
                  sum(CASE WHEN r.section_reached = 'end' THEN 1 ELSE 0 END) AS reached_end
           FROM post_reads r
           JOIN posts p ON p.id = r.post_id
           LEFT JOIN categories c ON c.id = p.category_id
           WHERE {where}
           GROUP BY p.id
           ORDER BY readers DESC""",
        params,
    ).fetchall()
    return [dict(row) for row in rows]


def perm_aliases(_conn, args, _actor):
    legacy = {
        "posts.write": ["posts.create"],
        "posts.edit_all": ["posts.view", "posts.edit", "posts.publish"],
        "posts.delete": ["posts.delete"],
        "categories.manage": ["categories.create", "categories.edit", "categories.delete"],
        "comments.moderate": ["comments.view", "comments.edit", "comments.delete"],
        "ads.manage": ["ads.view", "ads.create", "ads.edit", "ads.delete"],
        "analytics.view": ["analytics.view"],
        "settings.manage": ["settings.edit"],
    }
    return legacy.get(args.get("_perm") or "", [args.get("_perm")])
