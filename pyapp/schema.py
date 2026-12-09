"""Build the SQLite catalogue from the generated Supabase table types."""

from __future__ import annotations

import re
from dataclasses import dataclass, field
from pathlib import Path

TYPES_PATH = Path(__file__).resolve().parents[1] / "src" / "integrations" / "supabase" / "types.ts"

IDENT = re.compile(r"^[A-Za-z_][A-Za-z0-9_]*$")


@dataclass
class Column:
    name: str
    kind: str  # text, int, real, bool, json


@dataclass
class Relation:
    columns: list[str]
    referenced: str
    ref_columns: list[str]
    one_to_one: bool


@dataclass
class Table:
    name: str
    columns: list[Column]
    primary_key: list[str]
    relations: list[Relation] = field(default_factory=list)

    def column(self, name: str) -> Column | None:
        return next((c for c in self.columns if c.name == name), None)


def _kind(raw: str) -> str:
    text = raw.strip().rstrip(",")
    if "boolean" in text:
        return "bool"
    if text == "number" or text.startswith("number "):
        return "real"
    if "[]" in text or text == "Json" or text.startswith("Json "):
        return "json"
    if "number" in text:
        return "real"
    return "text"


def _ints(name: str, kind: str) -> str:
    if kind == "real" and (
        name == "id"
        or name.endswith("_count")
        or name
        in {
            "views",
            "manual_views",
            "total_views",
            "view_count",
            "sort_order",
            "post_limit",
            "version",
            "priority",
            "image_width",
            "image_height",
            "likes",
            "count",
            "seconds_read",
            "scroll_depth",
        }
    ):
        return "int"
    return kind


def parse_types(text: str) -> dict[str, Table]:
    start = text.find("Tables: {")
    end = text.find("Functions:", start)
    chunk = text[start:end]
    parts = re.split(r"\n      ([A-Za-z_][A-Za-z0-9_]*): \{", chunk)[1:]
    tables: dict[str, Table] = {}
    rel_re = re.compile(
        r'columns: \[([^\]]+)\]\s+isOneToOne: (true|false)\s+referencedRelation: "([A-Za-z0-9_]+)"\s+referencedColumns: \[([^\]]+)\]',
        re.S,
    )
    for name, body in zip(parts[0::2], parts[1::2]):
        row = re.search(r"Row: \{([^}]*)\}", body)
        if not row:
            continue
        columns: list[Column] = []
        for line in row.group(1).splitlines():
            match = re.match(r"\s*([A-Za-z_][A-Za-z0-9_]*):\s*(.+)", line)
            if not match:
                continue
            kind = _ints(match.group(1), _kind(match.group(2)))
            columns.append(Column(match.group(1), kind))
        relations: list[Relation] = []
        block = body.split("Relationships:")[-1] if "Relationships:" in body else ""
        for match in rel_re.finditer(block):
            cols = re.findall(r'"([A-Za-z0-9_]+)"', match.group(1))
            refs = re.findall(r'"([A-Za-z0-9_]+)"', match.group(4))
            relations.append(Relation(cols, match.group(3), refs, match.group(2) == "true"))
        tables[name] = Table(name, columns, _primary_key(name, columns), relations)
    return tables


def _primary_key(name: str, columns: list[Column]) -> list[str]:
    names = [c.name for c in columns]
    special = {
        "site_settings": ["key"],
        "role_permissions": ["role"],
        "user_account_status": ["user_id"],
        "category_follows": ["user_id", "category_id"],
        "user_custom_roles": ["user_id", "role_id"],
        "post_reactions": ["post_id"],
        "post_feelings": ["post_id", "feeling"],
        "job_tokens": ["name"],
    }
    if name in special:
        return special[name]
    if "id" in names:
        return ["id"]
    ids = [n for n in names if n.endswith("_id")]
    return ids or names[:1]


EXTRA_UNIQUE: dict[str, list[list[str]]] = {
    "posts": [["slug"]],
    "categories": [["slug"]],
    "site_pages": [["slug"]],
    "user_roles": [["user_id", "role"]],
}


def create_sql(tables: dict[str, Table]) -> str:
    statements: list[str] = []
    for table in tables.values():
        parts: list[str] = []
        pk = table.primary_key
        for col in table.columns:
            if col.name == "id" and col.kind == "int" and pk == ["id"]:
                parts.append('"id" INTEGER PRIMARY KEY AUTOINCREMENT')
                continue
            sql_type = {"text": "TEXT", "int": "INTEGER", "real": "REAL", "bool": "INTEGER", "json": "TEXT"}[col.kind]
            parts.append(f'"{col.name}" {sql_type}')
        if not (pk == ["id"] and table.column("id") and table.column("id").kind == "int"):
            cols = ", ".join(f'"{c}"' for c in pk)
            parts.append(f"PRIMARY KEY ({cols})")
        statements.append(f'CREATE TABLE IF NOT EXISTS "{table.name}" (\n  ' + ",\n  ".join(parts) + "\n);")
        for uniq in EXTRA_UNIQUE.get(table.name, []):
            if all(table.column(c) for c in uniq) and uniq != pk:
                cols = ", ".join(f'"{c}"' for c in uniq)
                statements.append(
                    f'CREATE UNIQUE INDEX IF NOT EXISTS "{table.name}_{"_".join(uniq)}_uk" ON "{table.name}" ({cols});'
                )
    statements.append('CREATE INDEX IF NOT EXISTS posts_status_published ON posts (status, published_at);')
    statements.append(
        """CREATE TABLE IF NOT EXISTS local_credentials (
  user_id TEXT PRIMARY KEY,
  email TEXT NOT NULL UNIQUE,
  password_hash TEXT NOT NULL,
  banned INTEGER NOT NULL DEFAULT 0
);"""
    )
    statements.append(
        """CREATE TABLE IF NOT EXISTS local_sessions (
  token TEXT PRIMARY KEY,
  user_id TEXT NOT NULL,
  expires_at TEXT NOT NULL
);"""
    )
    return "\n".join(statements)


def load_tables() -> dict[str, Table]:
    return parse_types(TYPES_PATH.read_text())
