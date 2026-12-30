# Project architecture decisions

- Newsroom labels/formatters are English and admin-only; public content defaults stay Nepali.
- Public editorial UI must use shared semantic tokens and reusable news/share primitives so mobile and desktop stay visually consistent; legacy color aliases resolve to theme roles, and navigation bands use stable ink/paper roles to preserve contrast in both themes.
- Framed story text uses consistent responsive insets in the shared news/story primitives; category blocks stay unframed and homepage grids limit column density so padding never squeezes headlines.
- AI editorial assistance stays server-side and returns strict headline, summary, and keyword fields so editor updates remain explicit.
- Header overlays use Radix dialogs for focus; navigation stays page-level sticky, outside the masthead.
- Category grids and article-related grids use the shared story primitive and category label to keep editorial styling consistent; original photos are preserved, demo imagery uses credited Nepal file photos, and missing originals retain an unavailable-photo state.
- Publisher identity defaults live in the shared brand module and admin site settings override them through useBrand; shared logo and metadata components keep public, account, and newsroom pages consistent without changing editorial content or hosted domains.
- Private profiles are readable only by their owner and staff; public author displays use the email-free author_profile function so bylines never require access to private account data.
- Self-service profile photos use a private bucket with user-ID folder ownership policies and long-lived signed display links; saving profile fields must preserve the entire avatar URL so uploads remain readable.
- Homepage leads follow published order; latest row uses the shared Embla carousel; category column density is per-section.
- Article sharing uses the shared ShareBar as an in-layout desktop sticky rail and a mobile inline row; summaries use the saved editorial excerpt and article takeaways, never falsely label extracted text as newly AI-generated.
- Audio: own-key ElevenLabs MP3s; publish trigger + hourly 7-day backfill (pg_net) call /api/public/story-audio under a pro-rated monthly cap (src/lib/ttsBudget.ts); ELEVENLABS_VOICE_ID is in the file path so voice changes re-voice. Admin queue (/admin/audio) goes first, skips pro-rating. Else free useNewsSpeaker; private buckets.
- Ads: one slot catalogue, stored image sizes, no post-load shifts.
- Reader text size uses fixed shared steps; headlines follow the body at a reduced rate so long Nepali titles never dominate the screen.
- Reporter permissions are enforced in the database (row policies plus a guard trigger), not only in the UI: reporters may save only their own drafts or submit them for review; admins may grant only editor/reporter roles, superadmins any role.
- Newsroom permissions are per-feature CRUD keys (`feature.action`) shared by the UI and database; legacy umbrella keys still resolve via perm_aliases, built-in roles keep fixed base rights, the superadmin only adds extras or custom roles, and every right is enforced by per-command row policies through has_permission; staff accounts are created by a server function that re-checks the caller's role.

- The news editor is a two-row WYSIWYG toolbar (EditorToolbar) over a contentEditable with Write/HTML/Split/Preview modes over one sanitized HTML value, so every view stays in sync and public rendering uses the same sanitizer.- Password sign-in, sign-up and reset requests go through the auth-gateway server function, which enforces per-IP and per-email attempt limits in the database; account deletion is self-service through a server function that only acts on the caller's own account.
- TanStack Start routes; lists fetch card fields. Internal services are server functions (src/lib/*.functions.ts); feeds/font-file stay backend functions for fixed URLs; render never reads browser storage.
- Ads and ad images are admin/superadmin-only in UI and database (role policies, not grantable permissions); custom ad HTML still goes through DOMPurify.
- Sitemaps/RSS come live from the public `feeds` function via same-origin proxy routes; article head/JSON-LD render server-side via articleHead (src/lib/seo.ts).
- Static pages read site_pages with fallback copy and reuse the featured-image picker for share images; Media uses one details panel. Homepage sections follow saved order.
- A 5-minute cron calls publish_due_posts. Post edits snapshot the previous version via a database trigger into post_revisions; public corrections, reporter send-back notes, media library and audit_logs (trigger-written on roles, settings, categories, ads, post deletes) are database-backed.
- Rate-limit buckets use transaction-scoped advisory locks so concurrent requests cannot exceed the website gateway budget; hosted Auth service limits remain a separate deployment requirement.
- Library files use an owner-scoped private media prefix so reporters never reach branding files.
- Featured photo uploads use the same owner-scoped private media prefix and full signed URLs; replacing or detaching a photo never deletes an existing asset that another story may use.
- Homepage section styles live once in CategorySection (SECTION_LAYOUT_META), shared with the admin; no DB change per style.
- Editor inserts use in-app dialogs; literal gallery classes.
- Fonts self-hosted (src/lib/fonts.ts).

- Newsroom confirms use confirmDialog; manage-user re-checks roles and reassigns posts/media to a chosen active staff account before permanent delete.
- Stale same-origin chunks reload once; layout never waits on ads.
- Analytics: inclusive From/To; all-time rankings unbounded.
- One standard header and footer (no switchable designs or per-page templates): fewer requests and one look to maintain; links come from the shared menus setting.
- WordPress/Blogger import-export is client-side (src/lib/postPortability.ts); imports sanitize, default to drafts, keep image URLs.
- Header/footer links: one site_settings JSON (src/lib/menus.ts); empty falls back to categories; only `/` or http(s) URLs.
- Pages use site_pages with WordPress statuses; readers see only published or past-due scheduled rows (row policy), standard slugs keep their short routes and new pages live at /page/$slug.
- Scheduled stories get extras via a posts trigger calling /api/public/scheduled-extras (job_tokens token), sharing generateArticleExtras.
- Header/footer switches and copyright: one layout_options JSON.
- Post insert/edit/delete is limited to the author unless admin/superadmin (restrictive row policies; server functions that write posts re-check ownership). Raw views/manual_views columns are not granted to API roles: clients read the generated total_views, only superadmins read raw counts via post_view_counts and change manual views (guard trigger).
- Feed import (cron, job token, DB lease): scrape, budgeted AI rewrite, event merge.
- Manual views grow in the 5-min cron via grow_manual_views() (a tenth of posts per run, up to manual_views_cap); posts_touch keeps updated_at for view-only updates.
- Ad reports (ad_events) are readable only by admins/superadmins, like ads and ad images.
- Writer role (is_writer, policies, guard trigger): own posts, publishes directly, no deletes/flags. Old Drafts: admin-only, paged, batched deletes.

- Story SEO/AEO/GEO: one AI schema (src/lib/articleOptimization.ts); a DB trigger blocks publish until ready; manual overrides survive imports.
- News HTML uses DOM-free src/lib/newsHtml.ts so SSR and editor share one sanitizer.
- BrandMetadata edits only its own head tags: removing React-owned ones breaks hydration.
- AI paused/no credits: imports publish full source text with extractive SEO, so feeds never stall.

- Uploads become WebP in-browser (src/lib/webp.ts); AuthorBio uses author_profile; /press is in the static sitemap.
- Public list/page loaders prefetch queryOptions so content ships in first HTML.

- Admin-URL fetches use src/lib/safe-fetch.ts (SSRF). Role checks: caller-only unless staff.
