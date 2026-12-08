import { describe, expect, test } from "vitest";
import { displayAuthor, HOUSE_AUTHOR } from "../src/lib/news";

describe("displayAuthor", () => {
  test("desk byline is kept even without a linked account", () => {
    expect(displayAuthor({ author_id: null, author_name: "पर्यटन डेस्क" })).toBe("पर्यटन डेस्क");
  });
  test("falls back to house name when no byline", () => {
    expect(displayAuthor({ author_id: null, author_name: "  " })).toBe(HOUSE_AUTHOR);
  });
});
