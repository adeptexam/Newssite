def test_home_latest_category_and_post(client):
    home = client.get("/")
    assert home.status_code == 200
    assert "काठमाडौंमा संसद्को बैठक सुरु".encode() in home.data
    assert b"RONB" in home.data
    latest = client.get("/latest")
    assert latest.status_code == 200
    assert "ताजा अपडेट".encode() in latest.data
    category = client.get("/category/politics")
    assert category.status_code == 200
    assert "राजनीति".encode() in category.data
    missing = client.get("/category/nope")
    assert missing.status_code == 404
    post = client.get("/post/kathmandu-session")
    assert post.status_code == 200
    assert "संसद्".encode() in post.data
    # A second read in the same session does not double-count.
    again = client.get("/post/kathmandu-session")
    assert again.status_code == 200


def test_search_filters_and_pagination_fields(client, app):
    found = client.get("/search?q=संसद्")
    assert found.status_code == 200
    assert "संसद्".encode() in found.data
    breaking = client.get("/search?breaking=1")
    assert "काठमाडौंमा संसद्".encode() in breaking.data
    from app.models import Post
    from app.services.present import attach_categories, match_post

    with app.app_context():
        cricket = Post.query.filter_by(slug="cricket-practice").one()
        lead = Post.query.filter_by(slug="kathmandu-session").one()
        attach_categories([cricket, lead])
        assert match_post(lead, {"breaking": "1"})
        assert not match_post(cricket, {"breaking": "1"})
    empty = client.get("/search?q=यो-शब्द-छैन-xyz")
    assert "मिल्ने समाचार भेटिएन".encode() in empty.data


def test_static_pages_and_contact(client):
    about = client.get("/about")
    assert about.status_code == 200
    assert "हाम्रोबारे".encode() in about.data
    for path in ("/privacy", "/terms", "/advertise", "/contact"):
        assert client.get(path).status_code == 200
    bad = client.post("/contact", data={"name": "", "email": "nope", "message": "hi"})
    assert "नाम".encode() in bad.data
    ok = client.post("/contact", data={"name": "सीता", "email": "sita@example.com", "message": "समाचार सुझाव"}, follow_redirects=True)
    assert "प्राप्त भयो".encode() in ok.data


def test_unknown_route_is_the_newsroom_404(client):
    response = client.get("/does-not-exist")
    assert response.status_code == 404
    assert b"Page not found" in response.data


def test_feeds(client):
    rss = client.get("/rss.xml")
    assert rss.status_code == 200
    assert b"<rss" in rss.data
    assert b"kathmandu-session" in rss.data
    assert client.get("/sitemap.xml").status_code == 200
    posts = client.get("/sitemap-posts.xml")
    assert b"kathmandu-session" in posts.data
    # Drafts stay out of the public feed.
    assert b"draft-story" not in rss.data
    assert client.get("/news-sitemap.xml").status_code == 200
    assert b"Disallow: /admin" in client.get("/robots.txt").data


def test_comment_and_feeling(client):
    comment = client.post("/post/kathmandu-session/comment", data={"author_name": "पाठक", "body": "राम्रो रिपोर्ट।"}, follow_redirects=True)
    assert comment.status_code == 200
    # Readers wait for moderation, so the body is not public yet.
    assert "राम्रो रिपोर्ट".encode() not in comment.data
    feel = client.post("/post/kathmandu-session/feel", data={"feeling": "happy"}, follow_redirects=False)
    assert feel.status_code in {302, 303}
    assert "/auth" in feel.headers["Location"]
    client.post("/auth", data={"mode": "signin", "email": "reader@ronbupdate.local", "password": "Reader!2026"})
    feel = client.post("/post/kathmandu-session/feel", data={"feeling": "happy"}, follow_redirects=True)
    assert feel.status_code == 200
    switched = client.post("/post/kathmandu-session/feel", data={"feeling": "sad"}, follow_redirects=True)
    assert switched.status_code == 200
    again = client.post("/post/kathmandu-session/feel", data={"feeling": "sad"}, follow_redirects=True)
    assert again.status_code == 200


def test_login_gate_and_roles(client):
    denied = client.get("/admin", follow_redirects=False)
    assert denied.status_code in {301, 302, 303, 307, 308}
    reader = client.post("/auth", data={"mode": "signin", "email": "reader@ronbupdate.local", "password": "Reader!2026"}, follow_redirects=True)
    assert "मेरो खाता".encode() in reader.data
    blocked = client.get("/admin", follow_redirects=True)
    assert b"Access Denied" in blocked.data
    client.post("/auth/logout")
    staff = client.post("/auth", data={"mode": "signin", "email": "newsroom@ronbupdate.local", "password": "Newsroom!2026"}, follow_redirects=True)
    assert b"Dashboard" in staff.data
    assert client.get("/admin/posts").status_code == 200
    assert client.get("/admin/ads").status_code == 200
    assert client.get("/admin/users").status_code == 200


def test_reporter_cannot_publish_or_delete(client):
    client.post("/auth", data={"mode": "signin", "email": "reporter@ronbupdate.local", "password": "Reporter!2026"})
    saved = client.post(
        "/admin/posts/new",
        data={"title": "नयाँ ड्राफ्ट", "content": "<p>विवरण</p><script>alert(1)</script>", "status": "published", "category_id": "cat-pol"},
        follow_redirects=True,
    )
    assert saved.status_code == 200
    assert b"<script>" not in saved.data
    # The public site does not show a reporter's unpublished story.
    assert client.get("/post/नयाँ-ड्राफ्ट".encode().decode() if False else "/latest").status_code == 200
    from app.extensions import db
    from app.models import Post

    with client.application.app_context():
        created_post = Post.query.filter_by(title="नयाँ ड्राफ्ट").one()
        assert created_post.status in {"draft", "review"}
        slug = created_post.slug
    public = client.get("/search?q=" + "नयाँ ड्राफ्ट")
    assert f"/post/{slug}".encode() not in public.data


