"""SQLite query engine that speaks the filters the newsroom UI already sends."""

from __future__ import annotations

import json
import sqlite3
import uuid
from datetime import datetime, timezone
from typing import Any

from pyapp.schema import IDENT, Table

STAFF = {"superadmin", "admin", "editor"}
NEWSROOM = STAFF | {"writer", "reporter"}
ADMIN = {"superadmin", "admin"}
PUBLIC_INSERTS = {"post_comments", "ad_events", "post_reads"}
EDITORIAL = {
    "posts",
    "categories",
    "post_comments",
    "post_corrections",
    "post_revisions",
    "post_author_history",
    "homepage_sections",
    "media_assets",
    "site_pages",
    "web_stories",
    "news_sources",
    "saved_searches",
}
ADMIN_TABLES = EDITORIAL | {
    "ads",
    "ad_events",
    "site_settings",
    "appearance_templates",
    "appearance_rules",
    "profiles",
    "user_roles",
    "user_custom_roles",
    "user_account_status",
    "custom_roles",
    "role_permissions",
    "audit_logs",
    "category_follows",
    "post_reactions",
    "post_feelings",
    "job_tokens",
    "auth_rate_limits",
}
HIDDEN_UNLESS_SUPER = {"views", "manual_views"}


def now() -> str:
    return datetime.now(timezone.utc).replace(microsecond=0).isoformat().replace("+00:00", "Z")


def new_id() -> str:
    return str(uuid.uuid4())


class QueryError(Exception):
    def __init__(self, message: str):
        super().__init__(message)
        self.message = message


def _ident(name: str) -> str:
    if not IDENT.match(name or ""):
        raise QueryError(f"Unknown column {name}")
    return f'"{name}"'


