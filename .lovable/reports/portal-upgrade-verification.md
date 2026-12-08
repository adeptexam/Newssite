# Portal upgrade verification — 1 November 2026

## Delivered and tested in authenticated preview
- Pages: right-aligned View/Edit, upload/library/URL featured image, save/read-back, public image and page-specific Open Graph/Twitter tags. Existing About content and original empty image restored after testing.
- Ads: one placement selector, creative table, inline full-page editing, actual image dimensions saved on upload, run dates/status, recorded impressions/clicks/CTR/device breakdown and CSV export. Create, upload, save, reload, edit and permanent deletion tested at 1280 and 390 pixels.
- Media: type/month/search filters, grid/list, attachment details, alt text/credit save and read-back, upload/delete. Disposable image attachments and ad records/files removed.
- Dashboard: review/comment/schedule priorities, upcoming schedule, publishing/trending/category/activity panels; direct access no longer races role hydration. Full post pagination removes the previous 1,000-row undercount. Verified 3,343 total / 20 published / 3,323 drafts against database.
- Navigation: essential New Post and Visit Site commands; duplicate sidebar New Post removed. Mobile drawer navigation tested.
- Analytics feed-import panel absent; compact logo-only header and clean footer visually verified. No page overflow or runtime errors in desktop/mobile screen checks.
- 28 automated tests passed; latest preview build OK.

## Banner reservation and CLS
Intrinsic sizes are stored, including 1905 × 469 for the custom header image. Real banners retain width/height and their image-specific ratio. Public layout resolves creative metadata before laying out the reading area; all active placements share one ad query.

1280 × 1800 and 390 × 1800 Chromium, six-second observation:
| Page | Previous desktop | Updated desktop | Previous mobile | Updated mobile |
|---|---:|---:|---:|---:|
| Homepage | 0.04691 | 0.00385 | 0.02191 | 0.00541 |
| Article | 0.04932 | 0.00004 | 0.02265 | 0.00000 |

Updated runs suppressed the popup using its ordinary daily-seen timestamp. A separate four-second delayed-image run confirmed no popup and stable top-banner heights: desktop 216 px before/after; mobile 66 px before/after. Delayed homepage CLS: 0.00463 desktop / 0.00587 mobile. The 1905 × 469 header creative is currently inactive; its dimensions and persistence were checked in Ads, without enabling it on readers.

These are lab observations, not field Core Web Vitals. Residual homepage shifts are story byline/text reflow, not banner height changes. Third-party responsive AdSense and custom HTML do not provide intrinsic image dimensions and can still follow placement fallback sizing.

## Remaining limits
- Real Facebook/Messenger crawler previews are not verified: page-specific share tags are rendered client-side. Hosting's social screenshot may be used instead by crawlers that do not execute JavaScript.
- Ads statistics are website-recorded impressions and clicks, not AdSense earnings or unique-reader counts. Deleted creatives do not remain in per-creative history.
- Media shows the latest 500 attachments and explicitly labels that limit. No physical-phone tests were performed.
- Direct hosted password sign-in limitation stays blocked: hosted attempt hooks/limits are not configurable. Protected signup and gateway limits are unchanged.
- Scheduled summary/audio enrichment and replacing all remaining sample stories need separate follow-up; they were not changed by this request.
- Current basic security rescan found no critical findings; three public-read warnings remain. A deep code-security scan was not run.