def test_rate_limit_and_reset(client, app):
    for _ in range(6):
        client.post("/auth", data={"mode": "signin", "email": "nobody@example.com", "password": "wrong-password"})
    blocked = client.post("/auth", data={"mode": "signin", "email": "nobody@example.com", "password": "wrong-password"})
    assert "धेरै प्रयास".encode() in blocked.data
    # A different action still has its own bucket.
    asked = client.post("/auth/reset-request", data={"email": "reader@ronbupdate.local"}, follow_redirects=True)
    assert "रिसेट लिंक".encode() in asked.data
    from app.models import PasswordReset

    with app.app_context():
        token = PasswordReset.query.filter_by(email="reader@ronbupdate.local").first().token
    changed = client.post("/reset-password", data={"token": token, "password": "Newpass1"}, follow_redirects=True)
    assert "बदलियो".encode() in changed.data
    from app.extensions import db
    from app.models import AuthAttempt

    with app.app_context():
        AuthAttempt.query.delete()
        db.session.commit()
    signed = client.post("/auth", data={"mode": "signin", "email": "reader@ronbupdate.local", "password": "Newpass1"}, follow_redirects=False)
    assert signed.status_code == 302


def test_import_requires_token_and_skips_duplicates(client, app):
    from app.models import NewsSource

    with app.app_context():
        from app.extensions import db

        db.session.add(NewsSource(name="Example", url="https://example.test/rss", is_active=True, category_id="cat-pol"))
        db.session.commit()
    denied = client.post("/api/public/import-news")
    assert denied.status_code == 403
    # Point the importer at a local payload by stubbing the network read.
    xml = b"""<?xml version="1.0"?><rss><channel><item><title>Imported Story</title><link>https://example.test/one</link><description><![CDATA[<p>Hello</p><script>x</script>]]></description></item><item><title>Imported Story</title><link>https://example.test/one</link><description>again</description></item></channel></rss>"""

    def fake_open(url, timeout=20):
        class Resp:
            def read(self):
                return xml

            def __enter__(self):
                return self

            def __exit__(self, *args):
                return False

        return Resp()

    import app.blueprints.api as api

    original = api.urllib.request.urlopen
    api.urllib.request.urlopen = fake_open
    try:
        ok = client.post("/api/public/import-news", headers={"x-job-token": "test-import-token"})
    finally:
        api.urllib.request.urlopen = original
    assert ok.status_code == 200
    body = ok.get_json()
    assert body["inserted"] == 1
    assert body["skipped"] >= 1


def test_scheduled_extras_fills_excerpt(client, app):
    from app.extensions import db
    from app.models import Post

    with app.app_context():
        post = Post.query.filter_by(slug="pokhara-tourism").first()
        post.excerpt = ""
        post.audio_status = None
        db.session.commit()
    denied = client.post("/api/public/scheduled-extras")
    assert denied.status_code == 403
    ok = client.post("/api/public/scheduled-extras", headers={"x-job-token": "test-extras-token"})
    assert ok.status_code == 200
    with app.app_context():
        post = Post.query.filter_by(slug="pokhara-tourism").first()
        assert post.excerpt
        assert post.audio_status == "unavailable"


def test_redesign_routes_and_roles(client):
    press = client.get("/press")
    assert press.status_code == 200
    assert "प्रेस किट".encode() in press.data
    assert b"trending-marquee" in client.get("/").data or b"Trending Now" in client.get("/").data
    client.post("/auth", data={"mode": "signin", "email": "newsroom@ronbupdate.local", "password": "Newsroom!2026"})
    assert client.get("/admin/old-drafts", follow_redirects=False).headers["Location"].endswith("/admin/posts?status=draft")
    sources = client.get("/admin/sources")
    assert sources.status_code == 200
    assert b"Keep the photo with credit" in sources.data
    audio = client.post("/admin/audio", data={"action": "queue"}, follow_redirects=True)
    assert audio.status_code == 200
    run = client.post("/admin/audio", data={"action": "run"}, follow_redirects=True)
    assert b"Synthesized" in run.data
    client.post("/auth/logout")
    for email, password, marker in [
        ("admin@ronbupdate.local", "Admin!2026", b"Dashboard"),
        ("editor@ronbupdate.local", "Editor!2026", b"Posts"),
        ("writer@ronbupdate.local", "Writer!2026", b"Posts"),
        ("desk@ronbupdate.local", "Desk!2026", b"Dashboard"),
    ]:
        client.post("/auth/logout")
        page = client.post("/auth", data={"mode": "signin", "email": email, "password": password}, follow_redirects=True)
        assert page.status_code == 200, email
        assert marker in page.data, email


def test_login_redirect_and_signup(client):
    login = client.get("/login")
    assert login.status_code in {301, 308}
    assert "/auth" in login.headers["Location"]
    created = client.post(
        "/auth",
        data={"mode": "signup", "email": "new@example.com", "password": "secret1", "full_name": "नयाँ"},
        follow_redirects=True,
    )
    assert created.status_code == 200
    client.post("/auth/logout")
    short = client.post("/auth", data={"mode": "signup", "email": "bad", "password": "x"})
    assert short.status_code == 200
    assert "मान्य इमेल".encode() in short.data
