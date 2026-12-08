# Dynamic Header, Footer & Menu Builder

## Goal
Extend the existing RONB Update settings into a reusable website builder, without replacing the news site, duplicating menus, changing article URLs, or losing saved settings.

The uploaded brief ends at “Phase 7 — First”. This plan covers its complete sections (Phases 1–6) and proposes the missing storage and verification details using the existing project.

## Existing system — audited
- Six header and six footer presets already render through shared public components.
- Settings already combines Header, Footer & Menus, element switches, previews and a floating Save Changes bar.
- Header and footer menus share one saved menu catalogue, with parent/child links, mega-menu flags, drag sorting and arrows.
- Branding, social links, contact details, account controls, search and news alerts already exist; retain them.
- Hosted settings currently use Classic for both layouts and contain the saved menu catalogue. Layout options are absent, so defaults apply. No settings have been changed during this audit.
- Missing: named reusable templates, draft/publish lifecycle, template-specific customization, multiple named menu selections, tablet previews and independent page assignment rules.
- Sticky navigation is currently a browser preference, not a published site-wide setting; preview storage is written during rendering. Both need a single, predictable replacement inside the builder.
- Confirmed source defects to fix first: the phone drawer uses categories instead of the saved header menu; its search form ignores the search switch; the full-size footer logo ignores the footer-logo setting. Existing URL validation also accepts protocol-relative addresses and does not validate edited links before saving.
- Settings writes are protected by administrator roles and an existing custom settings permission. New builder writes will be restricted to Admin/Super Admin, including direct requests; public readers will receive only published configurations.
- Fresh baseline: 12 menu/permission tests passed; the homepage opened at desktop and phone widths without captured runtime errors or horizontal phone overflow. This is not a completed builder or all-design browser test.

## 1. One organized administration area
Expand the existing Header, Footer & Menus section into four views: **Headers**, **Footers**, **Menus**, and **Display Conditions**. Keep branding and global font settings linked to their existing controls, not copied into a second settings system.

Header/footer lists provide counts, search, status filtering, thumbnails, assignment summaries and Create/Edit/Duplicate/Preview/Publish/Unpublish/Delete actions. In-use templates require reassignment or explicit fallback confirmation before removal. Draft changes never affect visitors.

## 2. Reusable templates and presets
- Preserve the six current header/footer renderers and IDs as backward-compatible defaults.
- Offer the brief’s ten header starting presets and eight footer starting presets through reusable layout composition, not separate copied components. Existing presets remain selectable.
- Each named template has a stable ID, name, preset, validated options, desktop/tablet/mobile overrides, draft/published status and timestamps. Published snapshots remain live while edits are drafts.
- Support creating additional named templates without a fixed template-count limit.

## 3. Structured editor with real previews
Use a configuration sidebar, real page preview and Desktop/Tablet/Mobile controls. Retain the sticky right-hand save area, arrows, touch drag sorting, unsaved-change warnings and explicit reset.

**Header controls:** shared/alternate/mobile logos and dimensions, alignment, contained/full width, spacing, navigation/menu selection, dropdowns, search/account/dashboard/alerts switches, announcement bar, safe CTA/social links, published sticky behavior, transparency and hide-on-scroll.

**Footer controls:** logo and description, one-to-five-column layouts and stacking, linked menus, contact/social blocks, sanitized rich text/HTML, optional existing news-alert block, spacing, dividers and dynamic-year copyright/legal links.

**Appearance:** use the existing theme tokens and approved newspaper palette. New color choices become validated template-scoped semantic tokens; advanced gradient/image treatments must remain legible and cannot silently replace the existing brand. Custom classes are allowlisted; no arbitrary scripts or unsanitized styles.

The existing news-alert block must not be presented as an email newsletter subscription unless a real subscription workflow exists.

## 4. One shared menu catalogue
Upgrade the existing saved menu format compatibly to support named menus and stable menu IDs. Preserve every existing primary/footer link and child exactly; templates reference menu IDs instead of copying menu content.

