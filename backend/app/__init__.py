"""Flask application factory with Flasgger Swagger UI and Supabase wiring."""

from __future__ import annotations

from flasgger import Swagger
from flask import Flask, jsonify
from flask_cors import CORS

from .backup import start_backup_scheduler
from .config import Settings, load_settings
from .routes.admin import admin_bp
from .routes.ads import ads_bp
from .routes.auth_routes import auth_bp
from .routes.jobs import jobs_bp
from .routes.public import public_bp
from .supabase_client import SupabaseClient, SupabaseError

SWAGGER_TEMPLATE = {
    "swagger": "2.0",
    "info": {
        "title": "RONB Update — Supabase Flask API",
        "description": (
            "Python Flask backend fully linked to Supabase (PostgREST, Auth, RPCs, Storage, and Edge Feeds) "
            "covering all public navigation, reader engagement, newsroom admin, and background job routes."
        ),
        "version": "1.0.0",
    },
    "securityDefinitions": {
        "BearerAuth": {
            "type": "apiKey",
            "name": "Authorization",
            "in": "header",
            "description": "Supabase JWT access token: Bearer <token>",
        }
    },
    "basePath": "/",
}


def create_app(settings: Settings | None = None, supabase_client: SupabaseClient | None = None) -> Flask:
    cfg = settings or load_settings()
    app = Flask(__name__)
    app.config["SWAGGER"] = {
        "title": "RONB Update API Docs",
        "uiversion": 3,
        "openapi": "2.0",
    }

    CORS(app, resources={r"/api/*": {"origins": cfg.cors_origins}})
    Swagger(app, template=SWAGGER_TEMPLATE)

    sb = supabase_client or SupabaseClient.from_settings(cfg)
    app.extensions["settings"] = cfg
    app.extensions["supabase"] = sb

    app.register_blueprint(public_bp)
    app.register_blueprint(auth_bp)
    app.register_blueprint(ads_bp)
    app.register_blueprint(admin_bp)
    app.register_blueprint(jobs_bp)

    @app.get("/")
    def index():
        """
        API root summary
        ---
        tags:
          - System
        responses:
          200:
            description: Links to Swagger UI and health check
        """
        return jsonify({
            "service": "RONB Update Flask + Supabase Backend",
            "swagger_ui": "/apidocs/",
            "openapi_spec": "/apispec_1.json",
            "health": "/api/health",
        })

    @app.get("/api/health")
    def health():
        """
        Health check verifying Supabase connectivity
        ---
        tags:
          - System
        responses:
          200:
            description: Healthy
          503:
            description: Supabase unavailable or unconfigured
        """
        if not cfg.has_supabase:
            return jsonify({"ok": False, "supabase": "unconfigured"}), 503
        cats = sb.select("categories", select="id", limit=1)
        return jsonify({
            "ok": True,
            "supabase": "connected",
            "service_role_configured": cfg.has_service_role,
            "sample_categories": len(cats),
        })

    @app.errorhandler(SupabaseError)
    def handle_supabase_error(err: SupabaseError):
        return jsonify({"error": err.message, "details": err.details}), err.status_code

    if cfg.auto_backup_enabled and not app.config.get("TESTING"):
        start_backup_scheduler(app)

    return app
