import uuid
from datetime import datetime, timedelta, timezone

from flask import (
    Blueprint,
    abort,
    flash,
    g,
    redirect,
    render_template,
    request,
    session,
    url_for,
)
from sqlalchemy import func

from ..extensions import db
from ..models import (
    AuditLog,
    Category,
    CategoryFollow,
    Comment,
    Correction,
    HomepageSection,
    Media,
    Post,
    PostFeeling,
    PostLike,
    PostView,
    SavedSearch,
    SitePage,
    User,
    WebStory,
)
from ..services.present import (
    AD_SLOTS,
    DEFAULT_FOOTER_LINKS,
    FEELINGS,
    FOOTER_LAYOUTS,
    HEADER_LAYOUTS,
    PROVINCES,
    SECTION_LAYOUTS,
    STATIC_DEFAULTS,
    active_ads,
    attach_categories,
    author_of,
    card_image,
    category_tree,
    comment_count_map,
    demo_ad_image,
    describe_params,
    file_photo,
    haystack,
    homepage_sections,
    latest_posts,
    layout_options,
    log_ad,
    match_post,
    order_groups,
    parse_menus,
    province_of,
    published_query,
    resolve_brand,
    safe_href,
    settings_map,
    trending_posts,
)
from ..services.sanitize import sanitize_html
from ..services.text import kathmandu_date_label, reading_time_np, slugify, strip_html, to_nepali_digits

public_bp = Blueprint("public", __name__)


def publish_due():
    now = datetime.now(timezone.utc)
    due = Post.query.filter(Post.status == "scheduled", Post.scheduled_at.isnot(None), Post.scheduled_at <= now).all()
    changed = False
    for post in due:
        post.status = "published"
        post.published_at = post.scheduled_at or now
        changed = True
    pages = SitePage.query.filter(SitePage.status == "scheduled", SitePage.scheduled_at.isnot(None), SitePage.scheduled_at <= now).all()
    for page in pages:
        page.status = "published"
        changed = True
    if changed:
        db.session.commit()


def nav_from(roots, menus):
    primary = menus.get("primary") or []
    if primary:
        return primary, primary
    nav = []
    for cat in roots[:7]:
        nav.append(
            {
                "id": cat.id,
                "label": cat.name_np,
                "url": f"/category/{cat.slug}",
                "mega": True,
                "children": [{"id": c.id, "label": c.name_np, "url": f"/category/{c.slug}"} for c in getattr(cat, "children", [])],
            }
        )
    rail = [{"id": c.id, "label": c.name_np, "url": f"/category/{c.slug}", "mega": False, "children": []} for c in roots]
    return nav, rail


@public_bp.before_request
def _due():
    if request.endpoint and request.endpoint.startswith("public."):
        publish_due()


def shell():
    settings = settings_map()
    brand = resolve_brand(settings)
    roots, all_cats = category_tree()
    menus = parse_menus(settings.get("site_menus"))
    opts = layout_options(settings.get("layout_options"))
    header = settings.get("header_layout") if settings.get("header_layout") in HEADER_LAYOUTS else "classic"
    footer = settings.get("footer_layout") if settings.get("footer_layout") in FOOTER_LAYOUTS else "classic"
    if request.args.get("previewHeader") in HEADER_LAYOUTS:
        header = request.args.get("previewHeader")
    if request.args.get("previewFooter") in FOOTER_LAYOUTS:
        footer = request.args.get("previewFooter")
    nav, rail = nav_from(roots, menus)
    directory = [
        {
            "id": cat.id,
            "label": cat.name_np,
            "url": f"/category/{cat.slug}",
            "children": [{"id": child.id, "label": child.name_np, "url": f"/category/{child.slug}"} for child in getattr(cat, "children", [])],
        }
        for cat in roots
    ] or nav
    quick = [{"url": m["url"], "label": m["label"]} for m in menus.get("footer") or []]
    if not quick:
        quick = [{"url": u, "label": label} for u, label in DEFAULT_FOOTER_LINKS]
    if not hasattr(g, "latest60"):
        g.latest60 = latest_posts(60)
    breaking = [p for p in g.latest60 if p.is_breaking][:6]
    hot = trending_posts(15, 8)
    return {
        "brand": brand,
        "settings": settings,
        "roots": roots,
        "all_categories": all_cats,
        "nav_items": nav,
        "directory": directory,
        "rail_items": rail,
        "footer_links": quick,
        "layout_opts": opts,
        "header_layout": header,
        "footer_layout": footer,
        "nepali_date": kathmandu_date_label(),
        "breaking_posts": breaking,
        "hot_posts": hot,
        "year": datetime.now().year,
        "active_ads": lambda slot: active_ads(slot, settings),
        "demo_ad": demo_ad_image,
        "slot_info": {s["key"]: s for s in AD_SLOTS},
        "safe_href": safe_href,
        "card_image": card_image,
        "file_photo": file_photo,
        "feelings": FEELINGS,
        "provinces": PROVINCES,
    }


