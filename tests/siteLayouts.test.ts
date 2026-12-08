import { describe, expect, it } from "vitest";
import { resolveFooterLayout, resolveHeaderLayout } from "../src/lib/siteLayouts";

describe("site layouts", () => {
  it("falls back to classic for unknown or missing header values", () => {
    expect(resolveHeaderLayout(undefined)).toBe("classic");
    expect(resolveHeaderLayout("bogus")).toBe("classic");
    expect(resolveHeaderLayout("compact")).toBe("compact");
  });
  it("falls back to classic for unknown footer values", () => {
    expect(resolveFooterLayout("")).toBe("classic");
    expect(resolveFooterLayout("centered")).toBe("centered");
  });
});
