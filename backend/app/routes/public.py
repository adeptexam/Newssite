"""Public navigation, article, guest reaction, font proxy, and XML feed routes."""

from __future__ import annotations

import json
import re
import uuid

from flask import Blueprint, Response, g, jsonify, make_response, request

from ..auth import get_supabase, optional_auth, require_auth
from ..security import sha256_hex

public_bp = Blueprint("public", __name__, url_prefix="/api/public")

POST_CARD_FIELDS = (
    "id,title,slug,excerpt,image_url,category_id,author_id,author_name,status,"
    "is_featured,is_breaking,total_views,is_sample,source_name,source_url,"
    "seo_keywords,audio_url,audio_status,video_url,published_at,scheduled_at,"
    "created_at,updated_at,categories(id,name,name_np,slug,color)"
)
POST_DETAIL_FIELDS = (
    f"content,attachments,meta_title,meta_description,optimization_data,optimization_status,{POST_CARD_FIELDS}"
)
_UUID_RE = re.compile(r"^[0-9a-f-]{36}$", re.IGNORECASE)
_FEELINGS = {"happy", "sad", "surprised", "excited", "angry"}


@public_bp.get("/posts")
def list_posts():
    """
    List published posts
    ---
    tags:
      - Public
    parameters:
      - name: limit
        in: query
        type: integer
        default: 20
      - name: offset
        in: query
        type: integer
        default: 0
      - name: featured
        in: query
        type: boolean
      - name: breaking
        in: query
        type: boolean
      - name: category_slug
        in: query
        type: string
      - name: author_id
        in: query
        type: string
      - name: q
        in: query
        type: string
        description: Search query matched against title and excerpt
    responses:
      200:
        description: List of published posts
    """
    sb = get_supabase()
    limit = min(max(request.args.get("limit", default=20, type=int), 1), 100)
    offset = max(request.args.get("offset", default=0, type=int), 0)
    filters: list[tuple[str, str]] = [("status", "eq.published")]

    if request.args.get("featured") in {"true", "1"}:
        filters.append(("is_featured", "eq.true"))
    if request.args.get("breaking") in {"true", "1"}:
        filters.append(("is_breaking", "eq.true"))
    if author_id := request.args.get("author_id"):
        filters.append(("author_id", f"eq.{author_id}"))
    if q := (request.args.get("q") or "").strip():
        escaped = q.replace(",", " ")
        filters.append(("or", f"(title.ilike.*{escaped}*,excerpt.ilike.*{escaped}*)"))

    if category_slug := request.args.get("category_slug"):
        cats = sb.select("categories", select="id,parent_id", filters={"slug": f"eq.{category_slug}"})
        if not cats:
            return jsonify({"posts": [], "count": 0})
        cat_id = cats[0]["id"]
        children = sb.select("categories", select="id", filters={"parent_id": f"eq.{cat_id}"})
        ids = [cat_id, *[c["id"] for c in children]]
        filters.append(("category_id", f"in.({','.join(ids)})"))

    rows = sb.select(
        "posts",
        select=POST_CARD_FIELDS,
        filters=filters,
        order="published_at.desc.nullslast,created_at.desc",
        limit=limit,
        offset=offset,
    )
    return jsonify({"posts": rows, "count": len(rows)})


@public_bp.get("/posts/<slug>")
def get_post(slug: str):
    """
    Get a single published post (with previous_slugs fallback, optimized_related, and corrections)
    ---
    tags:
      - Public
    parameters:
      - name: slug
        in: path
        required: true
        type: string
      - name: track_view
        in: query
        type: boolean
        default: true
    responses:
      200:
        description: Post detail with corrections and optimized_related
      404:
        description: Post not found
    """
    sb = get_supabase()
    rows = sb.select(
        "posts",
        select=POST_DETAIL_FIELDS,
        filters={"slug": f"eq.{slug}", "status": "eq.published"},
        limit=1,
    )
    if not rows:
        contains_json = json.dumps({"previous_slugs": [slug]})
        rows = sb.select(
            "posts",
            select=POST_DETAIL_FIELDS,
            filters={"optimization_data": f"cs.{contains_json}", "status": "eq.published"},
            limit=1,
        )
    if not rows:
        return jsonify({"error": "Post not found."}), 404

    post = rows[0]
    if request.args.get("track_view", "true").lower() in {"true", "1"}:
        sb.rpc("increment_post_views", {"_slug": post["slug"]})

    corrections = sb.select(
        "post_corrections",
        select="id,note,created_at",
        filters={"post_id": f"eq.{post['id']}"},
        order="created_at.desc",
    )

    opt = post.get("optimization_data") or {}
    related_slugs = opt.get("related_slugs") if isinstance(opt, dict) else []
    optimized_related = []
    if isinstance(related_slugs, list) and related_slugs:
        slug_list = ",".join(str(s) for s in related_slugs[:5])
        optimized_related = sb.select(
            "posts",
            select="title,slug",
            filters=[
                ("slug", f"in.({slug_list})"),
                ("status", "eq.published"),
                ("id", f"neq.{post['id']}"),
            ],
            limit=3,
        )

    return jsonify({
        "post": post,
        "corrections": corrections,
        "optimized_related": optimized_related,
    })


