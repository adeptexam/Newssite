"""Load the public news snapshot and the local newsroom accounts."""

import gzip
import json
import uuid
from datetime import datetime, timedelta, timezone
from pathlib import Path

from .extensions import db
from .models import (
    Ad,
    Category,
    Comment,
    HomepageSection,
    JobToken,
    Post,
    Setting,
    SitePage,
    User,
    WebStory,
)
from .services.auth import hash_password
from .services.text import parse_dt


def _load_snapshot(path: str):
    file = Path(path)
    if not file.exists():
        alt = file.with_suffix("") if file.suffix == ".gz" else Path(str(file) + ".gz")
        # snapshot.json.gz lives next to a missing snapshot.json
        gz = file if file.suffix == ".gz" else Path(str(file) + ".gz")
        if gz.exists():
            file = gz
        elif alt.exists():
            file = alt
        else:
            return None
    raw = gzip.open(file, "rt", encoding="utf-8").read() if file.suffix == ".gz" else file.read_text(encoding="utf-8")
    return json.loads(raw)


def ensure_staff(app):
    email = app.config["ADMIN_EMAIL"].lower()
    if not User.query.filter(db.func.lower(User.email) == email).first():
        db.session.add(
            User(
                id=str(uuid.uuid4()),
                email=email,
                password_hash=hash_password(app.config["ADMIN_PASSWORD"]),
                full_name=app.config["ADMIN_NAME"],
                role="superadmin",
                is_active=True,
                email_confirmed=True,
            )
        )
    if not User.query.filter_by(email="reader@ronbupdate.local").first():
        db.session.add(
            User(
                id=str(uuid.uuid4()),
                email="reader@ronbupdate.local",
                password_hash=hash_password("Reader!2026"),
                full_name="पाठक",
                role="user",
                is_active=True,
                email_confirmed=True,
            )
        )
    for name, token in (
        ("news_import", app.config["NEWS_IMPORT_TOKEN"]),
        ("scheduled_extras", app.config["SCHEDULED_EXTRAS_TOKEN"]),
    ):
        row = JobToken.query.get(name)
        if not row:
            db.session.add(JobToken(name=name, token=token))
        else:
            row.token = token
    db.session.commit()


def seed_snapshot(app):
    if Post.query.first():
        ensure_staff(app)
        return "exists"
    data = _load_snapshot(app.config["SNAPSHOT_PATH"])
    if not data:
        seed_minimal(app)
        return "minimal"
    for row in data.get("categories") or []:
        db.session.add(
            Category(
                id=row["id"],
                name=row.get("name") or "",
                name_np=row.get("name_np") or row.get("name") or "",
                slug=row.get("slug") or row["id"][:8],
                color=row.get("color") or "",
                sort_order=row.get("sort_order") or 0,
                parent_id=row.get("parent_id"),
                description=row.get("description"),
            )
        )
    db.session.commit()
    posts = []
    for row in data.get("posts") or []:
        posts.append(
            {
                "id": row["id"],
                "title": row.get("title") or "",
                "slug": row.get("slug") or row["id"][:12],
                "excerpt": row.get("excerpt"),
                "content": row.get("content"),
                "image_url": row.get("image_url"),
                "category_id": row.get("category_id"),
                "author_id": row.get("author_id"),
                "author_name": row.get("author_name"),
                "status": row.get("status") or "published",
                "is_featured": bool(row.get("is_featured")),
                "is_breaking": bool(row.get("is_breaking")),
                "total_views": row.get("total_views") or 0,
                "is_sample": bool(row.get("is_sample")),
                "source_name": row.get("source_name"),
                "source_url": row.get("source_url"),
                "seo_keywords": row.get("seo_keywords"),
                "audio_url": row.get("audio_url"),
                "audio_status": row.get("audio_status"),
                "video_url": row.get("video_url"),
                "published_at": parse_dt(row.get("published_at")),
                "scheduled_at": parse_dt(row.get("scheduled_at")),
                "created_at": parse_dt(row.get("created_at")) or datetime.now(timezone.utc),
                "updated_at": parse_dt(row.get("updated_at")) or datetime.now(timezone.utc),
            }
        )
    for start in range(0, len(posts), 500):
        db.session.bulk_insert_mappings(Post, posts[start : start + 500])
        db.session.commit()
    for row in data.get("ads") or []:
        db.session.add(
            Ad(
                id=row["id"],
                name=row.get("name") or "",
                slot=row.get("slot") or "header",
                image_url=row.get("image_url"),
                image_path=row.get("image_path"),
                image_width=row.get("image_width"),
                image_height=row.get("image_height"),
                link_url=row.get("link_url"),
                html=row.get("html"),
                is_active=bool(row.get("is_active", True)),
                sort_order=row.get("sort_order") or 0,
                starts_at=parse_dt(row.get("starts_at")),
                ends_at=parse_dt(row.get("ends_at")),
            )
        )
    for row in data.get("homepage_sections") or []:
        db.session.add(
            HomepageSection(
                id=row["id"],
                title=row.get("title"),
                category_id=row.get("category_id"),
                layout_type=row.get("layout_type") or "grid",
                post_limit=row.get("post_limit") or 8,
                sort_order=row.get("sort_order") or 0,
                is_active=bool(row.get("is_active", True)),
            )
        )
    for row in data.get("site_pages") or []:
        db.session.add(
            SitePage(
                id=row["id"],
                slug=row.get("slug"),
                title=row.get("title") or "",
                content=row.get("content") or "",
                seo_description=row.get("seo_description") or "",
                featured_image=row.get("featured_image"),
                status=row.get("status") or "published",
                views=row.get("views") or 0,
                updated_at=parse_dt(row.get("updated_at")),
            )
        )
    for row in data.get("web_stories") or []:
        db.session.add(
            WebStory(
                id=row["id"],
                title=row.get("title") or "",
                category=row.get("category"),
                cover_image=row.get("cover_image"),
                slides=row.get("slides") or [],
                status=row.get("status") or "draft",
                sort_order=row.get("sort_order") or 0,
                author_id=row.get("author_id"),
            )
        )
    for key, value in (data.get("settings") or {}).items():
        if isinstance(value, (dict, list)):
            value = json.dumps(value, ensure_ascii=False)
        db.session.add(Setting(key=key, value=value if value is not None else ""))
    for row in data.get("comments") or []:
        approved = bool(row.get("is_approved"))
        db.session.add(
            Comment(
                id=row["id"],
                post_id=row["post_id"],
                user_id=row.get("user_id"),
                author_name=row.get("author_name") or "",
                body=row.get("body") or "",
                is_approved=approved,
                status="approved" if approved else "pending",
                parent_id=row.get("parent_id"),
                created_at=parse_dt(row.get("created_at")),
            )
        )
    db.session.commit()
    ensure_staff(app)
    return "snapshot"


