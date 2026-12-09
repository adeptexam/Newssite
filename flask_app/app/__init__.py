import secrets
from pathlib import Path

from flask import Flask, abort, g, redirect, request, send_from_directory, session, url_for
from markupsafe import Markup

from .config import Config
from .extensions import db
from .models import User
from .services.permissions import can, can_access_newsroom
from .services.present import ago, icon, np
from .services.sanitize import sanitize_html
from .services.text import author_role, display_author, reading_time_np, time_ago_np, to_nepali_digits


def _ensure_columns():
    """Add columns introduced after the first SQLite file was created."""
    from sqlalchemy import inspect, text

    wanted = {
        "posts": {"attachments": "TEXT"},
        "news_sources": {
            "site_url": "TEXT",
            "image_mode": "VARCHAR(20) DEFAULT 'keep'",
            "last_checked_at": "DATETIME",
            "last_result": "TEXT",
            "imported_today": "INTEGER DEFAULT 0",
            "imported_total": "INTEGER DEFAULT 0",
        },
    }
    inspector = inspect(db.engine)
    existing = set(inspector.get_table_names())
    for table, columns in wanted.items():
        if table not in existing:
            continue
        have = {col["name"] for col in inspector.get_columns(table)}
        for name, ddl in columns.items():
            if name not in have:
                db.session.execute(text(f"ALTER TABLE {table} ADD COLUMN {name} {ddl}"))
    db.session.commit()


def create_app(config_object=None):
    app = Flask(
        __name__,
        template_folder="templates",
        static_folder="static",
        static_url_path="/static",
    )
    app.config.from_object(config_object or Config)
    app.url_map.strict_slashes = False
    Path(app.instance_path).mkdir(parents=True, exist_ok=True)
    upload = Path(app.root_path) / "static" / "uploads"
    upload.mkdir(parents=True, exist_ok=True)
    db.init_app(app)

    @app.before_request
    def load_user():
        if "csrf" not in session:
            session["csrf"] = secrets.token_hex(16)
        uid = session.get("uid")
        g.user = db.session.get(User, uid) if uid else None
        if app.config.get("TESTING"):
            return
        if request.method == "POST" and not request.path.startswith("/api/"):
            token = request.form.get("csrf") or request.headers.get("X-CSRF-Token")
            if not token or token != session.get("csrf"):
                abort(400)

    @app.context_processor
    def inject_globals():
        return {
            "icon": icon,
            "np": to_nepali_digits,
            "ago": time_ago_np,
            "csrf": session.get("csrf", ""),
            "current_user": g.get("user"),
            "can": lambda perm: can(g.get("user"), perm),
            "newsroom": can_access_newsroom(g.get("user")),
            "sanitize": lambda html: Markup(sanitize_html(html)),
            "display_author": display_author,
            "author_role": author_role,
            "reading_time_np": reading_time_np,
            "post_ago": ago,
        }

    @app.route("/favicon.png")
    def favicon():
        return send_from_directory(Path(app.root_path) / "static" / "img", "favicon.png")

    @app.route("/__l5e/<path:name>")
    def l5e_assets(name):
        folder = (Path(app.root_path) / "static" / "l5e").resolve()
        target = (folder / name).resolve()
        if folder not in target.parents and target != folder:
            abort(404)
        if target.is_file():
            return send_from_directory(target.parent, target.name)
        fallback = folder / ("logo.png" if "logo" in name else "featured.jpg")
        if fallback.is_file():
            return send_from_directory(fallback.parent, fallback.name)
        return redirect(url_for("static", filename="img/logo.svg" if "logo" in name else "img/hero-news.jpg"))

    from .blueprints.admin import admin_bp
    from .blueprints.api import api_bp
    from .blueprints.auth import auth_bp
    from .blueprints.feeds import feeds_bp
    from .blueprints.public import public_bp, shell

    app.context_processor(shell)

    app.register_blueprint(public_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(feeds_bp)
    app.register_blueprint(api_bp)

    with app.app_context():
        db.create_all()
        _ensure_columns()
        if app.config.get("SEED_ON_START") and not app.config.get("TESTING"):
            from .seed import seed_snapshot

            seed_snapshot(app)

    @app.errorhandler(404)
    def not_found(_e):
        from flask import render_template

        return render_template("pages/notfound.html"), 404

    return app
