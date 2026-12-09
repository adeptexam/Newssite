from datetime import datetime, timedelta, timezone
from xml.sax.saxutils import escape

from flask import Blueprint, Response, request

from ..models import Category, Post
from ..services.present import resolve_brand, settings_map
from ..services.text import strip_html

feeds_bp = Blueprint("feeds", __name__)


def _posts(limit=500):
    return (
        Post.query.filter(Post.status == "published", Post.is_sample.is_(False))
        .order_by(Post.published_at.desc().nulls_last())
        .limit(limit)
        .all()
    )


def _base():
    return request.url_root.rstrip("/")


@feeds_bp.route("/rss.xml")
def rss():
    brand = resolve_brand(settings_map())
    base = _base()
    items = []
    for post in _posts(50):
        link = f"{base}/post/{post.slug}"
        when = post.published_at or post.created_at or datetime.now(timezone.utc)
        stamp = when.strftime("%a, %d %b %Y %H:%M:%S +0000")
        desc = escape(post.excerpt or strip_html(post.content)[:400])
        items.append(
            f"<item><title>{escape(post.title)}</title><link>{link}</link><guid>{link}</guid>"
            f"<pubDate>{stamp}</pubDate><description>{desc}</description></item>"
        )
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<rss version="2.0"><channel>'
        f"<title>{escape(brand['name'])}</title><link>{base}/</link>"
        f"<description>{escape(brand['description'])}</description>"
        + "".join(items)
        + "</channel></rss>"
    )
    return Response(xml, mimetype="application/rss+xml; charset=utf-8")


@feeds_bp.route("/sitemap.xml")
def sitemap_index():
    base = _base()
    xml = (
        '<?xml version="1.0" encoding="UTF-8"?>'
        '<sitemapindex xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">'
        f"<sitemap><loc>{base}/sitemap-posts.xml</loc></sitemap>"
        f"<sitemap><loc>{base}/news-sitemap.xml</loc></sitemap>"
        "</sitemapindex>"
    )
    return Response(xml, mimetype="application/xml")


@feeds_bp.route("/sitemap-posts.xml")
def sitemap_posts():
    base = _base()
    urls = [f"{base}/", f"{base}/latest", f"{base}/search", f"{base}/about", f"{base}/contact", f"{base}/privacy", f"{base}/terms", f"{base}/advertise"]
    for cat in Category.query.all():
        urls.append(f"{base}/category/{cat.slug}")
    body = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">']
    for url in urls:
        body.append(f"<url><loc>{escape(url)}</loc></url>")
    for post in _posts(2000):
        last = (post.updated_at or post.published_at or datetime.now(timezone.utc)).strftime("%Y-%m-%d")
        body.append(f"<url><loc>{base}/post/{escape(post.slug)}</loc><lastmod>{last}</lastmod></url>")
    body.append("</urlset>")
    return Response("".join(body), mimetype="application/xml")


@feeds_bp.route("/news-sitemap.xml")
def news_sitemap():
    base = _base()
    brand = resolve_brand(settings_map())
    since = datetime.now(timezone.utc) - timedelta(days=2)
    rows = (
        Post.query.filter(Post.status == "published", Post.is_sample.is_(False), Post.published_at >= since)
        .order_by(Post.published_at.desc())
        .limit(1000)
        .all()
    )
    parts = [
        '<?xml version="1.0" encoding="UTF-8"?>',
        '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:news="http://www.google.com/schemas/sitemap-news/0.9">',
    ]
    for post in rows:
        pub = (post.published_at or datetime.now(timezone.utc)).strftime("%Y-%m-%dT%H:%M:%SZ")
        parts.append(
            "<url>"
            f"<loc>{base}/post/{escape(post.slug)}</loc>"
            "<news:news><news:publication>"
            f"<news:name>{escape(brand['name'])}</news:name><news:language>ne</news:language>"
            "</news:publication>"
            f"<news:publication_date>{pub}</news:publication_date>"
            f"<news:title>{escape(post.title)}</news:title>"
            "</news:news></url>"
        )
    parts.append("</urlset>")
    return Response("".join(parts), mimetype="application/xml")
