"""Newsroom. Labels stay English, matching the React admin."""

import json
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

from flask import (
    Blueprint,
    abort,
    current_app,
    flash,
    g,
    redirect,
    render_template,
    request,
    send_file,
    url_for,
)
from sqlalchemy import func

from ..extensions import db
from ..models import (
    Ad,
    AdEvent,
    AuditLog,
    Category,
    Comment,
    Correction,
    CustomRole,
    HomepageSection,
    Media,
    NewsSource,
    Post,
    PostRevision,
    PostView,
    Setting,
    SitePage,
    User,
    WebStory,
)
from ..services.auth import hash_password
from ..services.permissions import (
    ALL_PERMISSIONS,
    MODULES,
    ROLE_LABELS,
    assignable_roles,
    can,
    can_access_newsroom,
)
from ..services.present import AD_SLOTS, FOOTER_LAYOUTS, HEADER_LAYOUTS, SECTION_LAYOUTS, layout_options, resolve_brand
from ..services.sanitize import sanitize_html
from ..services.text import as_utc, slugify

admin_bp = Blueprint("admin", __name__, url_prefix="/admin")

NAV = [
    ("Overview", [
        ("/admin", "Dashboard", "layout", True),
        ("/admin/analytics", "Analytics", "bar", False),
    ]),
    ("Content", [
        ("/admin/posts", "All Posts", "file", False),
        ("/admin/categories", "Categories", "file", False),
        ("/admin/comments", "Comments", "message", False),
        ("/admin/media", "Media Library", "images", False),
        ("/admin/web-stories", "Web Stories", "images", False),
        ("/profile", "My Author Profile", "user", False),
    ]),
    ("Monetization", [
        ("/admin/ads", "Ads", "megaphone", False),
        ("/admin/earnings", "Ad Earnings", "bar", False),
    ]),
    ("Administration", [
        ("/admin/users", "Users", "users", False),
        ("/admin/roles", "Roles & Permissions", "key", False),
        ("/admin/homepage", "Homepage Sections", "layout", False),
        ("/admin/pages", "Pages", "file", False),
        ("/admin/settings", "Settings", "settings", False),
        ("/admin/sources", "News Sources", "globe", False),
        ("/admin/audio", "Story Audio", "radio", False),
        ("/admin/import-export", "Import & Export", "share", False),
        ("/admin/audit", "Activity Log", "history", False),
    ]),
]


def audit(action, target="", detail=""):
    db.session.add(
        AuditLog(
            actor_id=g.user.id if g.user else None,
            actor_email=g.user.email if g.user else "",
            action=action,
            target=str(target)[:200],
            detail=str(detail)[:2000],
        )
    )


@admin_bp.before_request
def guard():
    if not g.user:
        return redirect(url_for("auth.auth_page"))
    if not can_access_newsroom(g.user):
        return render_template("admin/denied.html"), 403
    return None


@admin_bp.context_processor
def shell():
    return {
        "nav_groups": NAV,
        "role_label": ROLE_LABELS.get(g.user.role, g.user.role),
        "admin_title": "Newsroom",
    }


def _owns(post) -> bool:
    return bool(g.user and post.author_id == g.user.id)


def _can_write(post=None):
    user = g.user
    if can(user, "posts.edit") or can(user, "posts.publish") and (post is None or _owns(post) or user.role in {"editor", "admin", "superadmin"}):
        if user.role in {"reporter", "writer"} and post is not None and not _owns(post):
            return False
        if user.role == "reporter" and post is None:
            return can(user, "posts.create")
        return True
    if can(user, "posts.create") and (post is None or _owns(post)):
        return True
    return False


def _apply_status(post, status):
    user = g.user
    status = status if status in {"draft", "review", "scheduled", "published"} else "draft"
    if user.role == "reporter":
        # Reporters save their own drafts or hand them to the desk. They do not publish.
        return "review" if status in {"review", "published", "scheduled"} else "draft"
    if user.role == "writer":
        if not _owns(post) and post.author_id:
            return post.status
        return status
    if status == "published" and not can(user, "posts.publish") and user.role != "writer":
        return post.status or "draft"
    return status