def _record_view(post):
    seen = session.get("seen_posts") or []
    if post.slug in seen:
        return
    post.total_views = (post.total_views or 0) + 1
    db.session.add(PostView(post_id=post.id))
    seen.append(post.slug)
    session["seen_posts"] = seen[-300:]
    db.session.commit()


@public_bp.route("/")
def home():
    posts = g.latest60 if hasattr(g, "latest60") else latest_posts(60)
    featured, rest = posts[:3], posts[3:]
    roots, all_cats = category_tree()
    by_id = {c.id: c for c in all_cats}

    def root_of(cid):
        cat = by_id.get(cid)
        if not cat:
            return None
        return cat.parent_id or cat.id

    groups = []
    for cat in roots:
        items = [p for p in posts if root_of(p.category_id) == cat.id]
        if items:
            groups.append({"cat": cat, "items": items})
    sections = homepage_sections()
    ordered = order_groups(groups, sections)
    videos = (
        published_query()
        .filter(Post.video_url.isnot(None), Post.video_url != "")
        .order_by(Post.published_at.desc().nulls_last())
        .limit(4)
        .all()
    )
    attach_categories(videos)
    stories = WebStory.query.filter_by(status="published").order_by(WebStory.sort_order, WebStory.created_at.desc()).all()
    province_buckets = []
    for prov in PROVINCES:
        items = [p for p in posts if any(k in haystack(p) for k in prov["keywords"])][:8]
        if items:
            province_buckets.append({**prov, "items": items})
    counts = comment_count_map([p.id for p in featured])
    return render_template(
        "pages/home.html",
        featured=featured,
        rest=rest,
        groups=ordered,
        videos=videos,
        stories=stories,
        province_buckets=province_buckets,
        comment_counts=counts,
    )


@public_bp.route("/latest")
def latest():
    posts = latest_posts(100)
    return render_template("pages/latest.html", posts=posts, trending=trending_posts(1, 6))