def seed_minimal(app):
    """Small catalogue used by the test suite."""
    if Category.query.first():
        ensure_staff(app)
        return
    politics = Category(id="cat-pol", name="Politics", name_np="राजनीति", slug="politics", sort_order=1, color="red")
    sports = Category(id="cat-spo", name="Sports", name_np="खेलकुद", slug="sports", sort_order=2, color="green", parent_id=None)
    cricket = Category(id="cat-cri", name="Cricket", name_np="क्रिकेट", slug="cricket", sort_order=1, parent_id="cat-spo")
    db.session.add_all([politics, sports, cricket])
    now = datetime.now(timezone.utc)
    posts = [
        Post(
            id="post-1",
            title="काठमाडौंमा संसद्को बैठक सुरु",
            slug="kathmandu-session",
            excerpt="संसद्को हिउँदे अधिवेशन आजबाट सुरु भएको छ।",
            content="<p>काठमाडौं। संसद्को हिउँदे अधिवेशन आजबाट सुरु भएको छ।</p><p>सदनमा विधेयकमाथि छलफल हुनेछ।</p><p>प्रतिपक्षले संशोधन दर्ता गरेको छ।</p><p>निर्णय साँझसम्म आउने अपेक्षा छ।</p>",
            image_url="https://picsum.photos/seed/kathmandu/1200/800",
            category_id="cat-pol",
            author_name="RONB Update",
            status="published",
            is_featured=True,
            is_breaking=True,
            total_views=120,
            published_at=now - timedelta(hours=2),
            seo_keywords=["संसद्", "काठमाडौं"],
        ),
        Post(
            id="post-2",
            title="पोखरामा पर्यटन सिजन सुरु",
            slug="pokhara-tourism",
            excerpt="गण्डकी प्रदेशमा पर्यटकको चहलपहल बढेको छ।",
            content="<p>पोखरा। पर्यटन सिजन सुरु भएको छ।</p>",
            category_id="cat-pol",
            author_name="सीता श्रेष्ठ",
            author_id="author-sita",
            status="published",
            total_views=40,
            published_at=now - timedelta(hours=5),
            source_name="RONB",
        ),
        Post(
            id="post-3",
            title="क्रिकेट टोलीको अभ्यास सुरु",
            slug="cricket-practice",
            excerpt="राष्ट्रिय क्रिकेट टोलीले अभ्यास थालेको छ।",
            content="<p>क्रिकेट अभ्यास जारी छ।</p>",
            category_id="cat-cri",
            status="published",
            total_views=80,
            published_at=now - timedelta(days=1),
            video_url="https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        ),
        Post(
            id="post-draft",
            title="ड्राफ्ट समाचार",
            slug="draft-story",
            excerpt="अझै प्रकाशित छैन।",
            content="<p>ड्राफ्ट</p>",
            category_id="cat-pol",
            status="draft",
            author_id="reporter-1",
            author_name="रिपोर्टर",
            updated_at=now - timedelta(days=45),
        ),
    ]
    db.session.add_all(posts)
    db.session.add(Setting(key="header_layout", value="classic"))
    db.session.add(Setting(key="footer_layout", value="classic"))
    db.session.add(Setting(key="adsense_enabled", value="false"))
    db.session.add(
        WebStory(
            id="story-1",
            title="काठमाडौं अपडेट",
            category="राजनीति",
            cover_image="/static/img/hero-news.jpg",
            slides=[{"image": "/static/img/hero-news.jpg", "caption": "सदन"}],
            status="published",
            sort_order=0,
        )
    )
    db.session.add(
        HomepageSection(id="sec-1", category_id="cat-pol", layout_type="grid", post_limit=8, sort_order=0, is_active=True)
    )
    db.session.commit()
    reporter = User(
        id="reporter-1",
        email="reporter@ronbupdate.local",
        password_hash=hash_password("Reporter!2026"),
        full_name="रिपोर्टर",
        role="reporter",
        is_active=True,
        email_confirmed=True,
    )
    db.session.add(reporter)
    ensure_staff(app)
