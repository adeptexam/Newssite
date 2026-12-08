import { describe, expect, it } from "vitest";
import { parseMenus, isSafeMenuUrl } from "../src/lib/menus";
import { pagePath, isPageLive, slugifyPage } from "../src/lib/pages";

describe("menus", () => {
  it("drops items without a label or address", () => {
    const m = parseMenus(JSON.stringify({ primary: [{ label: "A", url: "/a", children: [{ label: "", url: "/x" }] }, { label: "", url: "/b" }] }));
    expect(m.primary).toHaveLength(1);
    expect(m.primary[0]?.children).toHaveLength(0);
  });
  it("returns empty menus for broken data", () => {
    expect(parseMenus("{oops")).toEqual({ primary: [], footer: [] });
  });
  it("rejects script links", () => {
    expect(isSafeMenuUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeMenuUrl("/page/x")).toBe(true);
  });
});

describe("pages", () => {
  it("keeps standard pages at short addresses and new pages under /page/", () => {
    expect(pagePath("about")).toBe("/about");
    expect(pagePath("team")).toBe("/page/team");
  });
  it("treats a scheduled page as live only after its date", () => {
    const now = Date.parse("2026-11-02T12:00:00Z");
    expect(isPageLive("scheduled", "2026-11-02T11:00:00Z", now)).toBe(true);
    expect(isPageLive("scheduled", "2026-11-02T13:00:00Z", now)).toBe(false);
    expect(isPageLive("draft", null, now)).toBe(false);
  });
  it("makes clean addresses", () => {
    expect(slugifyPage("Our Team 2026!")).toBe("our-team-2026");
  });
});