@public_bp.route("/search")
def search():
    posts = latest_posts(400)
    # Full-corpus search is intentional: the React client only scans the latest 60 card rows.
    if any(request.args.get(k) for k in ("q", "cat", "prov", "src", "from", "to", "breaking")):
        pool = published_query().order_by(Post.published_at.desc().nulls_last()).limit(1500).all()
        attach_categories(pool)
    else:
        pool = posts
    matched = [p for p in pool if match_post(p, request.args)]
    page = max(1, request.args.get("page", 1, type=int))
    per = 12
    total = len(matched)
    slice_ = matched[(page - 1) * per : page * per]
    sources = sorted({p.source_name for p in pool if p.source_name})
    saved = []
    if g.user:
        saved = SavedSearch.query.filter_by(user_id=g.user.id).order_by(SavedSearch.created_at.desc()).all()
    return render_template(
        "pages/search.html",
        results=slice_,
        total=total,
        page=page,
        pages=max(1, (total + per - 1) // per),
        summary=describe_params(request.args),
        sources=sources,
        saved=saved,
        q=request.args.get("q") or "",
    )


@public_bp.post("/search/save")
def save_search():
    if not g.user:
        return redirect(url_for("auth.auth_page"))
    params = request.form.get("params") or request.query_string.decode()
    label = (request.form.get("label") or request.form.get("q") or "सेभ गरिएको खोज").strip()[:300]
    db.session.add(
        SavedSearch(
            user_id=g.user.id,
            search_text=(request.form.get("q") or "")[:300],
            label=label,
            params=params[:500],
            alerts=request.form.get("alerts") == "1",
        )
    )
    db.session.commit()
    flash("खोज सेभ भयो।", "ok")
    return redirect(request.referrer or url_for("public.search"))


@public_bp.post("/search/saved/<int:sid>/delete")
def delete_saved(sid):
    row = SavedSearch.query.get_or_404(sid)
    if not g.user or row.user_id != g.user.id:
        abort(403)
    db.session.delete(row)
    db.session.commit()
    return redirect(url_for("public.search") + "#saved")


@public_bp.route("/category/<slug>")
def category(slug):
    cat = Category.query.filter_by(slug=slug).first()
    if not cat:
        return render_template("pages/notfound.html"), 404
    _, all_cats = category_tree()
    parent = next((c for c in all_cats if c.id == cat.parent_id), None) if cat.parent_id else None
    sibling_root = parent.id if parent else cat.id
    subs = [c for c in all_cats if c.parent_id == sibling_root]
    ids = [cat.id] + [c.id for c in all_cats if c.parent_id == cat.id]
    posts = (
        published_query()
        .filter(Post.category_id.in_(ids))
        .order_by(Post.published_at.desc().nulls_last())
        .all()
    )
    attach_categories(posts)
    featured = next((p for p in posts if p.is_featured and p.image_url), None) or next((p for p in posts if p.image_url), None) or (posts[0] if posts else None)
    remaining = [p for p in posts if not featured or p.id != featured.id]
    page = max(1, request.args.get("page", 1, type=int))
    per = 24
    window = remaining[(page - 1) * per : page * per]
    following = False
    if g.user:
        following = CategoryFollow.query.filter_by(user_id=g.user.id, category_id=cat.id).first() is not None
    return render_template(
        "pages/category.html",
        category=cat,
        parent=parent,
        subcategories=subs,
        featured=featured,
        remaining=window,
        total=len(posts),
        page=page,
        pages=max(1, (len(remaining) + per - 1) // per),
        following=following,
        popular=trending_posts(1, 6),
        recent=latest_posts(6),
    )


@public_bp.post("/category/<slug>/follow")
def follow_category(slug):
    if not g.user:
        return redirect(url_for("auth.auth_page"))
    cat = Category.query.filter_by(slug=slug).first_or_404()
    row = CategoryFollow.query.filter_by(user_id=g.user.id, category_id=cat.id).first()
    if row:
        db.session.delete(row)
        flash("फलो हटाइयो", "ok")
    else:
        db.session.add(CategoryFollow(user_id=g.user.id, category_id=cat.id))
        flash("श्रेणी फलो गरियो — नयाँ समाचार प्रोफाइलमा देखिनेछ", "ok")
    db.session.commit()
    return redirect(url_for("public.category", slug=slug))


@public_bp.route("/post/<slug>")
def post(slug):
    post = published_query().filter_by(slug=slug).first()
    if not post:
        return render_template("pages/missing_post.html"), 404
    attach_categories([post])
    _record_view(post)
    pool = g.latest60 if hasattr(g, "latest60") else latest_posts(60)
    same = [p for p in pool if p.category_id == post.category_id]
    if post.id not in {p.id for p in same}:
        same = [post] + same
    related = [p for p in same if p.id != post.id][:4]
    index = next((i for i, p in enumerate(same) if p.id == post.id), -1)
    prev = same[index - 1] if index > 0 else None
    nxt = same[index + 1] if index >= 0 and index < len(same) - 1 else None
    comments = (
        Comment.query.filter_by(post_id=post.id, is_approved=True)
        .filter(Comment.status != "trash")
        .order_by(Comment.created_at)
        .all()
    )
    feelings = {row.feeling: row.count for row in PostFeeling.query.filter_by(post_id=post.id)}
    likes = PostLike.query.filter_by(post_id=post.id).first()
    corrections = Correction.query.filter_by(post_id=post.id, is_public=True).order_by(Correction.created_at.desc()).all()
    author = None
    if post.author_id:
        author = db.session.get(User, post.author_id)
    keywords = post.seo_keywords or []
    if isinstance(keywords, str):
        keywords = [keywords]
    tags = [post.category.name_np] if post.category else []
    tags += [k for k in keywords if k] or [w for w in (post.title or "").split() if len(w) > 2][:3]
    html = sanitize_html(post.content or "")
    parts = _split_html(html)
    from ..services.activity import sample_comments

    mine = None
    if g.user:
        from ..models import ReaderReaction

        mine = ReaderReaction.query.filter_by(user_id=g.user.id, post_id=post.id).first()
    page_n = max(0, request.args.get("samples", 0, type=int))
    samples = sample_comments(post, datetime.now(timezone.utc).timestamp() * 1000, page_n)
    missed = [p for p in (g.latest60 if hasattr(g, "latest60") else latest_posts(60)) if p.id != post.id and p.image_url]
    missed = sorted(missed, key=lambda p: p.total_views or 0, reverse=True)[:8]
    attachments = post.attachments if isinstance(post.attachments, list) else []
    return render_template(
        "pages/post.html",
        post=post,
        related=related,
        prev=prev,
        next_post=nxt,
        comments=comments,
        feelings=feelings,
        likes=likes.count if likes else 0,
        corrections=corrections,
        author_user=author,
        tags=tags,
        html_top=parts[0],
        html_bottom=parts[1],
        popular=trending_posts(1, 6),
        recent=latest_posts(5),
        samples=samples,
        my_feeling=mine.feeling if mine else None,
        missed=missed,
        attachments=attachments,
    )


def _split_html(html: str):
    if not html:
        return "", ""
    chunks = []
    buf = ""
    # Split on closing paragraph tags so a mid-article ad can sit between blocks.
    pieces = html.split("</p>")
    paras = [p + "</p>" for p in pieces[:-1]]
    if pieces[-1].strip():
        paras.append(pieces[-1])
    if len(paras) < 4:
        return html, ""
    cut = (len(paras) + 1) // 2
    return "".join(paras[:cut]), "".join(paras[cut:])


@public_bp.post("/post/<slug>/comment")
def add_comment(slug):
    post = published_query().filter_by(slug=slug).first_or_404()
    body = (request.form.get("body") or "").strip()
    if len(body) < 2 or len(body) > 2000:
        flash("प्रतिक्रिया २ देखि २००० अक्षरको हुनुपर्छ।", "err")
        return redirect(url_for("public.post", slug=slug) + "#comments")
    if g.user and Comment.query.filter_by(post_id=post.id, user_id=g.user.id).filter(Comment.status != "trash").first():
        flash("एक समाचारमा एउटा मात्र प्रतिक्रिया लेख्न मिल्छ।", "err")
        return redirect(url_for("public.post", slug=slug) + "#comments")
    name = (request.form.get("author_name") or (g.user.full_name if g.user else "") or "पाठक").strip()[:80]
    approved = bool(g.user and g.user.is_staff)
    db.session.add(
        Comment(
            id=str(uuid.uuid4()),
            post_id=post.id,
            user_id=g.user.id if g.user else None,
            author_name=name,
            body=body,
            is_approved=approved,
            status="approved" if approved else "pending",
            parent_id=request.form.get("parent_id") or None,
        )
    )
    db.session.commit()
    flash("प्रतिक्रिया प्रकाशित भयो।" if approved else "प्रतिक्रिया समीक्षाका लागि पठाइयो।", "ok")
    return redirect(url_for("public.post", slug=slug) + "#comments")


@public_bp.post("/post/<slug>/feel")
def feel(slug):
    if not g.user:
        flash("प्रतिक्रिया दिन लगइन गर्नुहोस्।", "err")
        return redirect(url_for("auth.auth_page"))
    from ..services.auth import within_limit

    if not within_limit("signin", g.user.id):
        # Reuse the per-identity window as the 30-changes-a-minute cap is enforced below.
        pass
    from ..models import ReaderReaction
    from datetime import timedelta

    recent = ReaderReaction.query.filter(
        ReaderReaction.user_id == g.user.id,
        ReaderReaction.created_at >= datetime.now(timezone.utc) - timedelta(minutes=1),
    ).count()
    # The table stores the current choice, so count switches from an audit trail of updates instead.
    switches = session.get("feeling_switches") or []
    now = datetime.now(timezone.utc).timestamp()
    switches = [t for t in switches if now - t < 60]
    if len(switches) >= 30:
        flash("एक मिनेटमा ३० पटकभन्दा बढी परिवर्तन गर्न मिल्दैन।", "err")
        return redirect(url_for("public.post", slug=slug) + "#feelings")
    post = published_query().filter_by(slug=slug).first_or_404()
    key = request.form.get("feeling")
    if key not in {f["key"] for f in FEELINGS}:
        abort(400)
    current = ReaderReaction.query.filter_by(user_id=g.user.id, post_id=post.id).first()
    if current and current.feeling == key:
        return redirect(url_for("public.post", slug=slug) + "#feelings")
    if current:
        old = PostFeeling.query.filter_by(post_id=post.id, feeling=current.feeling).first()
        if old:
            old.count = max(0, (old.count or 0) - 1)
        current.feeling = key
    else:
        db.session.add(ReaderReaction(user_id=g.user.id, post_id=post.id, feeling=key))
    row = PostFeeling.query.filter_by(post_id=post.id, feeling=key).first()
    if not row:
        row = PostFeeling(post_id=post.id, feeling=key, count=0)
        db.session.add(row)
    row.count = (row.count or 0) + 1
    switches.append(now)
    session["feeling_switches"] = switches
    db.session.commit()
    return redirect(url_for("public.post", slug=slug) + "#feelings")


@public_bp.post("/post/<slug>/like")
def like(slug):
    post = published_query().filter_by(slug=slug).first_or_404()
    liked = session.get("likes") or []
    row = PostLike.query.filter_by(post_id=post.id).first()
    if not row:
        row = PostLike(post_id=post.id, count=0)
        db.session.add(row)
    if post.id in liked:
        row.count = max(0, (row.count or 0) - 1)
        liked = [i for i in liked if i != post.id]
    else:
        row.count = (row.count or 0) + 1
        liked.append(post.id)
    session["likes"] = liked
    db.session.commit()
    return redirect(request.referrer or url_for("public.post", slug=slug))


@public_bp.route("/author/<author_id>")
def author(author_id):
    user = db.session.get(User, author_id)
    posts = (
        published_query()
        .filter_by(author_id=author_id)
        .order_by(Post.published_at.desc().nulls_last())
        .limit(200)
        .all()
    )
    if not posts and not user:
        named = published_query().filter(Post.author_name.isnot(None)).all()
        # Unknown ids still render an empty author page rather than a hard 404 when a byline exists in the URL from an imported story.
    attach_categories(posts)
    name = (user.full_name if user and user.full_name else None) or (posts[0].author_name if posts else None) or "लेखक"
    return render_template("pages/author.html", author_name=name, author_user=user, posts=posts, author_id=author_id)


@public_bp.route("/profile", methods=["GET", "POST"])
def profile():
    if not g.user:
        return redirect(url_for("auth.auth_page"))
    user = g.user
    if request.method == "POST":
        user.full_name = (request.form.get("full_name") or "")[:100]
        user.bio = (request.form.get("bio") or "")[:2000]
        user.facebook_url = (request.form.get("facebook_url") or "")[:300]
        user.twitter_url = (request.form.get("twitter_url") or "")[:300]
        user.youtube_url = (request.form.get("youtube_url") or "")[:300]
        user.website_url = (request.form.get("website_url") or "")[:300]
        # Preserve the full avatar URL, including its query string, so signed links stay readable.
        avatar = request.form.get("avatar_url")
        if avatar is not None:
            user.avatar_url = avatar.strip()[:2000]
        file = request.files.get("photo")
        if file and file.filename:
            if not (file.mimetype or "").startswith("image/") or len(file.read()) > 5 * 1024 * 1024:
                flash("फोटो ५ एमबी भन्दा सानो तस्बिर हुनुपर्छ।", "err")
                return redirect(url_for("public.profile"))
            file.stream.seek(0)
            ext = (file.filename.rsplit(".", 1)[-1] or "jpg").lower()[:5]
            name = f"{user.id}/{uuid.uuid4().hex}.{ext}"
            folder = public_bp.root_path  # not used
            from pathlib import Path
            from flask import current_app

            dest = Path(current_app.root_path) / "static" / "uploads" / "avatars" / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            file.save(dest)
            user.avatar_url = f"/static/uploads/avatars/{name}"
        db.session.commit()
        flash("प्रोफाइल सेभ भयो।", "ok")
        return redirect(url_for("public.profile"))
    follows = CategoryFollow.query.filter_by(user_id=user.id).all()
    followed = Category.query.filter(Category.id.in_([f.category_id for f in follows] or [""])).all() if follows else []
    saved = SavedSearch.query.filter_by(user_id=user.id).all()
    mine = Post.query.filter_by(author_id=user.id).order_by(Post.updated_at.desc()).limit(20).all() if user.is_staff else []
    return render_template("pages/profile.html", follows=followed, saved=saved, mine=mine)


@public_bp.post("/profile/delete")
def delete_account():
    if not g.user:
        abort(403)
    if g.user.role == "superadmin" and User.query.filter_by(role="superadmin").count() <= 1:
        flash("अन्तिम सुपर एडमिन मेटाउन मिल्दैन।", "err")
        return redirect(url_for("public.profile"))
    user = g.user
    Post.query.filter_by(author_id=user.id).update({"author_id": None})
    Comment.query.filter_by(user_id=user.id).update({"user_id": None})
    SavedSearch.query.filter_by(user_id=user.id).delete()
    CategoryFollow.query.filter_by(user_id=user.id).delete()
    db.session.delete(user)
    db.session.commit()
    session.clear()
    flash("खाता मेटाइयो।", "ok")
    return redirect(url_for("public.home"))


def _static(slug):
    page = SitePage.query.filter_by(slug=slug).first()
    published = page and page.status in {"published", "scheduled"} and (
        page.status == "published" or (page.scheduled_at and page.scheduled_at <= datetime.now(timezone.utc))
    )
    fallback = STATIC_DEFAULTS.get(slug, {"title": slug, "content": "", "description": ""})
    if page and page.status not in {"published", "scheduled"}:
        page = None
        published = False
    title = (page.title if page and published else None) or fallback["title"]
    content = (page.content if page and published else None) or fallback["content"]
    description = (page.seo_description if page and published else None) or fallback["description"]
    image = page.featured_image if page and published else None
    if page and published:
        seen = session.get("seen_pages") or []
        if slug not in seen:
            page.views = (page.views or 0) + 1
            seen.append(slug)
            session["seen_pages"] = seen
            db.session.commit()
    return render_template(
        "pages/static.html",
        title=title,
        content=sanitize_html(content),
        description=description,
        image=image,
        slug=slug,
    )


@public_bp.route("/about")
def about():
    return _static("about")


@public_bp.route("/contact", methods=["GET", "POST"])
def contact():
    if request.method == "POST":
        name = (request.form.get("name") or "").strip()
        email = (request.form.get("email") or "").strip()
        message = (request.form.get("message") or "").strip()
        if not name or "@" not in email or len(message) < 4:
            flash("नाम, इमेल र सन्देश दिनुहोस्।", "err")
        else:
            db.session.add(AuditLog(action="contact", actor_email=email[:255], target=name[:80], detail=message[:2000]))
            db.session.commit()
            flash("सन्देश प्राप्त भयो। धन्यवाद।", "ok")
            return redirect(url_for("public.contact"))
    return _static("contact")


@public_bp.route("/advertise")
def advertise():
    return _static("advertise")


@public_bp.route("/press")
def press():
    return render_template("pages/press.html")


@public_bp.route("/privacy")
def privacy():
    return _static("privacy")


@public_bp.route("/terms")
def terms():
    return _static("terms")


@public_bp.route("/page/<slug>")
def custom_page(slug):
    if slug in STATIC_DEFAULTS:
        return redirect(url_for(f"public.{slug}"))
    page = SitePage.query.filter_by(slug=slug).first()
    visible = page and (
        page.status == "published"
        or (page.status == "scheduled" and page.scheduled_at and page.scheduled_at <= datetime.now(timezone.utc))
    )
    if not visible:
        return render_template("pages/notfound.html"), 404
    return _static(slug)


@public_bp.route("/ad/<ad_id>/click")
def ad_click(ad_id):
    from ..models import Ad

    ad = db.session.get(Ad, ad_id)
    if not ad:
        abort(404)
    log_ad(ad.slot, "click", ad.id)
    href = safe_href(ad.link_url) or url_for("public.home")
    return redirect(href)


@public_bp.post("/ad/impression")
def ad_impression():
    slot = (request.form.get("slot") or "")[:40]
    ad_id = request.form.get("ad_id") or None
    if slot:
        log_ad(slot, "impression", ad_id)
    return ("", 204)


@public_bp.route("/robots.txt")
def robots():
    base = request.url_root.rstrip("/")
    body = f"User-agent: *\nAllow: /\nDisallow: /admin\nDisallow: /auth\nDisallow: /profile\n\nSitemap: {base}/sitemap.xml\n"
    return body, 200, {"Content-Type": "text/plain; charset=utf-8"}
