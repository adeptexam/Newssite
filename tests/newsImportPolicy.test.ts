import { describe, expect, it } from "vitest";
import { canPublishImportedStory, conditionalFeedHeaders, IMPORT_INTERVAL_MINUTES, IMPORT_RUN_STORY_BUDGET } from "../src/lib/newsImportPolicy";

describe("new imported story photo gate", () => {
  it("checks every five minutes", () => {
    expect(IMPORT_INTERVAL_MINUTES).toBe(5);
  });
  it("publishes full source stories without requiring AI photographs", () => {
    expect(canPublishImportedStory(true, "ai", null)).toBe(true);
    expect(canPublishImportedStory(true, "ai", "https://source.test/original.jpg")).toBe(true);
    expect(canPublishImportedStory(true, "ai", "https://storage.test/news-illustrations/ready.jpg")).toBe(true);
  });
  it("bounds each background run to two rewrites", () => { expect(IMPORT_RUN_STORY_BUDGET).toBe(2); });
  it("never publishes teaser text even with a generated photo", () => {
    expect(canPublishImportedStory(false, "ai", "https://storage.test/news-illustrations/ready.jpg")).toBe(false);
  });
  it("uses source cache validators for lightweight unchanged checks", () => {
    expect(conditionalFeedHeaders({ etag: '"123"', modified: "Thu, 26 Nov 2026 00:00:00 GMT" })).toMatchObject({
      "If-None-Match": '"123"', "If-Modified-Since": "Thu, 26 Nov 2026 00:00:00 GMT",
    });
  });
});