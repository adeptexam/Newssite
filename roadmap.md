# Final website upgrade roadmap

## Dec 9 story comments
- [x] Match disclosed sample comments to each story topic, keep reader-written comments first under every sort, and mix sample order; covered by regression tests.

## Dec 5 source logos and natural narration
- [x] Reject identifiable source default/logo/watermark URLs on future imports; removed six Setopati default graphics, preserved genuine photos and source credits. Pixel-embedded watermarks on normally named photos still need editorial review/licensed replacements; no watermark stripping.
- [x] Smooth free-reader breath groups and preserve paragraphs/context in future ElevenLabs narration; 27 tests passed, desktop neural playback/pause without refresh and desktop/mobile logo removal verified.
- [ ] Listen to real Nepali ElevenLabs output (blocked until the owner supplies a working key; real-device listening needs the owner).

## Nov 30 Nepali ElevenLabs voice
- [ ] Working ElevenLabs key saved (CLI onboarding run; waits on the owner saving the "sk_..." key — the saved value is the key's ID).
- [ ] Pick a professional Nepali voice and save it as the narration voice (waits on a working key).
- [x] Voice is switchable; MP3s made with an older voice are re-made. Hourly job queues last-7-day stories newest first, within the monthly allowance (tests pass).
- [ ] Publish so new stories and the hourly job use the new code (waits on owner publishing).

## Nov 29 ElevenLabs story audio
- [x] Shorter reading pieces on desktop too (120 characters; iPhone 100).
- [x] Own ElevenLabs key connected; newly published stories get a stored MP3 within a pro-rated monthly allowance (default 10,000 characters for the Free/Starter plan), newest first. Tested: real recording made, loads (175 s) and plays on an iPhone-sized page; Nepali text accepted.
- [ ] Custom domain (waits on the owner choosing and approving a domain; ronbupdate.com is registered elsewhere).
- [ ] Owner checks a story's audio on a real iPhone after publish (can't be done from here).

## Nov 27 final launch-readiness verification
- [x] Verify live desktop/mobile loading, article metadata, source update and sitemap readback (1280px/390px, no page errors; feeds return 200).
- [x] Temporary-admin publish, AI SEO and audio, homepage, news sitemap, editor reload and deletion passed. Article-based review fallback is covered by tests; AI recovered during the actual browser check.
- [x] All 102 tests passed; backend security scan has no actionable findings. External and historical blockers recorded in LAUNCH_READINESS.md.
- [ ] Publish final presentation updates (waits on explicit launch/publish approval); currently deployed public homepage/articles were checked.

## Nov 26 fast imports and photo gate
- [x] Require a generated replacement before publishing new AI-photo-source imports; no logo fallback. Failed image generation retains full text as a waiting-photo draft without repeating the rewrite.
- [x] Five-minute schedule prepared; conditional feed validators, oldest-source-first processing, two items/source, 100-second work bounds, atomic lease and durable AI cooldown/pause. Four images/six rewrites per 30-minute window preserve prior AI spending limits.
- [x] Real authenticated callback returned 200; unsigned callback denied 403. Actual full 3,948-character article held as a waiting-photo draft when AI returned PaymentRequired. Test-account browser verified Settings pause and new-source AI defaults; six tests passed. Cloud health: low connection pressure, no exhaustion alert.
- [ ] Resume scheduled imports and verify successful new generated-photo publication (blocked: AI credits exhausted; schedule is five-minute but inactive, persistent payment pause retained). Three current feeds expose no push hub; five-minute checks do not guarantee immediate publication while budgets/backlog/AI delays remain.

## Nov 26 categories workflow
- [x] Show all 38 stored main/subcategories in the all-category menu without altering curated navigation.
- [x] Create and select main categories or subcategories directly from the post editor; support Nepali-only names in category management.
- [x] Test-account browser checks: created a main category and its child, auto-selected both, reloaded and read them back in editor/menu; desktop and phone verified. Test rows and temporary admin role removed. Eleven workflow/menu tests passed.

## Secure, transparent engagement upgrade (Nov 25)
- [x] Secure one reaction per signed-in reader; switching changes counts atomically and does not expose other readers.
- [x] Add clearly labelled simulated reactions (25–60% of views), separately from genuine reactions.
- [x] Add clearly labelled automated sample comments: 5–15 per 30-minute interval, capped at 50–300; distinct records, no fake users or fabricated timestamps. Computed on view, no added background writes or fake accounts.
- [x] Verify reaction switching and access controls with disposable data; clean up. Fresh temporary-reader browser checks passed on desktop/phone; anonymous and forged writes denied, other readers hidden, same choice idempotent, rate limit enforced.
- [ ] Upgrade 12-hour semantic deduplication and evolving-story updates (remaining implementation).
- [ ] Historical full-text/document audit and licensed-image alternatives (remaining implementation; do not erase source attribution).
- [ ] Provider failover (blocked: provider choice/credentials; no quota-evasion key rotation or unlimited-free guarantees).