@public_bp.get("/categories")
def list_categories():
    """
    List all categories ordered by sort_order
    ---
    tags:
      - Public
    responses:
      200:
        description: Categories list
    """
    rows = get_supabase().select("categories", select="*", order="sort_order.asc")
    return jsonify({"categories": rows})


@public_bp.get("/categories/follows")
@require_auth
def list_followed_categories():
    """
    List category IDs followed by the authenticated reader
    ---
    tags:
      - Public
    security:
      - BearerAuth: []
    responses:
      200:
        description: Followed categories
    """
    rows = get_supabase().select(
        "category_follows",
        select="category_id,created_at",
        filters={"user_id": f"eq.{g.user['id']}"},
        bearer_token=g.access_token,
    )
    return jsonify({"follows": rows})


@public_bp.post("/categories/<category_id>/follow")
@require_auth
def follow_category(category_id: str):
    """
    Follow a category for the authenticated reader
    ---
    tags:
      - Public
    security:
      - BearerAuth: []
    parameters:
      - name: category_id
        in: path
        required: true
        type: string
    responses:
      201:
        description: Followed
    """
    res = get_supabase().upsert(
        "category_follows",
        {"user_id": g.user["id"], "category_id": category_id},
        bearer_token=g.access_token,
    )
    return jsonify({"follow": res}), 201


@public_bp.delete("/categories/<category_id>/follow")
@require_auth
def unfollow_category(category_id: str):
    """
    Unfollow a category for the authenticated reader
    ---
    tags:
      - Public
    security:
      - BearerAuth: []
    parameters:
      - name: category_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Unfollowed
    """
    get_supabase().delete(
        "category_follows",
        {"user_id": f"eq.{g.user['id']}", "category_id": f"eq.{category_id}"},
        bearer_token=g.access_token,
    )
    return jsonify({"unfollowed": True})


@public_bp.get("/authors/<author_id>")
def get_author(author_id: str):
    """
    Get public author profile and published posts
    ---
    tags:
      - Public
    parameters:
      - name: author_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Author profile and posts
      404:
        description: Author not found
    """
    sb = get_supabase()
    profiles = sb.rpc("author_profile", {"_id": author_id})
    if not profiles:
        return jsonify({"error": "Author not found."}), 404
    posts = sb.select(
        "posts",
        select=POST_CARD_FIELDS,
        filters={"author_id": f"eq.{author_id}", "status": "eq.published"},
        order="published_at.desc.nullslast",
        limit=50,
    )
    return jsonify({"author": profiles[0], "posts": posts})


@public_bp.get("/pages/<slug>")
def get_site_page(slug: str):
    """
    Get a published static or custom site page by slug
    ---
    tags:
      - Public
    parameters:
      - name: slug
        in: path
        required: true
        type: string
    responses:
      200:
        description: Site page content
      404:
        description: Page not found
    """
    rows = get_supabase().select("site_pages", select="*", filters={"slug": f"eq.{slug}"}, limit=1)
    if not rows:
        return jsonify({"error": "Page not found."}), 404
    return jsonify({"page": rows[0]})


@public_bp.post("/pages/<slug>/view")
def record_page_view(slug: str):
    """
    Record a page view for a static/custom page
    ---
    tags:
      - Public
    parameters:
      - name: slug
        in: path
        required: true
        type: string
    responses:
      204:
        description: Recorded
    """
    get_supabase().rpc("record_page_view", {"_slug": slug})
    return "", 204