@admin_bp.route("/")
def dashboard():
    user = g.user
    query = Post.query
    if not user.is_admin and user.role not in {"editor", "superadmin"}:
        query = query.filter_by(author_id=user.id)
    posts = query.order_by(Post.updated_at.desc()).all()
    published = [p for p in posts if p.status == "published"]
    drafts = [p for p in posts if p.status == "draft"]
    scheduled = [p for p in posts if p.status == "scheduled"]
    views = sum(p.total_views or 0 for p in posts)
    since = datetime.now(timezone.utc) - timedelta(days=15)
    trending = sorted(
        [p for p in published if as_utc(p.published_at) and as_utc(p.published_at) >= since],
        key=lambda p: p.total_views or 0,
        reverse=True,
    )[:8]
    return render_template(
        "admin/dashboard.html",
        title="Dashboard",
        published=len(published),
        drafts=len(drafts),
        scheduled=len(scheduled),
        views=views,
        categories=Category.query.count(),
        trending=trending,
        recent=posts[:8],
    )


@admin_bp.route("/analytics")
def analytics():
    if not (can(g.user, "analytics.view") or g.user.is_admin):
        abort(403)
    start = request.args.get("from") or (datetime.now(timezone.utc) - timedelta(days=13)).date().isoformat()
    end = request.args.get("to") or datetime.now(timezone.utc).date().isoformat()
    start_dt = datetime.fromisoformat(start).replace(tzinfo=timezone.utc)
    end_dt = datetime.fromisoformat(end).replace(tzinfo=timezone.utc) + timedelta(days=1)
    rows = (
        db.session.query(func.date(PostView.created_at), func.count(PostView.id))
        .filter(PostView.created_at >= start_dt, PostView.created_at < end_dt)
        .group_by(func.date(PostView.created_at))
        .all()
    )
    ranking = (
        Post.query.filter(Post.status == "published")
        .order_by(Post.total_views.desc())
        .limit(10)
        .all()
    )
    return render_template("admin/analytics.html", title="Analytics", series=rows, ranking=ranking, start=start, end=end)


