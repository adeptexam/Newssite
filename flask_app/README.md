# RONB Update — Flask edition

This directory is a Python Flask port of the React + Vite newsroom. The React app in the repository root is unchanged and remains the reference implementation.

The 2026-12-09 export of the React newsroom is the design and feature source. Public stories were copied from that project's published catalogue into `data/snapshot.json.gz`. No secrets from its `.env` are stored here.

## Run

```bash
cd flask_app
python -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # optional
python wsgi.py
```

The app listens on http://127.0.0.1:5000 . The first start loads the news snapshot into `instance/news.db`.

Environment variables (see `.env.example`):

| Variable | Purpose |
| --- | --- |
| `SECRET_KEY` | Session signing key |
| `DATABASE_URL` | SQLAlchemy URL. Defaults to SQLite in `instance/news.db` |
| `SUPERADMIN_EMAIL` / `SUPERADMIN_PASSWORD` | Superadmin. Defaults to `ADMIN_EMAIL` / `ADMIN_PASSWORD` (`newsroom@ronbupdate.local` / `Newsroom!2026`) |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Admin. Default `admin@ronbupdate.local` / `Admin!2026` |
| `EDITOR_EMAIL` / `EDITOR_PASSWORD` | Editor. Default `editor@ronbupdate.local` / `Editor!2026` |
| `WRITER_EMAIL` / `WRITER_PASSWORD` | Writer. Default `writer@ronbupdate.local` / `Writer!2026` |
| `REPORTER_EMAIL` / `REPORTER_PASSWORD` | Reporter. Default `reporter@ronbupdate.local` / `Reporter!2026` |
| `READER_EMAIL` / `READER_PASSWORD` | Reader. Default `reader@ronbupdate.local` / `Reader!2026` |
| `DESK_EMAIL` / `DESK_PASSWORD` | Custom `desk` role. Default `desk@ronbupdate.local` / `Desk!2026` |
| `NEWS_IMPORT_TOKEN` | `x-job-token` for `POST /api/public/import-news` |
| `SCHEDULED_EXTRAS_TOKEN` | `x-job-token` for `POST /api/public/scheduled-extras` |
| `AUTH_AUTO_CONFIRM` | `1` (default) marks new accounts confirmed so the desk can sign in without an email provider |
| `SEED_ON_START` | `1` loads the snapshot when the database is empty |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional. Without them the Google button reports the same failure the React app shows off-platform |

Seeded accounts (override any of them with the variables above):

| Role | Email | Password |
| --- | --- | --- |
| superadmin | `newsroom@ronbupdate.local` | `Newsroom!2026` |
| admin | `admin@ronbupdate.local` | `Admin!2026` |
| editor | `editor@ronbupdate.local` | `Editor!2026` |
| writer | `writer@ronbupdate.local` | `Writer!2026` |
| reporter | `reporter@ronbupdate.local` | `Reporter!2026` |
| reader | `reader@ronbupdate.local` | `Reader!2026` |
| desk (custom) | `desk@ronbupdate.local` | `Desk!2026` |

`/press` is the press kit. `/admin/old-drafts` redirects into All Posts filtered to drafts. Story audio is queued at `/admin/audio` and synthesized on this machine. Generated article comments are labelled samples and are not stored as reader comments.

## Tests

```bash
cd flask_app
pip install -r requirements.txt
pytest
```

Visual comparison against the React dev server is `tests/visual_compare.py` (Playwright + the system Chrome). It is not part of the default pytest run because it needs both servers.

## What moved

Public pages, category and search filters, comments, reactions, follows, saved searches, auth with per-IP and per-email limits, profile editing and self-delete, RSS, sitemaps, robots, ad slots, web stories, video, and the newsroom (posts, drafts, categories, comments, media, ads, earnings, users, roles, homepage sections, pages, settings, import/export, audit) are Flask routes and Jinja templates. Styling uses the same compiled Tailwind stylesheet and the same self-hosted font files as the React production build (Teko, Noto Sans Devanagari, Mukta, Inter, Manrope, Sora).