@public_bp.get("/settings")
def get_public_settings():
    """
    Get public site settings (brand, menus, layout options)
    ---
    tags:
      - Public
    responses:
      200:
        description: Key-value map of site_settings
    """
    rows = get_supabase().select("site_settings", select="key,value")
    return jsonify({"settings": {r["key"]: r["value"] for r in rows}})


@public_bp.get("/homepage-sections")
def get_homepage_sections():
    """
    Get configured homepage sections in display order
    ---
    tags:
      - Public
    responses:
      200:
        description: Homepage sections
    """
    rows = get_supabase().select("homepage_sections", select="*", order="sort_order.asc")
    return jsonify({"sections": rows})


@public_bp.get("/web-stories")
def get_web_stories():
    """
    Get published web stories
    ---
    tags:
      - Public
    responses:
      200:
        description: Web stories list
    """
    rows = get_supabase().select(
        "web_stories",
        select="*",
        filters={"is_published": "eq.true"},
        order="sort_order.asc,created_at.desc",
    )
    return jsonify({"stories": rows})


@public_bp.get("/appearance")
def get_appearance():
    """
    Get published header/footer appearance configuration
    ---
    tags:
      - Public
    responses:
      200:
        description: Published appearance rules and templates
    """
    data = get_supabase().rpc("published_appearance")
    return jsonify({"appearance": data})


@public_bp.post("/posts/<post_id>/read")
@optional_auth
def record_post_read(post_id: str):
    """
    Record a post read event
    ---
    tags:
      - Engagement
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        schema:
          type: object
          properties:
            session_id:
              type: string
            duration_seconds:
              type: integer
    responses:
      204:
        description: Read recorded
    """
    body = request.get_json(silent=True) or {}
    get_supabase().rpc(
        "record_post_read",
        {
            "_post_id": post_id,
            "_session_id": body.get("session_id", ""),
            "_duration_seconds": int(body.get("duration_seconds", 0)),
        },
        bearer_token=g.access_token,
    )
    return "", 204


@public_bp.post("/posts/<post_id>/like")
@optional_auth
def like_post(post_id: str):
    """
    Like a post and return updated like count
    ---
    tags:
      - Engagement
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Updated like count
    """
    likes = get_supabase().rpc("like_post", {"_post_id": post_id}, bearer_token=g.access_token)
    return jsonify({"likes": likes})


@public_bp.delete("/posts/<post_id>/like")
@require_auth
def unlike_post(post_id: str):
    """
    Remove the authenticated reader's like from a post
    ---
    tags:
      - Engagement
    security:
      - BearerAuth: []
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Like removed
    """
    if not _UUID_RE.match(post_id):
        return jsonify({"error": "Invalid post ID."}), 400
    get_supabase().delete(
        "post_reactions",
        {"post_id": f"eq.{post_id}", "user_id": f"eq.{g.user['id']}"},
        bearer_token=g.access_token,
    )
    return jsonify({"deleted": True})


@public_bp.get("/posts/<post_id>/my-feeling")
@optional_auth
def get_my_feeling(post_id: str):
    """
    Get the current reader's feeling on a post (authenticated or guest cookie)
    ---
    tags:
      - Engagement
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Current feeling or null
    """
    if not _UUID_RE.match(post_id):
        return jsonify({"error": "Invalid post ID."}), 400
    sb = get_supabase()
    if g.user and g.access_token:
        rows = sb.select(
            "reader_feelings",
            select="feeling",
            filters={"post_id": f"eq.{post_id}", "user_id": f"eq.{g.user['id']}"},
            limit=1,
            bearer_token=g.access_token,
        )
        return jsonify({"feeling": rows[0]["feeling"] if rows else None})

    visitor = request.cookies.get("ronb_reader") or ""
    if not _UUID_RE.match(visitor):
        return jsonify({"feeling": None})
    visitor_hash = sha256_hex(visitor)
    rows = sb.select(
        "guest_post_feelings",
        select="feeling",
        filters={"post_id": f"eq.{post_id}", "visitor_hash": f"eq.{visitor_hash}"},
        limit=1,
        use_service_role=True,
    )
    return jsonify({"feeling": rows[0]["feeling"] if rows else None})


