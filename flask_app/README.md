# RONB Update — Flask edition

This directory is a Python Flask port of the React + Vite newsroom. The React app in the repository root is unchanged and remains the reference implementation.

The workspace checkout is the source of truth. The uploaded zip (`newsify-your-spot-main`, dated 2026-11-24) is an older snapshot of the same project: it is missing `PromoSlot` / `usePromoSlots` and its `useAds.ts` is the pre-split module. Public stories were copied from the live Supabase project named in that zip (publishable key only) into `data/snapshot.json.gz` so the Flask site can run without the hosted database.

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
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | Seeded superadmin |
| `NEWS_IMPORT_TOKEN` | `x-job-token` for `POST /api/public/import-news` |
| `SCHEDULED_EXTRAS_TOKEN` | `x-job-token` for `POST /api/public/scheduled-extras` |
| `AUTH_AUTO_CONFIRM` | `1` (default) marks new accounts confirmed so the desk can sign in without an email provider |
| `SEED_ON_START` | `1` loads the snapshot when the database is empty |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Optional. Without them the Google button reports the same failure the React app shows off-platform |

Seeded accounts after the first boot:

- `newsroom@ronbupdate.local` / `Newsroom!2026` — superadmin (override with env)
- `reader@ronbupdate.local` / `Reader!2026` — reader

## Tests

```bash
cd flask_app
pip install -r requirements.txt
pytest
```

Visual comparison against the React dev server is `tests/visual_compare.py` (Playwright + the system Chrome). It is not part of the default pytest run because it needs both servers.

## What moved

Public pages, category and search filters, comments, reactions, follows, saved searches, auth with per-IP and per-email limits, profile editing and self-delete, RSS, sitemaps, robots, ad slots, web stories, video, and the newsroom (posts, drafts, categories, comments, media, ads, earnings, users, roles, homepage sections, pages, settings, import/export, audit) are Flask routes and Jinja templates. Styling uses the same compiled Tailwind stylesheet and the same self-hosted font files as the React production build (Teko, Noto Sans Devanagari, Mukta, Inter, Manrope, Sora).
