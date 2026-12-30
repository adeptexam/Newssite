# Secure news and transparent engagement upgrade

## Implemented in this upgrade
- Genuine emoji reactions require sign-in, store one choice per reader/story, and can be switched. The database adjusts totals atomically, ignores repeated identical choices, rejects draft/missing stories, and limits changes to 30 per reader/minute. Readers can read only their own individual choices.
- Synthetic activity is clearly labelled in Nepali and kept out of real reaction/comment tables, counters, and newsroom reports. No fictitious reader accounts, names, or timestamps are created.
- Illustrative reaction counts are a stable per-story 25–60% of displayed views. Automated template comments have unique record IDs and text within a story, grow by 5–15 per 30-minute publication-age interval, and stop at a stable cap of 50–300.
- Template comments are not AI outputs and are labelled as automated samples, not as AI-written or genuine reader feedback.
- Synthetic activity is computed when an article is viewed; only five sample comments are rendered per page. No added scheduled job, provider calls, or database writes. This avoids millions of artificial comments and background writes. Existing stories also use the same formula. It is not a stored scheduled-comment pipeline.

## Remaining news-engine implementation
- Replace title-only/36-hour matching with conservative title + full-body event matching within 12 hours, with people/place checks and chronology-aware changing counts.
- Preserve article URLs and views on genuine updates; conflicting figures must be attributed to their source/time, not blindly combined.
- Queue a complete historical full-text, document, and image audit; record per-story success/failure and retry in bounded batches. Existing progressive backfill is not proof that all historical stories have passed.
- Keep licensed unbranded source images unchanged. For branded photos, obtain an unbranded licensed version, retain attribution, or use a clearly labelled illustration. Do not erase another publisher’s attribution or present altered/generated documentary photos as real.
- Add legitimate provider failover using secure credentials and provider-approved quotas. Multiple keys do not guarantee extra project quota or unlimited/free service. No provider secrets have been requested or added in this upgrade.

## Verification and publishing
- Passed fresh temporary-reader browser checks: reaction switch, reload persistence, identical-choice idempotence, one stored choice per reader, draft/invalid/anonymous/direct-write denial, other-reader privacy, and rate limits.
- Labels, five-item pagination, desktop/phone layouts and no horizontal overflow verified; zero browser runtime errors. Reaction-face sizing was corrected after visual inspection.
- Eight unit/navigation checks passed. Disposable posts, their reaction records and test rate-limit entries removed; cleanup query returned zero remaining test posts. Test-account lifecycle is managed by the temporary sign-in tool.
- Publishing is separate from saving code. Do not mark the full historical audit, live scheduled runs, or provider setup complete based on these engagement tests.