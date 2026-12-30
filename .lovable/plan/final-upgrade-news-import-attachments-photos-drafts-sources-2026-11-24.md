# Final upgrade: news import, attachments, photos, drafts, sources

## 1. Settings → News Sources (full management)
- Table shows every source: name, website link (opens in new tab), feed link, default category, active switch, last check, last result, stories imported today / total.
- **Create / Edit / Delete** in a side panel: name, website URL, feed URL, category, active, "photo handling" option (see 3).
- **Test feed** button: checks the feed and shows how many stories it found before saving.
- **Fetch now** per source and for all sources, with a result summary (new, combined with existing, saved as draft).
- Admin and Super Admin only (already enforced by the database).

## 2. PDF and document attachments
- While reading the full article, collect links to PDF, Word and Excel files (for example a transfer list).
- Save them on the story and show a "संलग्न कागजात" box under the article with file name and a download/open button.
- Editors can see, add and remove attachments in the post editor.
- Older stories get their attachments during the full-text backfill.

## 3. Photos with another outlet's watermark
- Removing another newspaper's watermark from their photo hides who owns it, and that can cause copyright problems for RONB Update. So the plan does not erase watermarks.
- Instead, per source, choose one option:
  - **Keep the photo with credit** ("तस्बिर: रातोपाटी").
  - **Use a new AI illustration**: a fresh, watermark-free image made from the headline (no copying of their photo).
  - **Use the RONB default image**.
- Default for sources whose photos have watermarks (Ratopati etc.): new AI illustration. Editors can still replace any photo.

## 4. Drafts inside All Posts (remove Old Drafts)
- Remove the "Old Drafts" menu item and page.
- All Posts → **Draft** tab gets what Old Drafts had: source filter, "older than" filter (7 / 30 / 90 days), select all, and bulk delete (admins only), with paging so 3,300+ drafts stay fast.

## 5. Publish and live check
- Publish, then start one import run on the live site.
- Check: each of the four sources brought full multi-paragraph text, a same-event story was combined into one post with both sources listed, attachments appear, and watermarked photos follow the chosen option.
- Report the real results per source, including any source that blocks reading.

## Technical details
- New columns: posts.attachments (jsonb list of {name,url,type}); news_sources.site_url, image_mode ('keep'|'ai'|'default').
- Attachment links found by scanning the scraped article for href ending in .pdf/.doc(x)/.xls(x), absolute URLs only, max 10; rendered through the existing sanitizer.
- AI illustration uses the default image model, stored in the private site-assets bucket with signed links, generated within the same per-run budget and lease.
- Draft bulk tools move into AdminPosts; the /admin/old-drafts route redirects to /admin/posts?status=draft.