@public_bp.post("/posts/<post_id>/guest-react")
def guest_react_to_post(post_id: str):
    """
    Read or toggle a guest reaction using HTTP-only ronb_reader cookie + SHA-256 visitor_hash
    ---
    tags:
      - Engagement
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
      - in: body
        name: body
        schema:
          type: object
          properties:
            feeling:
              type: string
              enum: [happy, sad, surprised, excited, angry]
    responses:
      200:
        description: Current visitor feeling
    """
    if not _UUID_RE.match(post_id):
        return jsonify({"error": "Invalid post ID."}), 400
    body = request.get_json(silent=True) or {}
    feeling = body.get("feeling")
    if feeling is not None and feeling not in _FEELINGS:
        return jsonify({"error": "Invalid feeling."}), 400

    visitor = request.cookies.get("ronb_reader") or ""
    new_cookie = False
    if not _UUID_RE.match(visitor):
        visitor = str(uuid.uuid4())
        new_cookie = True

    visitor_hash = sha256_hex(visitor)
    sb = get_supabase()
    if feeling:
        sb.rpc(
            "react_guest_to_post",
            {"_post_id": post_id, "_visitor_hash": visitor_hash, "_feeling": feeling},
            use_service_role=True,
        )
    rows = sb.select(
        "guest_post_feelings",
        select="feeling",
        filters={"post_id": f"eq.{post_id}", "visitor_hash": f"eq.{visitor_hash}"},
        limit=1,
        use_service_role=True,
    )
    resp = make_response(jsonify({"feeling": rows[0]["feeling"] if rows else None}))
    resp.headers["Cache-Control"] = "no-store"
    if new_cookie:
        resp.set_cookie(
            "ronb_reader",
            visitor,
            httponly=True,
            samesite="Lax",
            secure=request.is_secure,
            path="/",
            max_age=31536000,
        )
    return resp


@public_bp.get("/posts/<post_id>/reactions")
def list_post_reactions(post_id: str):
    """
    Get reaction and feeling counts for a post
    ---
    tags:
      - Engagement
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Reaction and feeling counts
    """
    if not _UUID_RE.match(post_id):
        return jsonify({"error": "Invalid post ID."}), 400
    sb = get_supabase()
    reactions = sb.select("post_reactions", select="*", filters={"post_id": f"eq.{post_id}"})
    feelings = sb.select("post_feelings", select="*", filters={"post_id": f"eq.{post_id}"})
    return jsonify({"reactions": reactions, "feelings": feelings})


@public_bp.post("/posts/<post_id>/react")
@optional_auth
def react_to_post(post_id: str):
    """
    Add or toggle a reaction on a post (authenticated user or guest cookie fallback)
    ---
    tags:
      - Engagement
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
          properties:
            feeling:
              type: string
              enum: [happy, sad, surprised, excited, angry]
            reaction:
              type: string
    responses:
      200:
        description: Updated reaction state
    """
    if g.user and g.access_token:
        body = request.get_json(silent=True) or {}
        feeling = (body.get("feeling") or body.get("reaction") or "").strip()
        if not feeling:
            return jsonify({"error": "feeling is required."}), 400
        data = get_supabase().rpc(
            "react_to_post",
            {"_post_id": post_id, "_reaction": feeling},
            bearer_token=g.access_token,
        )
        return jsonify({"result": data})
    return guest_react_to_post(post_id)


@public_bp.delete("/posts/<post_id>/react")
@optional_auth
def delete_post_reaction(post_id: str):
    """
    Remove the authenticated user's or guest's feeling on a post
    ---
    tags:
      - Engagement
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Reaction removed
    """
    if not _UUID_RE.match(post_id):
        return jsonify({"error": "Invalid post ID."}), 400
    sb = get_supabase()
    if g.user and g.access_token:
        sb.delete(
            "reader_feelings",
            {"post_id": f"eq.{post_id}", "user_id": f"eq.{g.user['id']}"},
            bearer_token=g.access_token,
        )
        return jsonify({"feeling": None, "deleted": True})

    visitor = request.cookies.get("ronb_reader") or ""
    if _UUID_RE.match(visitor):
        sb.delete(
            "guest_post_feelings",
            {"post_id": f"eq.{post_id}", "visitor_hash": f"eq.{sha256_hex(visitor)}"},
            use_service_role=True,
        )
    return jsonify({"feeling": None, "deleted": True})


@public_bp.get("/posts/<post_id>/comments")
def list_post_comments(post_id: str):
    """
    List approved comments for a post
    ---
    tags:
      - Engagement
    parameters:
      - name: post_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: List of approved comments
    """
    rows = get_supabase().select(
        "post_comments",
        select="*",
        filters={"post_id": f"eq.{post_id}", "status": "eq.approved"},
        order="created_at.asc",
    )
    return jsonify({"comments": rows})


