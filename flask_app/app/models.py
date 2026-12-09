from datetime import datetime, timezone

from sqlalchemy import JSON

from .extensions import db


def utcnow():
    return datetime.now(timezone.utc)


class User(db.Model):
    __tablename__ = "users"
    id = db.Column(db.String(36), primary_key=True)
    email = db.Column(db.String(255), unique=True, nullable=False, index=True)
    password_hash = db.Column(db.String(255), nullable=False, default="")
    full_name = db.Column(db.String(120), default="")
    role = db.Column(db.String(40), nullable=False, default="user", index=True)
    permission_extras = db.Column(JSON, default=list)
    bio = db.Column(db.Text, default="")
    avatar_url = db.Column(db.Text, default="")
    phone = db.Column(db.String(40), default="")
    facebook_url = db.Column(db.Text, default="")
    twitter_url = db.Column(db.Text, default="")
    youtube_url = db.Column(db.Text, default="")
    website_url = db.Column(db.Text, default="")
    is_active = db.Column(db.Boolean, default=True, nullable=False)
    email_confirmed = db.Column(db.Boolean, default=False, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow, onupdate=utcnow)

    @property
    def is_staff(self):
        return self.role in {"superadmin", "admin", "editor", "writer", "reporter"} or self.role not in {"user"}

    @property
    def is_admin(self):
        return self.role in {"superadmin", "admin"}

    @property
    def is_superadmin(self):
        return self.role == "superadmin"


class CustomRole(db.Model):
    __tablename__ = "custom_roles"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(40), unique=True, nullable=False)
    permissions = db.Column(JSON, default=list)


class Category(db.Model):
    __tablename__ = "categories"
    id = db.Column(db.String(36), primary_key=True)
    name = db.Column(db.String(200), nullable=False, default="")
    name_np = db.Column(db.String(200), nullable=False, default="")
    slug = db.Column(db.String(200), unique=True, nullable=False, index=True)
    color = db.Column(db.String(40), default="")
    sort_order = db.Column(db.Integer, default=0)
    parent_id = db.Column(db.String(36), index=True)
    description = db.Column(db.Text)


class Post(db.Model):
    __tablename__ = "posts"
    id = db.Column(db.String(36), primary_key=True)
    title = db.Column(db.Text, nullable=False, default="")
    slug = db.Column(db.String(300), unique=True, nullable=False, index=True)
    excerpt = db.Column(db.Text)
    content = db.Column(db.Text)
    image_url = db.Column(db.Text)
    category_id = db.Column(db.String(36), index=True)
    author_id = db.Column(db.String(36), index=True)
    author_name = db.Column(db.String(200))
    status = db.Column(db.String(20), default="draft", index=True)
    is_featured = db.Column(db.Boolean, default=False)
    is_breaking = db.Column(db.Boolean, default=False)
    total_views = db.Column(db.Integer, default=0)
    is_sample = db.Column(db.Boolean, default=False)
    source_name = db.Column(db.String(200))
    source_url = db.Column(db.Text, index=True)
    seo_keywords = db.Column(JSON)
    attachments = db.Column(JSON, default=list)
    audio_url = db.Column(db.Text)
    audio_status = db.Column(db.String(40))
    video_url = db.Column(db.Text)
    published_at = db.Column(db.DateTime(timezone=True), index=True)
    scheduled_at = db.Column(db.DateTime(timezone=True))
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow)


class PostRevision(db.Model):
    __tablename__ = "post_revisions"
    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.String(36), index=True, nullable=False)
    title = db.Column(db.Text)
    excerpt = db.Column(db.Text)
    content = db.Column(db.Text)
    status = db.Column(db.String(20))
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)


class Correction(db.Model):
    __tablename__ = "corrections"
    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.String(36), index=True, nullable=False)
    note = db.Column(db.Text, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)
    is_public = db.Column(db.Boolean, default=True)