## Footer details in Pages
- [x] Footer social links (show/hide, custom https links) and copyright text editable in Newsroom → Pages → Footer details; one source shared with every footer design.
- [x] Publish and check search popup, filters and footer on the live site (phone).

## Search and navigation readability
- [x] Hide imported-outlet badges in search results without changing stories or stored sources.
- [x] Restore owner-selected Teko navigation at 22px and verify desktop/mobile rendering.

## Uploaded header/footer builder brief — audit and approval
- [x] Audit the existing header, footer, menus, settings storage and permissions against the uploaded brief.
- [x] Prepare a phased implementation plan that extends the current system without duplicating menus or changing saved settings.
- [x] Add template/rule storage, private draft/public snapshot boundaries, deterministic resolution and the structured admin editor.
- [x] Add named shared menus and source fixes for phone drawer, search toggle, footer logo and child touch drag.
- [x] Builder: logo image uploads, live preview, published toggle on each design.
- [x] Builder verified on desktop and phone (upload, live preview, publish switch, delete).
- [x] Test designs and uploaded test logos removed.

## Done (this round)
- [x] Header strips renamed: "Trending Now" / "Latest News" (header only)
- [x] Dashboard "Needs Attention" removed
- [x] Article: comments directly below the share box, then author card, prev/next, related
- [x] Author card uses the same profile photo as the byline