class Engine:
    def __init__(self, conn: sqlite3.Connection, tables: dict[str, Table]):
        self.conn = conn
        self.tables = tables

    def roles(self, user_id: str | None) -> list[str]:
        if not user_id:
            return []
        rows = self.conn.execute("SELECT role FROM user_roles WHERE user_id = ?", (user_id,)).fetchall()
        return [r[0] for r in rows]

    def execute(self, body: dict[str, Any], actor: dict[str, Any]) -> dict[str, Any]:
        table_name = body.get("table")
        table = self.tables.get(table_name or "")
        if not table:
            raise QueryError("Unknown table")
        op = body.get("op") or "select"
        if op == "select":
            return self._select(table, body, actor)
        if op == "insert":
            return self._insert(table, body, actor)
        if op == "update":
            return self._update(table, body, actor)
        if op == "delete":
            return self._delete(table, body, actor)
        if op == "upsert":
            return self._upsert(table, body, actor)
        raise QueryError("Unknown operation")

    def _guard(self, table: Table, op: str, actor: dict[str, Any]) -> None:
        if actor.get("service"):
            return
        roles = set(actor.get("roles") or [])
        if op == "select":
            if table.name in {"audit_logs", "auth_rate_limits", "job_tokens", "role_permissions", "custom_roles"} and not (roles & (ADMIN | {"editor"})):
                raise QueryError("Not allowed")
            if table.name == "profiles" and not actor.get("user_id") and not (roles & NEWSROOM):
                raise QueryError("Not allowed")
            return
        if op == "insert" and table.name in PUBLIC_INSERTS and not actor.get("user_id"):
            return
        if not actor.get("user_id"):
            raise QueryError("Sign in required")
        if roles & ADMIN:
            return
        if table.name in EDITORIAL and roles & NEWSROOM:
            return
        if table.name == "profiles":
            return
        if table.name in {"category_follows", "saved_searches", "post_comments"}:
            return
        raise QueryError("Not allowed")

    def _filters(self, table: Table, body: dict[str, Any], actor: dict[str, Any]) -> tuple[str, list[Any]]:
        clauses: list[str] = []
        params: list[Any] = []
        for item in body.get("filters") or []:
            sql, vals = self._one_filter(table, item)
            clauses.append(sql)
            params.extend(vals)
        groups = body.get("or") or []
        if groups:
            ors = []
            for group in groups:
                parts = []
                for item in group:
                    sql, vals = self._one_filter(table, item)
                    parts.append(sql)
                    params.extend(vals)
                if parts:
                    ors.append("(" + " AND ".join(parts) + ")")
            if ors:
                clauses.append("(" + " OR ".join(ors) + ")")
        roles = set(actor.get("roles") or [])
        if not actor.get("service") and not (roles & NEWSROOM):
            if table.name == "posts":
                clauses.append("\"status\" = 'published'")
            if table.name == "site_pages":
                clauses.append("\"status\" = 'published'")
            if table.name == "post_comments":
                clauses.append("(\"status\" = 'approved' OR \"is_approved\" = 1)")
        return (" WHERE " + " AND ".join(clauses)) if clauses else "", params

    def _one_filter(self, table: Table, item: dict[str, Any]) -> tuple[str, list[Any]]:
        op = item.get("op")
        if op == "not":
            sql, vals = self._one_filter(table, {"op": item.get("inner"), "col": item.get("col"), "val": item.get("val")})
            if sql.endswith("IS NULL"):
                return sql.replace("IS NULL", "IS NOT NULL"), vals
            return f"NOT ({sql})", vals
        col = item.get("col")
        if not table.column(col):
            raise QueryError(f"Unknown column {col}")
        quoted = _ident(col)
        val = self._bind(table, col, item.get("val"))
        if op == "eq":
            return f"{quoted} = ?", [val]
        if op == "neq":
            return f"{quoted} != ?", [val]
        if op == "gt":
            return f"{quoted} > ?", [val]
        if op == "gte":
            return f"{quoted} >= ?", [val]
        if op == "lt":
            return f"{quoted} < ?", [val]
        if op == "lte":
            return f"{quoted} <= ?", [val]
        if op == "is":
            if val is None:
                return f"{quoted} IS NULL", []
            return f"{quoted} = ?", [val]
        if op == "in":
            values = val or []
            if not isinstance(values, list) or not values:
                return "0", []
            marks = ",".join("?" for _ in values)
            return f"{quoted} IN ({marks})", [self._bind(table, col, v) for v in values]
        if op == "ilike":
            return f"lower({quoted}) LIKE lower(?)", [val]
        if op == "like":
            return f"{quoted} LIKE ?", [val]
        raise QueryError(f"Unsupported filter {op}")

    def _bind(self, table: Table, col: str, val: Any) -> Any:
        column = table.column(col)
        if val is None or column is None:
            return val
        if column.kind == "bool":
            return 1 if val in (True, 1, "true", "1") else 0
        if column.kind == "json" and not isinstance(val, str):
            return json.dumps(val, ensure_ascii=False)
        if column.kind == "int" and isinstance(val, bool):
            return int(val)
        return val

    def _order(self, table: Table, body: dict[str, Any]) -> str:
        parts = []
        for item in body.get("order") or []:
            col = item.get("col")
            if not table.column(col):
                raise QueryError(f"Unknown column {col}")
            nulls_first = bool(item.get("nullsFirst"))
            direction = "ASC" if item.get("asc", True) else "DESC"
            null_rank = "DESC" if nulls_first else "ASC"
            parts.append(f"({_ident(col)} IS NULL) {null_rank}, {_ident(col)} {direction}")
        return (" ORDER BY " + ", ".join(parts)) if parts else ""

    def _decode_row(self, table: Table, row: sqlite3.Row, actor: dict[str, Any]) -> dict[str, Any]:
        roles = set(actor.get("roles") or [])
        keys = set(row.keys())
        out: dict[str, Any] = {}
        for col in table.columns:
            if col.name not in keys:
                continue
            if col.name in HIDDEN_UNLESS_SUPER and not actor.get("service") and "superadmin" not in roles:
                continue
            if table.name == "profiles" and col.name == "email":
                owner = actor.get("user_id") and "id" in keys and actor.get("user_id") == row["id"]
                if not actor.get("service") and not owner and not (roles & (NEWSROOM | ADMIN)):
                    continue
            value = row[col.name]
            if col.kind == "bool":
                value = None if value is None else bool(value)
            elif col.kind == "json" and isinstance(value, str):
                try:
                    value = json.loads(value)
                except json.JSONDecodeError:
                    pass
            out[col.name] = value
        if table.name == "posts" and "views" in row.keys():
            manual = row["manual_views"] if "manual_views" in row.keys() else 0
            out["total_views"] = int(row["views"] or 0) + int(manual or 0)
        return out

    def _select_list(self, table: Table, spec: str) -> tuple[list[str], list[tuple[str, str]]]:
        if not spec or spec.strip() == "*":
            return [c.name for c in table.columns], []
        cols: list[str] = []
        embeds: list[tuple[str, str]] = []
        for part in _split_select(spec):
            embed = re_embed(part)
            if embed:
                embeds.append(embed)
                continue
            if part != "*" and not table.column(part):
                raise QueryError(f"Unknown column {part}")
            if part == "*":
                cols.extend(c.name for c in table.columns)
            else:
                cols.append(part)
        # Foreign keys used by embeds must be loaded even if the caller did not ask for them.
        for name, _inner in embeds:
            rel = self._relation(table, name)
            if rel and rel[0] == "many-one":
                for col in rel[1].columns:
                    if col not in cols:
                        cols.append(col)
        return cols, embeds

    def _relation(self, table: Table, embed: str) -> tuple[str, Any] | None:
        for rel in table.relations:
            if rel.referenced == embed:
                return ("many-one", rel)
        other = self.tables.get(embed)
        if not other:
            return None
        for rel in other.relations:
            if rel.referenced == table.name:
                return ("one-many", rel, other)
        return None

    def _select(self, table: Table, body: dict[str, Any], actor: dict[str, Any]) -> dict[str, Any]:
        self._guard(table, "select", actor)
        where, params = self._filters(table, body, actor)
        count = None
        if body.get("count"):
            count = self.conn.execute(f'SELECT count(*) FROM "{table.name}"{where}', params).fetchone()[0]
        if body.get("head"):
            return {"data": None, "error": None, "count": count}
        spec = body.get("select") or "*"
        cols, embeds = self._select_list(table, spec)
        hidden = [c for c in cols if c in HIDDEN_UNLESS_SUPER]
        # Pull hidden columns too so total_views can be computed, then strip them in decode.
        sql_cols = cols
        listed = ", ".join(_ident(c) for c in sql_cols) or "*"
        sql = f'SELECT {listed} FROM "{table.name}"{where}{self._order(table, body)}'
        limit = body.get("limit")
        start = 0
        if body.get("range"):
            start, end = body["range"]
            limit = int(end) - int(start) + 1
            start = int(start)
        if limit is not None:
            sql += " LIMIT ? OFFSET ?"
            params = [*params, int(limit), start]
        rows = self.conn.execute(sql, params).fetchall()
        data = [self._decode_row(table, row, actor) for row in rows]
        for name, inner in embeds:
            self._attach(table, data, name, inner, actor)
        for row in data:
            for col in hidden:
                if "superadmin" not in set(actor.get("roles") or []) and not actor.get("service"):
                    row.pop(col, None)
        single = body.get("single")
        if single:
            if len(data) > 1:
                raise QueryError("Multiple rows")
            if not data:
                if single == "one":
                    raise QueryError("No rows")
                return {"data": None, "error": None, "count": count}
            return {"data": data[0], "error": None, "count": count}
        return {"data": data, "error": None, "count": count}

    def _attach(self, table: Table, rows: list[dict[str, Any]], embed: str, inner: str, actor: dict[str, Any]) -> None:
        rel = self._relation(table, embed)
        if not rel or not rows:
            for row in rows:
                row[embed] = None
            return
        other = self.tables[embed]
        cols, nested = self._select_list(other, inner or "*")
        if rel[0] == "many-one":
            relation = rel[1]
            fk = relation.columns[0]
            ref = relation.ref_columns[0]
            ids = [row.get(fk) for row in rows if row.get(fk)]
            found: dict[Any, dict[str, Any]] = {}
            if ids:
                marks = ",".join("?" for _ in ids)
                listed = ", ".join(_ident(c) for c in dict.fromkeys([*cols, ref]))
                fetched = self.conn.execute(
                    f'SELECT {listed} FROM "{other.name}" WHERE {_ident(ref)} IN ({marks})',
                    ids,
                ).fetchall()
                for item in fetched:
                    decoded = self._decode_row(other, item, actor)
                    found[decoded.get(ref)] = {k: decoded.get(k) for k in cols}
            for row in rows:
                row[embed] = found.get(row.get(fk))
            return
        relation = rel[1]
        fk = relation.columns[0]
        ref = relation.ref_columns[0]
        ids = [row.get(ref) for row in rows if row.get(ref)]
        grouped: dict[Any, list[dict[str, Any]]] = {i: [] for i in ids}
        if ids:
            marks = ",".join("?" for _ in ids)
            listed = ", ".join(_ident(c) for c in dict.fromkeys([*cols, fk]))
            fetched = self.conn.execute(
                f'SELECT {listed} FROM "{other.name}" WHERE {_ident(fk)} IN ({marks})',
                ids,
            ).fetchall()
            for item in fetched:
                decoded = self._decode_row(other, item, actor)
                grouped.setdefault(decoded.get(fk), []).append({k: decoded.get(k) for k in cols})
        for row in rows:
            row[embed] = grouped.get(row.get(ref), [])

    def _prepare(self, table: Table, values: dict[str, Any], *, insert: bool) -> dict[str, Any]:
        out: dict[str, Any] = {}
        for key, val in values.items():
            if not table.column(key):
                continue
            out[key] = self._bind(table, key, val)
        if insert:
            pk = table.primary_key
            if pk == ["id"] and "id" not in out and table.column("id") and table.column("id").kind != "int":
                out["id"] = new_id()
            stamp = now()
            for col in table.columns:
                if col.name in {"created_at", "updated_at"} and col.name not in out:
                    out[col.name] = stamp
                elif col.kind == "bool" and col.name not in out:
                    out[col.name] = 0
                elif col.kind == "json" and col.name not in out:
                    out[col.name] = "[]" if col.name.endswith("s") else "{}"
        if table.name == "posts":
            views = int(out.get("views") or 0)
            manual = int(out.get("manual_views") or 0)
            if "views" in out or "manual_views" in out or insert:
                if "views" not in out and insert:
                    out["views"] = 0
                    views = 0
                if "manual_views" not in out and insert:
                    out["manual_views"] = 0
                    manual = 0
                out["total_views"] = int(out.get("views", views) or 0) + int(out.get("manual_views", manual) or 0)
        if table.name == "post_comments" and insert:
            status = out.get("status") or "pending"
            out["status"] = status
            out["is_approved"] = 1 if status == "approved" else 0
        if table.name == "post_comments" and "status" in out:
            out["is_approved"] = 1 if out["status"] == "approved" else 0
        if "updated_at" in [c.name for c in table.columns] and "updated_at" not in out and not insert:
            out["updated_at"] = now()
        return out

    def _insert(self, table: Table, body: dict[str, Any], actor: dict[str, Any]) -> dict[str, Any]:
        self._guard(table, "insert", actor)
        raw = body.get("values")
        rows = raw if isinstance(raw, list) else [raw or {}]
        saved = []
        for row in rows:
            prepared = self._prepare(table, row, insert=True)
            cols = list(prepared)
            marks = ",".join("?" for _ in cols)
            sql = f'INSERT INTO "{table.name}" ({", ".join(_ident(c) for c in cols)}) VALUES ({marks})'
            self.conn.execute(sql, [prepared[c] for c in cols])
            saved.append(prepared)
        self.conn.commit()
        data = self._reload(table, saved, body, actor)
        return self._shape(data, body)

    def _update(self, table: Table, body: dict[str, Any], actor: dict[str, Any]) -> dict[str, Any]:
        self._guard(table, "update", actor)
        prepared = self._prepare(table, body.get("values") or {}, insert=False)
        if not prepared:
            raise QueryError("Nothing to update")
        where, params = self._filters(table, body, actor)
        if not where:
            raise QueryError("Refusing to update every row")
        assignments = ", ".join(f"{_ident(c)} = ?" for c in prepared)
        self.conn.execute(
            f'UPDATE "{table.name}" SET {assignments}{where}',
            [*prepared.values(), *params],
        )
        self.conn.commit()
        rows = self.conn.execute(f'SELECT * FROM "{table.name}"{where}', params).fetchall()
        data = [self._decode_row(table, row, actor) for row in rows]
        return self._shape(data, body)

    def _delete(self, table: Table, body: dict[str, Any], actor: dict[str, Any]) -> dict[str, Any]:
        self._guard(table, "delete", actor)
        where, params = self._filters(table, body, actor)
        if not where:
            raise QueryError("Refusing to delete every row")
        rows = self.conn.execute(f'SELECT * FROM "{table.name}"{where}', params).fetchall()
        data = [self._decode_row(table, row, actor) for row in rows]
        if table.name == "posts":
            ids = [row["id"] for row in rows]
            self._delete_post_children(ids)
        self.conn.execute(f'DELETE FROM "{table.name}"{where}', params)
        self.conn.commit()
        return self._shape(data, body)

    def _delete_post_children(self, ids: list[str]) -> None:
        if not ids:
            return
        marks = ",".join("?" for _ in ids)
        for child, col in (
            ("post_comments", "post_id"),
            ("post_corrections", "post_id"),
            ("post_revisions", "post_id"),
            ("post_author_history", "post_id"),
            ("post_reads", "post_id"),
            ("post_reactions", "post_id"),
            ("post_feelings", "post_id"),
        ):
            if child in self.tables:
                self.conn.execute(f'DELETE FROM "{child}" WHERE "{col}" IN ({marks})', ids)

    def _upsert(self, table: Table, body: dict[str, Any], actor: dict[str, Any]) -> dict[str, Any]:
        self._guard(table, "insert", actor)
        raw = body.get("values")
        rows = raw if isinstance(raw, list) else [raw or {}]
        conflict = [c.strip() for c in str(body.get("on_conflict") or "").split(",") if c.strip()]
        if not conflict:
            conflict = table.primary_key
        for col in conflict:
            if not table.column(col):
                raise QueryError(f"Unknown column {col}")
        ignore = bool(body.get("ignore_duplicates"))
        saved = []
        for row in rows:
            prepared = self._prepare(table, row, insert=True)
            cols = list(prepared)
            marks = ",".join("?" for _ in cols)
            target = ", ".join(_ident(c) for c in conflict)
            if ignore:
                action = "DO NOTHING"
            else:
                updates = ", ".join(f"{_ident(c)} = excluded.{_ident(c)}" for c in cols if c not in conflict)
                action = f"DO UPDATE SET {updates}" if updates else "DO NOTHING"
            sql = (
                f'INSERT INTO "{table.name}" ({", ".join(_ident(c) for c in cols)}) VALUES ({marks}) '
                f"ON CONFLICT ({target}) {action}"
            )
            self.conn.execute(sql, [prepared[c] for c in cols])
            saved.append(prepared)
        self.conn.commit()
        data = self._reload(table, saved, body, actor)
        return self._shape(data, body)

    def _reload(self, table: Table, saved: list[dict[str, Any]], body: dict[str, Any], actor: dict[str, Any]) -> list[dict[str, Any]]:
        if not saved:
            return []
        pk = table.primary_key
        found = []
        for row in saved:
            if not all(k in row for k in pk):
                found.append(row)
                continue
            where = " AND ".join(f"{_ident(c)} = ?" for c in pk)
            loaded = self.conn.execute(
                f'SELECT * FROM "{table.name}" WHERE {where}',
                [row[c] for c in pk],
            ).fetchone()
            found.append(self._decode_row(table, loaded, actor) if loaded else row)
        return found

    def _shape(self, data: list[dict[str, Any]], body: dict[str, Any]) -> dict[str, Any]:
        single = body.get("single")
        if single:
            if len(data) != 1:
                raise QueryError("No rows" if not data else "Multiple rows")
            return {"data": data[0], "error": None, "count": None}
        return {"data": data, "error": None, "count": None}


def _split_select(spec: str) -> list[str]:
    parts: list[str] = []
    buf = ""
    depth = 0
    for ch in spec:
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
        elif ch == "," and depth == 0:
            if buf.strip():
                parts.append(buf.strip())
            buf = ""
            continue
        buf += ch
    if buf.strip():
        parts.append(buf.strip())
    return parts


def re_embed(part: str) -> tuple[str, str] | None:
    if "(" not in part or not part.endswith(")"):
        return None
    name, rest = part.split("(", 1)
    name = name.strip()
    if not IDENT.match(name):
        return None
    return name, rest[:-1].strip()