class Comment(db.Model):
    __tablename__ = "post_comments"
    id = db.Column(db.String(36), primary_key=True)
    post_id = db.Column(db.String(36), index=True, nullable=False)
    user_id = db.Column(db.String(36))
    author_name = db.Column(db.String(200), default="")
    body = db.Column(db.Text, nullable=False)
    is_approved = db.Column(db.Boolean, default=False, index=True)
    status = db.Column(db.String(20), default="pending")  # pending, approved, trash
    parent_id = db.Column(db.String(36))
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)


class PostFeeling(db.Model):
    __tablename__ = "post_feelings"
    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.String(36), index=True, nullable=False)
    feeling = db.Column(db.String(20), nullable=False)
    count = db.Column(db.Integer, default=0)


class PostLike(db.Model):
    __tablename__ = "post_likes"
    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.String(36), index=True, nullable=False)
    count = db.Column(db.Integer, default=0)


class PostView(db.Model):
    __tablename__ = "post_views"
    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.String(36), index=True, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, index=True)


class Setting(db.Model):
    __tablename__ = "site_settings"
    key = db.Column(db.String(120), primary_key=True)
    value = db.Column(db.Text, default="")


class SitePage(db.Model):
    __tablename__ = "site_pages"
    id = db.Column(db.String(36), primary_key=True)
    slug = db.Column(db.String(200), unique=True, nullable=False, index=True)
    title = db.Column(db.String(300), default="")
    content = db.Column(db.Text, default="")
    seo_description = db.Column(db.Text, default="")
    featured_image = db.Column(db.Text)
    status = db.Column(db.String(20), default="draft", index=True)
    views = db.Column(db.Integer, default=0)
    scheduled_at = db.Column(db.DateTime(timezone=True))
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow)


class Ad(db.Model):
    __tablename__ = "ads"
    id = db.Column(db.String(36), primary_key=True)
    name = db.Column(db.String(200), default="")
    slot = db.Column(db.String(40), index=True, nullable=False)
    image_url = db.Column(db.Text)
    image_path = db.Column(db.Text)
    image_width = db.Column(db.Integer)
    image_height = db.Column(db.Integer)
    link_url = db.Column(db.Text)
    html = db.Column(db.Text)
    is_active = db.Column(db.Boolean, default=True)
    sort_order = db.Column(db.Integer, default=0)
    starts_at = db.Column(db.DateTime(timezone=True))
    ends_at = db.Column(db.DateTime(timezone=True))
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow)


class AdEvent(db.Model):
    __tablename__ = "ad_events"
    id = db.Column(db.Integer, primary_key=True)
    ad_id = db.Column(db.String(36), index=True)
    slot = db.Column(db.String(40), index=True)
    kind = db.Column(db.String(20))  # impression, click
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, index=True)


class Media(db.Model):
    __tablename__ = "media"
    id = db.Column(db.String(36), primary_key=True)
    owner_id = db.Column(db.String(36), index=True)
    filename = db.Column(db.String(300))
    path = db.Column(db.Text, nullable=False)
    url = db.Column(db.Text, nullable=False)
    mime = db.Column(db.String(80))
    alt = db.Column(db.String(300), default="")
    width = db.Column(db.Integer)
    height = db.Column(db.Integer)
    prefix = db.Column(db.String(40), default="media")  # media | branding
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)


class WebStory(db.Model):
    __tablename__ = "web_stories"
    id = db.Column(db.String(36), primary_key=True)
    title = db.Column(db.String(300), nullable=False)
    category = db.Column(db.String(120))
    cover_image = db.Column(db.Text)
    slides = db.Column(JSON, default=list)
    status = db.Column(db.String(20), default="draft", index=True)
    sort_order = db.Column(db.Integer, default=0)
    author_id = db.Column(db.String(36))
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow)


class HomepageSection(db.Model):
    __tablename__ = "homepage_sections"
    id = db.Column(db.String(36), primary_key=True)
    title = db.Column(db.String(200))
    category_id = db.Column(db.String(36), index=True)
    layout_type = db.Column(db.String(40), default="grid")
    post_limit = db.Column(db.Integer, default=8)
    sort_order = db.Column(db.Integer, default=0)
    is_active = db.Column(db.Boolean, default=True)