@public_bp.post("/posts/<post_id>/comments")
@optional_auth
def create_post_comment(post_id: str):
    """
    Submit a new comment on a post
    ---
    tags:
      - Engagement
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
          required: [body]
          properties:
            body:
              type: string
            author_name:
              type: string
            parent_id:
              type: string
    responses:
      201:
        description: Comment created
    """
    payload = request.get_json(silent=True) or {}
    text = (payload.get("body") or "").strip()
    if not text:
        return jsonify({"error": "Comment body is required."}), 400
    row = {
        "post_id": post_id,
        "body": text,
        "author_name": (payload.get("author_name") or "पाठक").strip(),
        "parent_id": payload.get("parent_id"),
    }
    if g.user:
        row["user_id"] = g.user["id"]
    created = get_supabase().insert("post_comments", row, bearer_token=g.access_token)
    return jsonify({"comment": created}), 201


@public_bp.delete("/comments/<comment_id>")
@require_auth
def delete_own_comment(comment_id: str):
    """
    Delete a comment owned by the authenticated reader
    ---
    tags:
      - Engagement
    security:
      - BearerAuth: []
    parameters:
      - name: comment_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Comment deleted
      404:
        description: Comment not found or not owned by caller
    """
    if not _UUID_RE.match(comment_id):
        return jsonify({"error": "Invalid comment ID."}), 400
    deleted = get_supabase().delete(
        "post_comments",
        {"id": f"eq.{comment_id}", "user_id": f"eq.{g.user['id']}"},
        bearer_token=g.access_token,
    )
    if not deleted:
        return jsonify({"error": "Comment not found."}), 404
    return jsonify({"deleted": True})


@public_bp.post("/comments/<comment_id>/vote")
@optional_auth
def vote_comment(comment_id: str):
    """
    Upvote or downvote a comment
    ---
    tags:
      - Engagement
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
          required: [vote]
          properties:
            vote:
              type: integer
              enum: [1, -1]
    responses:
      200:
        description: Vote recorded
    """
    body = request.get_json(silent=True) or {}
    vote = int(body.get("vote", 1))
    data = get_supabase().rpc(
        "vote_comment",
        {"_comment_id": comment_id, "_vote": vote},
        bearer_token=g.access_token,
    )
    return jsonify({"result": data})


@public_bp.delete("/comments/<comment_id>/vote")
@require_auth
def delete_comment_vote(comment_id: str):
    """
    Remove the authenticated reader's vote from a comment
    ---
    tags:
      - Engagement
    security:
      - BearerAuth: []
    parameters:
      - name: comment_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Vote removed
    """
    if not _UUID_RE.match(comment_id):
        return jsonify({"error": "Invalid comment ID."}), 400
    get_supabase().delete(
        "comment_votes",
        {"comment_id": f"eq.{comment_id}", "user_id": f"eq.{g.user['id']}"},
        bearer_token=g.access_token,
    )
    return jsonify({"deleted": True})


@public_bp.get("/fonts/<font_id>")
def proxy_font_file(font_id: str):
    """
    Proxy custom font file from Supabase font-file edge function
    ---
    tags:
      - Public
    parameters:
      - name: font_id
        in: path
        required: true
        type: string
    responses:
      200:
        description: Font binary stream
    """
    resp = get_supabase().fetch_edge_function("font-file", {"id": font_id})
    return Response(
        resp.content,
        status=resp.status_code,
        mimetype=resp.headers.get("content-type", "application/octet-stream"),
    )


@public_bp.get("/<any('rss.xml','sitemap.xml','sitemap-posts.xml','news-sitemap.xml'):feed_name>")
def proxy_feed(feed_name: str):
    """
    Proxy live RSS and XML sitemaps from the Supabase feeds edge function
    ---
    tags:
      - Public
    parameters:
      - name: feed_name
        in: path
        required: true
        type: string
        enum: [rss.xml, sitemap.xml, sitemap-posts.xml, news-sitemap.xml]
    responses:
      200:
        description: XML feed response
    """
    feed_type = feed_name.replace(".xml", "")
    resp = get_supabase().fetch_edge_function("feeds", {"type": feed_type})
    return Response(
        resp.content,
        status=resp.status_code,
        mimetype=resp.headers.get("content-type", "application/xml"),
    )
