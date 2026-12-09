import re
import uuid

from flask import Blueprint, current_app, flash, g, redirect, render_template, request, session, url_for

from ..extensions import db
from ..models import User
from ..services.auth import consume_reset, hash_password, issue_reset, verify_password, within_limit
from ..services.permissions import can_access_newsroom

auth_bp = Blueprint("auth", __name__)

EMAIL = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def _redirect_for(user):
    return url_for("admin.dashboard") if can_access_newsroom(user) else url_for("public.profile")


@auth_bp.route("/login")
def login_redirect():
    return redirect(url_for("auth.auth_page"), code=301)


@auth_bp.route("/auth", methods=["GET", "POST"])
def auth_page():
    if g.user:
        return redirect(_redirect_for(g.user))
    mode = request.args.get("mode") or request.form.get("mode") or "signin"
    if request.method == "POST":
        email = (request.form.get("email") or "").strip().lower()
        password = request.form.get("password") or ""
        name = (request.form.get("full_name") or "").strip()
        action = "signup" if mode == "signup" else "signin"
        if not EMAIL.match(email) or len(email) > 255:
            flash("मान्य इमेल दिनुहोस्", "err")
            return render_template("pages/auth.html", mode=mode, email=email, full_name=name)
        if len(password) < 6 or len(password) > 72:
            flash("पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ", "err")
            return render_template("pages/auth.html", mode=mode, email=email, full_name=name)
        if not within_limit(action, email):
            flash("धेरै प्रयास भयो। केही समयपछि फेरि प्रयास गर्नुहोस्।", "err")
            return render_template("pages/auth.html", mode=mode, email=email, full_name=name)
        if action == "signin":
            user = User.query.filter(db.func.lower(User.email) == email).first()
            if not user or not user.is_active or not verify_password(user, password):
                flash("इमेल वा पासवर्ड मिलेन।", "err")
                return render_template("pages/auth.html", mode=mode, email=email)
            if not user.email_confirmed and not current_app.config.get("AUTH_AUTO_CONFIRM"):
                flash("पहिले इमेल पुष्टि गर्नुहोस्।", "err")
                return render_template("pages/auth.html", mode=mode, email=email)
            session["uid"] = user.id
            session.permanent = True
            flash("स्वागत छ!", "ok")
            return redirect(_redirect_for(user))
        if User.query.filter(db.func.lower(User.email) == email).first():
            flash("यो इमेल पहिले नै दर्ता छ।", "err")
            return render_template("pages/auth.html", mode="signup", email=email, full_name=name)
        user = User(
            id=str(uuid.uuid4()),
            email=email,
            password_hash=hash_password(password),
            full_name=name[:100],
            role="user",
            is_active=True,
            email_confirmed=bool(current_app.config.get("AUTH_AUTO_CONFIRM")),
        )
        db.session.add(user)
        db.session.commit()
        if user.email_confirmed:
            session["uid"] = user.id
            flash("खाता बन्यो। स्वागत छ!", "ok")
            return redirect(url_for("public.profile"))
        flash("खाता बन्यो — इमेल पुष्टि गर्नुहोस्।", "ok")
        return render_template("pages/auth.html", mode="signin", email=email)
    return render_template("pages/auth.html", mode=mode if mode in {"signin", "signup"} else "signin", email="", full_name="")


@auth_bp.post("/auth/reset-request")
def reset_request():
    email = (request.form.get("email") or "").strip().lower()
    if not EMAIL.match(email):
        flash("पहिले आफ्नो इमेल लेख्नुहोस्", "err")
        return redirect(url_for("auth.auth_page"))
    if not within_limit("reset", email):
        flash("धेरै प्रयास भयो वा सेवा उपलब्ध छैन", "err")
        return redirect(url_for("auth.auth_page"))
    issue_reset(email)
    flash("इमेल दर्ता भएको भए पासवर्ड रिसेट लिंक पठाइयो।", "ok")
    return redirect(url_for("auth.auth_page"))


@auth_bp.route("/reset-password", methods=["GET", "POST"])
def reset_password():
    token = request.args.get("token") or request.form.get("token") or ""
    if request.method == "POST":
        password = request.form.get("password") or ""
        if len(password) < 6 or len(password) > 72:
            flash("पासवर्ड कम्तीमा ६ अक्षरको हुनुपर्छ", "err")
        elif consume_reset(token, password):
            flash("पासवर्ड बदलियो। अब लगइन गर्नुहोस्।", "ok")
            return redirect(url_for("auth.auth_page"))
        else:
            flash("रिसेट लिंक अमान्य वा म्याद सकिएको छ।", "err")
    return render_template("pages/reset.html", token=token)


@auth_bp.post("/auth/logout")
def logout():
    session.pop("uid", None)
    flash("लगआउट भयो।", "ok")
    return redirect(url_for("public.home"))


@auth_bp.route("/auth/google")
def google():
    if not current_app.config.get("GOOGLE_CLIENT_ID"):
        flash("Google लगइन असफल भयो", "err")
        return redirect(url_for("auth.auth_page"))
    flash("Google लगइन यो सर्भरमा कन्फिगर गरिएको छैन।", "err")
    return redirect(url_for("auth.auth_page"))