## Phase 1 — Login page
- [x] Two-column minimal design from reference (headline + 3 feature chips left, card right, wave footer), Nepali/English toggle, Login/New Account tabs, Google
- [ ] Open the reset/confirmation email links from a real inbox (reset email sending verified; needs the owner's inbox)

## Phase 2 — Pages like WordPress
- [x] Dynamic pages table (title, slug, content, status, author, featured image, SEO, timestamps); keep 5 standard pages
- [x] Tabs All / Pending Review / Published / Scheduled / Draft / Trash, bulk actions, search
- [x] Create / edit / delete; public route /page/$slug (+ existing fixed URLs)

## Phase 3 — Menus (header + footer)
- [x] Current menu editor: Primary and Footer locations; page/category/custom links, one child level, drag ordering, arrows and mega-menu flags.
- [x] Extend shared menus to named selections and fix the mobile drawer, which currently renders categories instead of saved header links (included in builder plan).

## Phase 4 — Header & footer designs (6–9 each)
- [x] Six current headers: Classic, Split, Compact, Modern Portal, Breaking/Live and Hero Masthead.
- [x] Six current footers: Four Columns, Centered, Compact, Portal + Alerts, Big Brand and Rich Directory; alerts link is not an email newsletter.
- [x] Previews in Settings → Header & Footer; mobile-first

## Phase 5 — Comments manager
- [x] Table: SN, Author, Comment, Post (linked title), Date, Status, actions (Approve / Reject / Reply / Edit / Spam / Trash)
- [x] Filters: status, post, date range, author, search; bulk actions; pagination

## Phase 6 — Web Stories advanced
- [x] Step editor with live phone preview, drag-reorder slides, per-slide text/position/CTA link, video slides, schedule, duplicate, status tabs, bulk delete

## Phase 7 — Verification
- [x] Scheduled story → summary + audio generated after auto-publish (disposable post)
- [x] Desktop/mobile check of all new screens; remove all test data

## Final launch plan (Nov 2026)
- [x] Automatic news import rebuilt: every 30 min, duplicate-proof, existing stories untouched (verified locally with a disposable feed)
- [x] Ads, ad reports and ad images: Admin/Super Admin only (API, storage and browser matrix passed; ad reports bypass for Editors/Reporters fixed)
- [x] Sitemap, Google News sitemap and RSS served from the site's own address
- [x] Password-reset request works on the live site; Google button reaches Google sign-in
- [x] Publish, then confirm the next 30-minute import run succeeds (blocked: needs owner to publish)
- [ ] Open a real password-reset email and set a new password (blocked: owner's inbox)
- [x] Reader sign-ups open with email confirmation (email and Google)
- [x] Ad pricing (CPM/CPC/currency) hidden from public settings; Admin/Super Admin only
- [ ] After publishing: sign up with a real inbox, open the confirmation link, then sign in (blocked: owner's inbox)
- [ ] Finish one Google sign-in with a real Google account (blocked: owner's Google account)
- [ ] Connect custom domain, then update the site address in sitemap/robots/feeds (blocked: domain)
- [ ] Confirm real contact details, social links, legal page text (blocked: owner content)
- [x] Old imported drafts: owner chose to keep them.
- [x] Final security scan, then publish
- [x] Public phone updated to +977-9858091920 (owner confirmed; socials unchanged).
- [ ] Connect ronbupdate.com (blocked: owner declined the connect card; needs DNS access), then switch sitemap/robots/feeds/canonical address to it

## Newsroom roles and cleanup (Nov 22)
- [x] Writer role: write, edit and publish own stories directly (database-enforced, tested in browser and direct requests)
- [x] Old Drafts page to review and bulk-delete the old imported/sample drafts (owner decides what to delete)
- [x] Live site on phone: phone number, copyright and footer links match settings

## Open (Nov 25 request)
- [ ] Multi-Gemini key manager in Settings → News Sources (needs owner's Gemini keys)
- [ ] Historical audit of all posts: full text, documents, watermark-free images (batched)

## Professional comments (Nov 25)
- [x] Comment count, sort tabs, Nepali BS date/time, avatars, Reply, like/dislike (one changeable vote per reader).
- [x] Commenter slide-over with their public comment history across stories.
- [x] Full-width वेबस्टोरिज and "छुटाउनुभयो कि ?" (8 most-read) under each story.
- [ ] Auto-generated comments shown as if from real readers — declined (deceptive); generated activity stays labelled.

## Nov 26 upgrade
- [x] Old teaser drafts: full text fetched from source and published with views (4,277 published; 22 kept as drafts — source has no full text; 41 demo drafts untouched). New drafts are upgraded after each 30-min import.
- [x] Unique auto comments (wider name and phrase pools, 4 language styles)
- [x] One-click "Generate AI Photo" in post editor; story page no longer shows the logo when a story has no photo
- [x] Voice reader: waits for voices, picks Nepali or English voice per sentence, reads only title + body
- [ ] Auto-generated photos for all missing published stories (owner approved; 179 added total, 486 currently missing). Nov 26 continuation saved 38 with readback; a new article photo and AI label verified in browser. Paused after confirmed violence-related safety refusal on the Dhanusha child-death story; no rephrasing or resubmission. Needs a fresh owner action to start a separate run excluding the refused story.
- [ ] Storing auto comments in the database (declined for now: counts are already identical on every refresh)

## Nov 26 headline repair
- [x] Article emoji reactions without login; comments/replies still require login. Guests use a private browser cookie and service-only, rate-limited changeable votes. Browser verified guest selection/change/reload and signed-in test-reader reaction/comment. Anonymous comments and direct guest-writer calls denied; test records removed. Existing share likes remain guest-accessible; comment votes remain signed-in. Two access-rule tests passed.
- [x] Decode existing encoded headlines without changing slugs: checked 4,301 real posts, repaired 50, zero encoded titles remain; example data untouched. Article heading and document title verified in the browser.
- [x] Future title paths checked: feed XML, WordPress/Blogger CDATA, AI rewrite output and editor saves now decode entities. Scraped plain text uses the same decoder. Ten decoder/import-export tests passed.
- [x] Read-only consumers checked in code: homepage/category cards, search, author lists, article/share/voice/metadata, dashboard/posts/comments and RSS/News sitemap all read the saved title. Scheduled publishing and old-draft upgrading preserve titles; existing URLs and permissions were not changed.

## Automatic search optimization engines (Nov 26)
- [x] Shared SEO/AEO/GEO generation, editable overrides, publication readiness and technical SSR metadata.
- [x] Integrate feed, manual, bulk and scheduled publication; preserve facts, URLs and AI budget/pause.
- [x] Verified with a test editor: auto-optimized publish, manual override kept after reload, first-HTML metadata/schema, one canonical, mobile; test data removed.
- [x] Old published stories: owner chose new stories only; existing ones stay unchanged.
- [ ] Actual keyword-traffic optimization waits for connected Search Console/Bing query data; generated/manual views are not search traffic.

## Search Optimization review upgrade (Nov 26)
- [x] Place the hub after Content; show shared metadata/JSON-LD from current form values and stored dates.
- [x] Generate topic keyword slugs for new editor/feed publications, allow manual edits, and preserve old published links on deliberate changes.
- [x] Add validated schema/social overrides, live previews, sitemap eligibility and manual-preservation controls.
- [x] Test editor generated real AI metadata/topic slug; saved manual schema/OG/Twitter fields, reloaded/published, checked first-response HTML and old-link redirect; desktop and 390px phone passed without errors. Old published stories untouched; test story/account role removed after checks.

## Trusted publishing and five-minute updates (Nov 27)
- [x] Remove website-owned Admin/Super Admin engagement and optimization throttles; keep public limits and authentication. Live temporary-account tests: repeated admin comments, 35 reaction changes, 65 comment votes, optimization bypass; public duplicate/sensitive/clean comments and reaction limits passed. UI comment persisted after refresh; fixtures removed.
- [x] Restore source-photo, full-text/SEO-ready imports with two rewrites/run, leases and terminal provider pauses; publisher authorship only for imported stories. Source photo modes set to keep; scheduled runs no longer backfill old posts or require AI photos.
- [x] Resume existing five-minute schedule (288 checks/day). Local real-source run retained a full-text draft as RONB Update and paused on confirmed payment_required; no repeat inference or provider substitution.
- [x] Publish requested (Nov 27) with Search Console ownership tag.
- [x] Search Console: site verified and added; sitemap.xml and news-sitemap.xml submitted (Nov 27).
- [x] Owner-resumed real run (Nov 27): Setopati stories published with full text + SEO ready, first in news sitemap and on live / and /latest; server HTML had title, description, OG, canonical, NewsArticle JSON-LD.
- [x] Google Search Console connected in the new workspace.

- [x] Reconnect Google Search Console in the new workspace (linked and verified; both sitemaps report zero errors/warnings).
- [x] Fresh source stories appear on live homepage and news sitemap; manual source check completed. A major breaking event cannot be manufactured.
- [x] Temporary admin published test story; homepage, live news sitemap, first-response metadata and reload passed; story deleted.
- [ ] AI SEO/audio recovered; old payment pause cleared. Successful AI feed rewrite/draft promotion still requires a newly eligible source item (manual run found unchanged feeds); source-only publication stays active.

## Standard header/footer and loading cleanup (Dec 22)
- [x] Keep one standard public header and footer; replace template choices with Header & Footer Links. Preserve saved menus and account/search/category controls.
- [x] Remove unused template UI, public template fetches, preview polling and geometry styles; keep analytics and ads optional.
- [x] Add first-response canonical links for homepage and standard public pages; preload reading font.
- [x] Desktop/390px phone: menu, search, footer and back-to-top passed with no page errors; no public appearance requests or third-party scripts. Newsroom link adding/cancel passed as the existing sole admin; no saved settings changed. First-response canonical/title/description passed for homepage and 7 standard pages; sitemap/news sitemap/RSS XML valid. Build OK and all 121 tests passed.

## WordPress-style administration (Dec 28)
- [x] Remove the long repeated generated-comment badge; keep the short automatic-sample name.
- [x] Consolidate header/footer menus, logo and footer details with multi-select menu items and collapsed editing.
- [x] Add global audio on/off control, preserve stored recordings and pause future recording when off.
- [x] Put author editing inside Settings, using the same profile records.
- [x] Running newsroom: menu edit/cancel and footer fields, Author Profile in Settings, audio switch off and public player hidden passed. Original audio setting restored; 125 tests passed. Profile save/upload and real iPhone playback not exercised.

## Reply box, section-page SEO and traffic review (Dec 29)
- [x] Reply box keeps the cursor while typing (monitoring finding resolved; checked signed in, nothing saved).
- [x] Section, latest, author and information pages: content in the first HTML, own titles/addresses, breadcrumbs, 404 for unknown sections/authors; removed language tags that pointed every page at the homepage.
- [ ] Publish these changes (waits on the owner).
- [ ] Request indexing of the homepage in Search Console (only the owner can; Google reports it as unknown).
- [ ] Decide whether ronbupdate.com (currently a Blogger site) should move to this site (waits on the owner).
- [ ] Decide what to do with the 22 empty subcategories (waits on the owner).

## Reader-only comments (Dec 29)
- [x] Remove generated comments/replies and automatic-comment admin panel; preserve reader commenting and moderation.
- [x] Remove synthetic totals from homepage and article share counters.
- [x] All 126 tests passed. Desktop/phone: no samples, empty invitation and zero count; reader fixture retained under all sorts, actual homepage/article counts match. No comments saved during checks.

## Sticky navigation and reading improvements (Dec 29)
- [x] Compact sticky mobile header and swipeable saved/category links; preserve desktop menu and dialogs.
- [x] Article-body reading progress, visible breadcrumbs, and adaptive desktop sticky sidebar; reuse related stories.
- [x] Floating back-to-top and 44px mobile sharing/reading controls.
- [x] Desktop, tablet and phone browser checks plus regression tests.

- [ ] Publish these presentation updates (waits on the owner).

## Mobile header and story sharing polish (Dec 29)
- [x] Slim phone category strip that hides on scroll down and returns on scroll up
- [x] Framed byline / time / views block and one-row share buttons on stories
- [x] Bottom share bar on phones and tablets
- [ ] Publish these presentation updates (waits on the owner)