Add rename, enabled/disabled items, open-in-new-tab, separate desktop/mobile selections, internal page/category/story pickers and safe external links. Retain mega menus where the existing renderer supports them and extend nested navigation accessibly. Menu changes update every connected template.

Reject unsafe URLs; external new-tab links receive safe relationship attributes. Touch dragging, keyboard-accessible arrows, expandable child groups and focus handling remain supported.

## 5. Independent display-condition resolution
Create include/exclude rules with a name, supported condition/value, independently optional header/footer selections, priority, active state and timestamps.

Supported existing destinations: whole website, homepage, individual standard/custom pages, all/individual news stories, categories, latest/author archives, search results and not-found pages. Newsroom and raw feed/API endpoints are excluded. Do not add WordPress-only commerce, custom post types or taxonomies that this site does not have.

Resolve each header and footer separately:
1. Exact page/story rule.
2. Specific content-type rule.
3. Category rule.
4. General archive rule.
5. Global rule.
6. Existing saved layout/default fallback.

Exclusions invalidate a matching rule. Within equal specificity, higher priority wins, then stable rule ID breaks ties. Inactive rules and unpublished/missing template targets are skipped. A header-only match never suppresses a footer fallback. Shared rendering guarantees one site header and one site footer.

## Technical approach
- Keep TanStack Start routing, React, Tailwind semantic tokens and existing authentication/roles.
- Extend the existing menu catalogue; do not create parallel menu tables or duplicate menu editors.
- Add template and assignment records only for the lifecycle the current settings store does not provide: private working drafts, published render snapshots, stable references and concurrent-edit protection. Keep existing branding/settings and the shared menu catalogue as their sole sources. Use explicit grants and row policies: Admin/Super Admin manage drafts and assignments; visitors read only published render data. Validate writes server-side and keep ad-price restrictions intact.
- Publish templates/rules atomically to avoid mismatched partial updates. Store schema versions and retain legacy keys as fallback until migration validation succeeds.
- Resolve both slots once inside the existing SiteLayout using explicit route/content context, then pass results to Header/Footer. Do not add public chrome to the root, which also hosts the newsroom/auth screens. Deliberately wrap not-found pages without double-wrapping missing content. Keep previews isolated, authenticated and browser-storage reads/writes outside rendering; never treat preview storage as authorization.
- Use the existing private image workflow and sanitizer. Do not delete shared media when detaching a logo/background.
- Add app-specific metadata to affected content routes without changing URLs or editorial content.

## Verification and safe rollout
- Before any saved test: persist an exact key/value backup outside temporary scratch storage, including absent keys, and verify it can be read back. If the backup is unavailable, stop saved testing rather than reset to guessed defaults.
- Add concrete tests for precedence, exclusions, independent header/footer fallback, draft isolation, permission restrictions, legacy migration and shared menu references.
- Fresh browser matrix: all presets on desktop/tablet/mobile; every element toggle; transparency/sticky/scroll behavior; dropdowns; touch sorting and arrows; unsaved previews; publish/save/reopen; no missing or duplicate links.
- Use isolated Admin/Super Admin/Editor/Reporter accounts to test UI and direct configuration requests; anonymous readers see published designs only.
- Exercise assignment conflicts on disposable pages/stories, then check public routes, existing ads, search/account controls and legal links.
- Restore exact original settings and absent keys, compare against the backup, and remove only identified test pages/accounts/media/rules/activity entries. Never modify real stories or delete unrelated logs.

## Completion report and post-publish checks
Report actual passed/failed checks, fixes, exact restoration result and anything not verified. Publish only after approval and a clean preview. Then check the deployed assignments and mobile menus, the next scheduled news import, real confirmation/reset email links and Google sign-in. Domain connection, approved contacts/legal copy and keeping/deleting historical imported drafts remain owner decisions; this builder does not change them.