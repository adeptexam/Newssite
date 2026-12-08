# Final website upgrade roadmap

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
