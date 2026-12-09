"""Newsroom permissions, matching the React permission catalogue."""

ACTIONS = ["view", "create", "edit", "delete", "publish"]

MODULES = [
    {"key": "posts", "label": "Posts", "actions": ["view", "create", "edit", "delete", "publish"]},
    {"key": "categories", "label": "Categories", "actions": ["create", "edit", "delete"]},
    {"key": "comments", "label": "Comments", "actions": ["view", "edit", "delete"]},
    {"key": "ads", "label": "Ads", "actions": ["view", "create", "edit", "delete"]},
    {"key": "analytics", "label": "Analytics", "actions": ["view"]},
    {"key": "settings", "label": "Settings", "actions": ["edit"]},
]

ALL_PERMISSIONS = [f"{m['key']}.{a}" for m in MODULES for a in m["actions"]]

LEGACY_MAP = {
    "posts.write": ["posts.create"],
    "posts.edit_all": ["posts.view", "posts.edit", "posts.publish"],
    "posts.delete": ["posts.delete"],
    "categories.manage": ["categories.create", "categories.edit", "categories.delete"],
    "comments.moderate": ["comments.view", "comments.edit", "comments.delete"],
    "ads.manage": ["ads.view", "ads.create", "ads.edit", "ads.delete"],
    "analytics.view": ["analytics.view"],
    "settings.manage": ["settings.edit"],
}

BUILTIN_ROLES = ["superadmin", "admin", "editor", "writer", "reporter", "user"]

BASE_PERMISSIONS = {
    "superadmin": ALL_PERMISSIONS,
    "admin": ALL_PERMISSIONS,
    "editor": ["posts.create", "posts.view", "posts.edit", "posts.publish", "comments.view", "comments.edit", "comments.delete", "analytics.view"],
    "writer": ["posts.create", "posts.publish"],
    "reporter": ["posts.create"],
    "user": [],
}

ROLE_LABELS = {
    "superadmin": "Super Admin",
    "admin": "Admin",
    "editor": "Editor",
    "writer": "Writer",
    "reporter": "Reporter",
    "user": "Reader",
}


def normalize(keys):
    out = set()
    for key in keys or []:
        for item in LEGACY_MAP.get(key, [key]):
            out.add(item)
    return out


def effective_permissions(role: str, extras=None, custom=None) -> set:
    out = set(normalize(extras))
    if role in BASE_PERMISSIONS:
        out.update(BASE_PERMISSIONS[role])
    elif custom:
        out.update(normalize(custom))
    return out


def has_perm(perms: set, perm: str) -> bool:
    if perm in perms:
        return True
    if perm in LEGACY_MAP:
        module = perm.split(".")[0]
        return any(p.startswith(module + ".") for p in perms)
    return False


def can(user, perm: str) -> bool:
    if not user or not user.is_active:
        return False
    custom = None
    if user.role not in BASE_PERMISSIONS:
        from ..models import CustomRole

        row = CustomRole.query.filter_by(name=user.role).first()
        custom = row.permissions if row else []
    return has_perm(effective_permissions(user.role, user.permission_extras or [], custom), perm)


def can_access_newsroom(user) -> bool:
    if not user or not user.is_active:
        return False
    if user.role == "user":
        return False
    if user.role in BASE_PERMISSIONS:
        return user.role != "user"
    return True


def assignable_roles(actor) -> list[str]:
    if not actor:
        return []
    if actor.role == "superadmin":
        from ..models import CustomRole

        extra = [r.name for r in CustomRole.query.order_by(CustomRole.name).all()]
        return ["superadmin", "admin", "editor", "writer", "reporter", "user", *extra]
    if actor.role == "admin":
        return ["editor", "reporter"]
    return []
