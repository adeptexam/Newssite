/** Full text is mandatory; source photos are allowed and absent photos do not block publication. */
export function canPublishImportedStory(fullText: boolean, mode: string, image: string | null) {
  void mode; void image;
  return fullText;
}

export const IMPORT_INTERVAL_MINUTES = 5;
export const IMPORT_SOURCE_BUDGET = 2;
export const IMPORT_RUN_STORY_BUDGET = 2;
export const IMPORT_TIME_BUDGET_MS = 100_000;
export function conditionalFeedHeaders(cache: { etag?: string; modified?: string }) {
  const headers: Record<string, string> = { "User-Agent": "Mozilla/5.0 (compatible; RONBNewsBot/1.0)" };
  if (cache.etag) headers["If-None-Match"] = cache.etag;
  if (cache.modified) headers["If-Modified-Since"] = cache.modified;
  return headers;
}