class AuditLog(db.Model):
    __tablename__ = "audit_logs"
    id = db.Column(db.Integer, primary_key=True)
    actor_id = db.Column(db.String(36))
    actor_email = db.Column(db.String(255))
    action = db.Column(db.String(80), nullable=False)
    target = db.Column(db.String(200))
    detail = db.Column(db.Text)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow, index=True)


class SavedSearch(db.Model):
    __tablename__ = "saved_searches"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(36), index=True, nullable=False)
    search_text = db.Column(db.String(300), default="")
    label = db.Column(db.String(300), default="")
    params = db.Column(db.Text, default="")
    alerts = db.Column(db.Boolean, default=True)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)


class CategoryFollow(db.Model):
    __tablename__ = "category_follows"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(36), index=True, nullable=False)
    category_id = db.Column(db.String(36), index=True, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)


class AuthAttempt(db.Model):
    __tablename__ = "auth_attempts"
    id = db.Column(db.Integer, primary_key=True)
    bucket = db.Column(db.String(220), unique=True, nullable=False)
    count = db.Column(db.Integer, default=0)
    window_start = db.Column(db.DateTime(timezone=True), default=utcnow)


class PasswordReset(db.Model):
    __tablename__ = "password_resets"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(255), index=True, nullable=False)
    token = db.Column(db.String(80), unique=True, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)
    used = db.Column(db.Boolean, default=False)


class NewsSource(db.Model):
    __tablename__ = "news_sources"
    id = db.Column(db.Integer, primary_key=True)
    name = db.Column(db.String(200), nullable=False)
    url = db.Column(db.Text, nullable=False)
    site_url = db.Column(db.Text)
    image_mode = db.Column(db.String(20), default="keep")  # keep | ai | default
    is_active = db.Column(db.Boolean, default=True)
    category_id = db.Column(db.String(36))
    last_checked_at = db.Column(db.DateTime(timezone=True))
    last_result = db.Column(db.Text)
    imported_today = db.Column(db.Integer, default=0)
    imported_total = db.Column(db.Integer, default=0)


class ReaderReaction(db.Model):
    __tablename__ = "reader_reactions"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(36), index=True, nullable=False)
    post_id = db.Column(db.String(36), index=True, nullable=False)
    feeling = db.Column(db.String(20), nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)
    __table_args__ = (db.UniqueConstraint("user_id", "post_id", name="uq_reader_feeling"),)


class CommentVote(db.Model):
    __tablename__ = "comment_votes"
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.String(36), index=True, nullable=False)
    comment_id = db.Column(db.String(36), index=True, nullable=False)
    vote = db.Column(db.Integer, nullable=False)  # 1 or -1
    __table_args__ = (db.UniqueConstraint("user_id", "comment_id", name="uq_comment_vote"),)


class StoryAudio(db.Model):
    __tablename__ = "story_audio"
    id = db.Column(db.Integer, primary_key=True)
    post_id = db.Column(db.String(36), unique=True, index=True, nullable=False)
    status = db.Column(db.String(20), default="queued")  # queued, ready, failed
    url = db.Column(db.Text)
    error = db.Column(db.Text)
    updated_at = db.Column(db.DateTime(timezone=True), default=utcnow)


class AiKey(db.Model):
    __tablename__ = "ai_keys"
    id = db.Column(db.Integer, primary_key=True)
    provider = db.Column(db.String(40), nullable=False)
    label = db.Column(db.String(80), default="")
    secret = db.Column(db.Text, nullable=False)
    last4 = db.Column(db.String(8), default="")
    created_at = db.Column(db.DateTime(timezone=True), default=utcnow)


class JobToken(db.Model):
    __tablename__ = "job_tokens"
    name = db.Column(db.String(40), primary_key=True)
    token = db.Column(db.String(200), nullable=False)