@admin_bp.route("/posts")
def posts():
    status = request.args.get("status") or ""
    q = (request.args.get("q") or "").strip()
    query = Post.query
    if g.user.role in {"reporter", "writer"}:
        query = query.filter_by(author_id=g.user.id)
    if status:
        query = query.filter_by(status=status)
    if q:
        query = query.filter(Post.title.ilike(f"%{q}%"))
    source = (request.args.get("source") or "").strip()
    older = request.args.get("older", type=int) or 0
    if source:
        query = query.filter(Post.source_name == source)
    if older in {7, 30, 90}:
        cutoff = datetime.now(timezone.utc) - timedelta(days=older)
        query = query.filter(Post.updated_at < cutoff)
    page = max(1, request.args.get("page", 1, type=int))
    total = query.count()
    rows = query.order_by(Post.updated_at.desc()).offset((page - 1) * 20).limit(20).all()
    sources = [row[0] for row in db.session.query(Post.source_name).filter(Post.source_name.isnot(None)).distinct().limit(40)]
    return render_template("admin/posts.html", title="Posts", rows=rows, page=page, pages=max(1, (total + 19) // 20), status=status, q=q, total=total, sources=sources, source=source, older=older)


@admin_bp.route("/posts/new", methods=["GET", "POST"])
@admin_bp.route("/posts/<post_id>", methods=["GET", "POST"])
def editor(post_id=None):
    post = db.session.get(Post, post_id) if post_id else None
    if post and not _can_write(post):
        abort(403)
    if not post and not can(g.user, "posts.create"):
        abort(403)
    if request.method == "POST":
        if post:
            db.session.add(PostRevision(post_id=post.id, title=post.title, excerpt=post.excerpt, content=post.content, status=post.status))
        else:
            post = Post(id=str(uuid.uuid4()), author_id=g.user.id, author_name=g.user.full_name or g.user.email, created_at=datetime.now(timezone.utc))
        post.title = (request.form.get("title") or "").strip()[:500] or "शीर्षकविहीन"
        wanted = (request.form.get("slug") or "").strip() or slugify(post.title)
        with db.session.no_autoflush:
            if Post.query.filter(Post.slug == wanted, Post.id != post.id).first():
                wanted = f"{wanted}-{post.id[:6]}"
        post.slug = wanted[:300] or post.id[:12]
        if post not in db.session:
            db.session.add(post)
        post.excerpt = (request.form.get("excerpt") or "").strip()
        post.content = sanitize_html(request.form.get("content") or "")
        post.category_id = request.form.get("category_id") or None
        post.image_url = (request.form.get("image_url") or "").strip() or None
        post.video_url = (request.form.get("video_url") or "").strip() or None
        post.is_breaking = request.form.get("is_breaking") == "1"
        post.is_featured = request.form.get("is_featured") == "1"
        post.source_name = (request.form.get("source_name") or "").strip() or None
        post.source_url = (request.form.get("source_url") or "").strip() or None
        attachments = []
        for line in (request.form.get("attachments") or "").splitlines():
            if "|" not in line:
                continue
            name, url = line.split("|", 1)
            url = url.strip()
            if url.startswith("http://") or url.startswith("https://"):
                attachments.append({"name": name.strip()[:120] or url.rsplit("/", 1)[-1][:80], "url": url[:500], "type": url.rsplit(".", 1)[-1][:8].lower()})
        post.attachments = attachments[:10]
        keywords = [k.strip() for k in (request.form.get("seo_keywords") or "").split(",") if k.strip()]
        post.seo_keywords = keywords
        status = _apply_status(post, request.form.get("status") or "draft")
        post.status = status
        when = (request.form.get("scheduled_at") or "").strip()
        post.scheduled_at = datetime.fromisoformat(when).replace(tzinfo=timezone.utc) if when else None
        if status == "published" and not post.published_at:
            post.published_at = datetime.now(timezone.utc)
        if status == "scheduled" and post.scheduled_at:
            post.published_at = None
        note = (request.form.get("correction") or "").strip()
        if note:
            db.session.add(Correction(post_id=post.id, note=note, is_public=request.form.get("correction_public") == "1"))
        post.updated_at = datetime.now(timezone.utc)
        if not post.author_id:
            post.author_id = g.user.id
        audit("post.save", post.slug, post.status)
        db.session.commit()
        flash("Story saved.", "ok")
        return redirect(url_for("admin.editor", post_id=post.id))
    cats = Category.query.order_by(Category.sort_order).all()
    revisions = PostRevision.query.filter_by(post_id=post.id).order_by(PostRevision.created_at.desc()).limit(8).all() if post else []
    return render_template("admin/editor.html", title="Edit Post" if post else "Add New Post", post=post, categories=cats, revisions=revisions)


@admin_bp.post("/posts/<post_id>/delete")
def delete_post(post_id):
    post = db.session.get(Post, post_id) or abort(404)
    if g.user.role in {"writer", "reporter"} or not can(g.user, "posts.delete"):
        abort(403)
    if g.user.role not in {"admin", "superadmin", "editor"} and not _owns(post):
        abort(403)
    audit("post.delete", post.slug, post.title)
    db.session.delete(post)
    db.session.commit()
    flash("Post deleted.", "ok")
    return redirect(url_for("admin.posts"))


@admin_bp.route("/old-drafts")
def old_drafts():
    return redirect(url_for("admin.posts", status="draft"))


@admin_bp.post("/old-drafts/delete")
def delete_old_drafts():
    if not g.user.is_admin:
        abort(403)
    ids = request.form.getlist("ids")
    if ids:
        Post.query.filter(Post.id.in_(ids), Post.status == "draft").delete(synchronize_session=False)
        audit("drafts.delete", ",".join(ids[:8]), str(len(ids)))
        db.session.commit()
        flash(f"Deleted {len(ids)} drafts.", "ok")
    return redirect(url_for("admin.old_drafts"))


@admin_bp.route("/categories", methods=["GET", "POST"])
def categories():
    if request.method == "POST":
        if not can(g.user, "categories.create") and not g.user.is_admin:
            abort(403)
        name = (request.form.get("name") or "").strip()
        name_np = (request.form.get("name_np") or name).strip()
        if not name_np:
            flash("Name is required.", "err")
        else:
            db.session.add(
                Category(
                    id=str(uuid.uuid4()),
                    name=name or name_np,
                    name_np=name_np,
                    slug=slugify(request.form.get("slug") or name_np),
                    color=(request.form.get("color") or "")[:40],
                    parent_id=request.form.get("parent_id") or None,
                    description=request.form.get("description") or "",
                    sort_order=request.form.get("sort_order", type=int) or 0,
                )
            )
            audit("category.create", name_np)
            db.session.commit()
            flash("Category saved.", "ok")
        return redirect(url_for("admin.categories"))
    rows = Category.query.order_by(Category.sort_order, Category.name_np).all()
    return render_template("admin/categories.html", title="Categories", rows=rows)


@admin_bp.post("/categories/<cid>/delete")
def delete_category(cid):
    if not can(g.user, "categories.delete") and not g.user.is_admin:
        abort(403)
    cat = db.session.get(Category, cid) or abort(404)
    audit("category.delete", cat.slug)
    db.session.delete(cat)
    db.session.commit()
    return redirect(url_for("admin.categories"))


@admin_bp.route("/comments")
def comments():
    if not (can(g.user, "comments.view") or g.user.is_admin):
        abort(403)
    status = request.args.get("status") or "pending"
    query = Comment.query
    if status == "pending":
        query = query.filter(Comment.is_approved.is_(False), Comment.status != "trash")
    elif status == "approved":
        query = query.filter(Comment.is_approved.is_(True), Comment.status != "trash")
    elif status == "trash":
        query = query.filter(Comment.status == "trash")
    rows = query.order_by(Comment.created_at.desc()).limit(100).all()
    return render_template("admin/comments.html", title="Comments", rows=rows, status=status)


@admin_bp.post("/comments/<cid>")
def moderate_comment(cid):
    if not (can(g.user, "comments.edit") or g.user.is_admin):
        abort(403)
    row = db.session.get(Comment, cid) or abort(404)
    action = request.form.get("action")
    if action == "approve":
        row.is_approved = True
        row.status = "approved"
    elif action == "reject":
        row.is_approved = False
        row.status = "pending"
    elif action == "trash":
        row.is_approved = False
        row.status = "trash"
    elif action == "reply" and (request.form.get("body") or "").strip():
        db.session.add(
            Comment(
                id=str(uuid.uuid4()),
                post_id=row.post_id,
                user_id=g.user.id,
                author_name=g.user.full_name or "Newsroom",
                body=request.form.get("body").strip(),
                is_approved=True,
                status="approved",
                parent_id=row.id,
            )
        )
    audit("comment." + (action or "edit"), cid)
    db.session.commit()
    return redirect(url_for("admin.comments", status=request.args.get("status") or "pending"))


@admin_bp.route("/comments/history")
def comment_history():
    if not (can(g.user, "comments.view") or g.user.is_admin):
        abort(403)
    rows = AuditLog.query.filter(AuditLog.action.like("comment.%")).order_by(AuditLog.created_at.desc()).limit(100).all()
    return render_template("admin/audit.html", title="Comment History", rows=rows)


@admin_bp.route("/media", methods=["GET", "POST"])
def media():
    if request.method == "POST":
        file = request.files.get("file")
        if not file or not file.filename:
            flash("Choose a file.", "err")
            return redirect(url_for("admin.media"))
        prefix = "branding" if request.form.get("prefix") == "branding" and g.user.is_admin else "media"
        if prefix == "branding" and not g.user.is_admin:
            abort(403)
        ext = (file.filename.rsplit(".", 1)[-1] or "bin").lower()[:8]
        stored = f"{prefix}/{g.user.id}/{uuid.uuid4().hex}.{ext}"
        dest = Path(current_app.root_path) / "static" / "uploads" / stored
        dest.parent.mkdir(parents=True, exist_ok=True)
        file.save(dest)
        db.session.add(
            Media(
                id=str(uuid.uuid4()),
                owner_id=g.user.id,
                filename=file.filename[:300],
                path=stored,
                url=f"/static/uploads/{stored}",
                mime=file.mimetype or "",
                alt=(request.form.get("alt") or "")[:300],
                prefix=prefix,
            )
        )
        db.session.commit()
        flash("File uploaded.", "ok")
        return redirect(url_for("admin.media"))
    query = Media.query
    if not g.user.is_admin:
        query = query.filter(Media.owner_id == g.user.id, Media.prefix != "branding")
    rows = query.order_by(Media.created_at.desc()).limit(80).all()
    return render_template("admin/media.html", title="Media Library", rows=rows)


@admin_bp.post("/media/<mid>/delete")
def delete_media(mid):
    row = db.session.get(Media, mid) or abort(404)
    if row.owner_id != g.user.id and not g.user.is_admin:
        abort(403)
    used = Post.query.filter(Post.image_url == row.url).first()
    if used:
        flash("This file is still used by a story, so the file was kept.", "err")
        return redirect(url_for("admin.media"))
    path = Path(current_app.root_path) / "static" / "uploads" / row.path
    if path.is_file():
        path.unlink()
    db.session.delete(row)
    db.session.commit()
    return redirect(url_for("admin.media"))


@admin_bp.route("/web-stories", methods=["GET", "POST"])
def web_stories():
    if request.method == "POST":
        if not (can(g.user, "posts.publish") or g.user.is_admin or g.user.role == "editor"):
            abort(403)
        slides = []
        image = (request.form.get("image") or "").strip()
        caption = (request.form.get("caption") or "").strip()
        if image:
            slides.append({"image": image, "caption": caption})
        db.session.add(
            WebStory(
                id=str(uuid.uuid4()),
                title=(request.form.get("title") or "वेबस्टोरी").strip()[:300],
                category=(request.form.get("category") or "").strip()[:120],
                cover_image=image,
                slides=slides,
                status=request.form.get("status") or "draft",
                sort_order=request.form.get("sort_order", type=int) or 0,
                author_id=g.user.id,
            )
        )
        db.session.commit()
        flash("Web story saved.", "ok")
        return redirect(url_for("admin.web_stories"))
    rows = WebStory.query.order_by(WebStory.sort_order, WebStory.created_at.desc()).all()
    return render_template("admin/web_stories.html", title="Web Stories", rows=rows)


@admin_bp.route("/ads", methods=["GET", "POST"])
def ads():
    if not g.user.is_admin:
        abort(403)
    if request.method == "POST":
        action = request.form.get("action") or "save"
        if action == "delete":
            ad = db.session.get(Ad, request.form.get("id"))
            if ad:
                audit("ad.delete", ad.slot, ad.name)
                db.session.delete(ad)
                db.session.commit()
            return redirect(url_for("admin.ads"))
        ad = db.session.get(Ad, request.form.get("id")) if request.form.get("id") else None
        if not ad:
            ad = Ad(id=str(uuid.uuid4()), slot=request.form.get("slot") or "header")
            db.session.add(ad)
        ad.name = (request.form.get("name") or "Ad").strip()[:200]
        ad.slot = request.form.get("slot") or ad.slot
        ad.image_url = (request.form.get("image_url") or "").strip() or None
        ad.link_url = (request.form.get("link_url") or "").strip() or None
        ad.html = sanitize_html(request.form.get("html") or "") or None
        ad.image_width = request.form.get("image_width", type=int)
        ad.image_height = request.form.get("image_height", type=int)
        ad.is_active = request.form.get("is_active") == "1"
        ad.sort_order = request.form.get("sort_order", type=int) or 0
        audit("ad.save", ad.slot, ad.name)
        db.session.commit()
        flash("Ad saved.", "ok")
        return redirect(url_for("admin.ads"))
    rows = Ad.query.order_by(Ad.slot, Ad.sort_order).all()
    return render_template("admin/ads.html", title="Ads Management", rows=rows, slots=AD_SLOTS)


@admin_bp.route("/earnings")
def earnings():
    if not g.user.is_admin:
        abort(403)
    rows = (
        db.session.query(AdEvent.slot, AdEvent.kind, func.count(AdEvent.id))
        .group_by(AdEvent.slot, AdEvent.kind)
        .all()
    )
    return render_template("admin/earnings.html", title="Ad Earnings", rows=rows)


@admin_bp.route("/users", methods=["GET", "POST"])
def users():
    if not g.user.is_admin:
        abort(403)
    if request.method == "POST":
        email = (request.form.get("email") or "").strip().lower()
        role = request.form.get("role") or "reporter"
        if role not in assignable_roles(g.user):
            abort(403)
        if not email or User.query.filter_by(email=email).first():
            flash("A valid, unused email is required.", "err")
            return redirect(url_for("admin.users"))
        password = request.form.get("password") or "ChangeMe!2026"
        db.session.add(
            User(
                id=str(uuid.uuid4()),
                email=email,
                password_hash=hash_password(password),
                full_name=(request.form.get("full_name") or "").strip()[:100],
                role=role,
                is_active=True,
                email_confirmed=True,
            )
        )
        audit("user.create", email, role)
        db.session.commit()
        flash("User created.", "ok")
        return redirect(url_for("admin.users"))
    rows = User.query.order_by(User.created_at.desc()).all()
    return render_template("admin/users.html", title="Users", rows=rows, roles=assignable_roles(g.user), labels=ROLE_LABELS)


@admin_bp.post("/users/<uid>")
def update_user(uid):
    if not g.user.is_admin:
        abort(403)
    user = db.session.get(User, uid) or abort(404)
    action = request.form.get("action")
    if action == "role":
        role = request.form.get("role") or user.role
        if role not in assignable_roles(g.user):
            abort(403)
        if user.role == "superadmin" and g.user.role != "superadmin":
            abort(403)
        user.role = role
        audit("user.role", user.email, role)
    elif action == "delete":
        if user.id == g.user.id:
            flash("You cannot delete your own account here.", "err")
            return redirect(url_for("admin.users"))
        heir = request.form.get("reassign_to")
        heir_user = db.session.get(User, heir) if heir else None
        if not heir_user or not heir_user.is_active or heir_user.id == user.id or not can_access_newsroom(heir_user):
            flash("Choose an active staff account to receive this user's stories.", "err")
            return redirect(url_for("admin.users"))
        Post.query.filter_by(author_id=user.id).update({"author_id": heir_user.id, "author_name": heir_user.full_name or heir_user.email})
        Media.query.filter_by(owner_id=user.id).update({"owner_id": heir_user.id})
        audit("user.delete", user.email, heir_user.email)
        db.session.delete(user)
    db.session.commit()
    return redirect(url_for("admin.users"))


@admin_bp.route("/roles", methods=["GET", "POST"])
def roles():
    if g.user.role != "superadmin":
        abort(403)
    if request.method == "POST":
        name = slugify(request.form.get("name") or "")[:40]
        perms = [p for p in request.form.getlist("perms") if p in ALL_PERMISSIONS]
        if name and name not in ROLE_LABELS:
            row = CustomRole.query.filter_by(name=name).first() or CustomRole(name=name)
            row.permissions = perms
            db.session.add(row)
            audit("role.save", name, ",".join(perms))
            db.session.commit()
        extras_user = request.form.get("user_id")
        if extras_user:
            user = db.session.get(User, extras_user)
            if user:
                user.permission_extras = [p for p in request.form.getlist("extras") if p in ALL_PERMISSIONS]
                audit("role.extras", user.email, ",".join(user.permission_extras))
                db.session.commit()
        return redirect(url_for("admin.roles"))
    return render_template(
        "admin/roles.html",
        title="Roles & Permissions",
        modules=MODULES,
        custom=CustomRole.query.order_by(CustomRole.name).all(),
        users=User.query.filter(User.role != "user").all(),
        all_permissions=ALL_PERMISSIONS,
    )


@admin_bp.route("/homepage", methods=["GET", "POST"])
def homepage():
    if not (can(g.user, "settings.edit") or g.user.is_admin):
        abort(403)
    if request.method == "POST":
        section = db.session.get(HomepageSection, request.form.get("id")) if request.form.get("id") else None
        if request.form.get("action") == "delete" and section:
            db.session.delete(section)
        else:
            if not section:
                section = HomepageSection(id=str(uuid.uuid4()))
                db.session.add(section)
            section.category_id = request.form.get("category_id")
            section.title = (request.form.get("title") or "").strip() or None
            layout = request.form.get("layout_type") or "grid"
            section.layout_type = layout if layout in SECTION_LAYOUTS else "grid"
            section.post_limit = request.form.get("post_limit", type=int) or 8
            section.sort_order = request.form.get("sort_order", type=int) or 0
            section.is_active = request.form.get("is_active") == "1"
        db.session.commit()
        return redirect(url_for("admin.homepage"))
    return render_template(
        "admin/homepage.html",
        title="Homepage Sections",
        rows=HomepageSection.query.order_by(HomepageSection.sort_order).all(),
        categories=Category.query.filter(Category.parent_id.is_(None)).order_by(Category.sort_order).all(),
        layouts=SECTION_LAYOUTS,
    )


@admin_bp.route("/pages", methods=["GET", "POST"])
def pages():
    if not (can(g.user, "settings.edit") or g.user.is_admin):
        abort(403)
    if request.method == "POST":
        slug = slugify(request.form.get("slug") or request.form.get("title") or "page")
        page = SitePage.query.filter_by(slug=slug).first() or SitePage(id=str(uuid.uuid4()), slug=slug)
        page.title = (request.form.get("title") or slug).strip()
        page.content = sanitize_html(request.form.get("content") or "")
        page.seo_description = (request.form.get("seo_description") or "")[:300]
        page.featured_image = (request.form.get("featured_image") or "").strip() or None
        page.status = request.form.get("status") or "draft"
        db.session.add(page)
        audit("page.save", slug, page.status)
        db.session.commit()
        flash("Page saved.", "ok")
        return redirect(url_for("admin.pages"))
    return render_template("admin/pages.html", title="Pages", rows=SitePage.query.order_by(SitePage.slug).all())


@admin_bp.route("/settings", methods=["GET", "POST"])
def settings():
    if not (can(g.user, "settings.edit") or g.user.is_admin):
        abort(403)
    if request.method == "POST":
        keys = [
            "brand_name", "brand_full_name", "brand_description", "brand_phone", "brand_email",
            "brand_website", "brand_address", "brand_logo", "brand_footer_logo",
            "header_layout", "footer_layout", "social_facebook", "social_x", "social_youtube",
            "social_instagram", "social_tiktok", "adsense_enabled", "adsense_client",
        ]
        for key in keys:
            if key in request.form:
                value = request.form.get(key) or ""
                if key == "header_layout" and value not in HEADER_LAYOUTS:
                    value = "classic"
                if key == "footer_layout" and value not in FOOTER_LAYOUTS:
                    value = "classic"
                row = db.session.get(Setting, key) or Setting(key=key)
                row.value = value
                db.session.add(row)
        opts = layout_options()
        for key in list(opts):
            if key == "footerCopyright":
                opts[key] = request.form.get("footerCopyright") or ""
            elif key.startswith("header") or key.startswith("footer"):
                opts[key] = request.form.get(key) == "1"
        row = db.session.get(Setting, "layout_options") or Setting(key="layout_options")
        row.value = json.dumps(opts, ensure_ascii=False)
        db.session.add(row)
        menus_raw = request.form.get("site_menus")
        if menus_raw is not None:
            try:
                json.loads(menus_raw)
                m = db.session.get(Setting, "site_menus") or Setting(key="site_menus")
                m.value = menus_raw
                db.session.add(m)
            except json.JSONDecodeError:
                flash("Menus must be valid JSON.", "err")
        audit("settings.save", "site")
        db.session.commit()
        flash("Settings saved.", "ok")
        return redirect(url_for("admin.settings"))
    brand = resolve_brand()
    return render_template(
        "admin/settings.html",
        title="Settings",
        brand=brand,
        header_layouts=HEADER_LAYOUTS,
        footer_layouts=FOOTER_LAYOUTS,
        header_layout=db.session.get(Setting, "header_layout").value if db.session.get(Setting, "header_layout") else "classic",
        footer_layout=db.session.get(Setting, "footer_layout").value if db.session.get(Setting, "footer_layout") else "classic",
        options=layout_options(db.session.get(Setting, "layout_options").value if db.session.get(Setting, "layout_options") else None),
        menus=(db.session.get(Setting, "site_menus").value if db.session.get(Setting, "site_menus") else "") or '{"primary":[],"footer":[]}',
    )


@admin_bp.route("/import-export", methods=["GET", "POST"])
def import_export():
    if not g.user.is_admin:
        abort(403)
    if request.method == "POST":
        file = request.files.get("file")
        if not file:
            flash("Choose a JSON file.", "err")
            return redirect(url_for("admin.import_export"))
        try:
            payload = json.loads(file.read().decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            flash("That file is not JSON the newsroom can import.", "err")
            return redirect(url_for("admin.import_export"))
        items = payload if isinstance(payload, list) else payload.get("posts") or []
        added = 0
        for item in items:
            if not isinstance(item, dict) or not item.get("title"):
                continue
            slug = slugify(item.get("slug") or item["title"])
            if Post.query.filter_by(slug=slug).first():
                continue
            db.session.add(
                Post(
                    id=str(uuid.uuid4()),
                    title=item["title"][:500],
                    slug=slug[:300],
                    excerpt=item.get("excerpt"),
                    content=sanitize_html(item.get("content") or ""),
                    status="draft",
                    author_id=g.user.id,
                    author_name=g.user.full_name,
                    source_url=item.get("source_url"),
                    source_name=item.get("source_name"),
                )
            )
            added += 1
        audit("import", "posts", str(added))
        db.session.commit()
        flash(f"Imported {added} drafts.", "ok")
        return redirect(url_for("admin.import_export"))
    return render_template("admin/import_export.html", title="Import & Export", sources=NewsSource.query.all())


@admin_bp.route("/import-export/download")
def export_posts():
    if not g.user.is_admin:
        abort(403)
    rows = []
    for post in Post.query.order_by(Post.updated_at.desc()).limit(500):
        rows.append(
            {
                "title": post.title,
                "slug": post.slug,
                "excerpt": post.excerpt,
                "content": post.content,
                "status": post.status,
                "source_url": post.source_url,
                "source_name": post.source_name,
            }
        )
    path = Path(current_app.instance_path) / "export.json"
    path.write_text(json.dumps({"posts": rows}, ensure_ascii=False, indent=2), encoding="utf-8")
    return send_file(path, as_attachment=True, download_name="ronb-posts.json", mimetype="application/json")


@admin_bp.route("/audit")
def audit_log():
    if not g.user.is_admin:
        abort(403)
    rows = AuditLog.query.order_by(AuditLog.created_at.desc()).limit(200).all()
    return render_template("admin/audit.html", title="Activity Log", rows=rows)


@admin_bp.route("/sources", methods=["GET", "POST"])
def sources():
    if not g.user.is_admin:
        abort(403)
    if request.method == "POST":
        action = request.form.get("action") or "save"
        row = db.session.get(NewsSource, request.form.get("id", type=int)) if request.form.get("id") else None
        if action == "delete" and row:
            audit("source.delete", row.name)
            db.session.delete(row)
            db.session.commit()
            return redirect(url_for("admin.sources"))
        if action == "test" and row:
            from ..blueprints.api import probe_feed

            found, error = probe_feed(row.url)
            row.last_checked_at = datetime.now(timezone.utc)
            row.last_result = error or f"{found} items in the feed"
            db.session.commit()
            flash(row.last_result, "ok" if not error else "err")
            return redirect(url_for("admin.sources"))
        if not row:
            row = NewsSource(name="Source", url="https://example.com/rss")
            db.session.add(row)
        row.name = (request.form.get("name") or row.name).strip()[:200]
        row.url = (request.form.get("url") or row.url).strip()
        row.site_url = (request.form.get("site_url") or "").strip() or None
        mode = request.form.get("image_mode") or "keep"
        row.image_mode = mode if mode in {"keep", "ai", "default"} else "keep"
        row.category_id = request.form.get("category_id") or None
        row.is_active = request.form.get("is_active") == "1"
        audit("source.save", row.name, row.image_mode)
        db.session.commit()
        flash("Source saved.", "ok")
        return redirect(url_for("admin.sources"))
    return render_template(
        "admin/sources.html",
        title="News Sources",
        rows=NewsSource.query.order_by(NewsSource.name).all(),
        categories=Category.query.order_by(Category.sort_order).all(),
    )


@admin_bp.route("/audio", methods=["GET", "POST"])
def audio():
    if not g.user.is_admin:
        abort(403)
    from ..models import AiKey, StoryAudio
    from ..services.speech import process_audio_queue

    if request.method == "POST":
        action = request.form.get("action")
        if action == "queue":
            missing = Post.query.filter(Post.status == "published", (Post.audio_url.is_(None)) | (Post.audio_url == "")).limit(25).all()
            for post in missing:
                if not StoryAudio.query.filter_by(post_id=post.id).first():
                    db.session.add(StoryAudio(post_id=post.id, status="queued"))
            db.session.commit()
            flash(f"Queued {len(missing)} stories.", "ok")
        elif action == "run":
            done = process_audio_queue(limit=5)
            flash(f"Synthesized {done} stories with the offline voice.", "ok")
        elif action == "key":
            secret = (request.form.get("secret") or "").strip()
            if len(secret) < 8:
                flash("Enter the full key. It is stored for this server only and never shown again.", "err")
            else:
                db.session.add(AiKey(provider=(request.form.get("provider") or "offline")[:40], label=(request.form.get("label") or "")[:80], secret=secret, last4=secret[-4:]))
                db.session.commit()
                flash("Key saved. Only the last four characters stay visible.", "ok")
        return redirect(url_for("admin.audio"))
    jobs = StoryAudio.query.order_by(StoryAudio.updated_at.desc()).limit(40).all()
    keys = [{"id": k.id, "provider": k.provider, "label": k.label, "last4": k.last4} for k in AiKey.query.order_by(AiKey.created_at.desc()).all()]
    return render_template("admin/audio.html", title="Story Audio", jobs=jobs, keys=keys)
