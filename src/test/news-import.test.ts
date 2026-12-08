import { describe, expect, it } from "vitest";
import { canonicalLink } from "@/lib/edge/fetch-news.server";

describe("news import duplicate prevention", () => {
  it("treats tracking parameters and trailing slashes as the same story", () => {
    expect(canonicalLink("https://example.com/story-1/?utm_source=fb")).toBe("https://example.com/story-1");
    expect(canonicalLink("http://example.com/story-1#top")).toBe("https://example.com/story-1");
  });
  it("keeps genuinely different stories apart", () => {
    expect(canonicalLink("https://example.com/story-1")).not.toBe(canonicalLink("https://example.com/story-2"));
    expect(canonicalLink("https://example.com/news?id=5")).toBe("https://example.com/news?id=5");
  });
});
