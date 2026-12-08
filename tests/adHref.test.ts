import { describe, expect, it } from "vitest";
import { adHref } from "@/components/ads/AdSlot";

describe("adHref", () => {
  it("gives no link when the ad has no address", () => {
    expect(adHref(null)).toBeNull();
    expect(adHref("   ")).toBeNull();
  });
  it("keeps a real web address", () => {
    expect(adHref("https://bank.com.np/offer")).toBe("https://bank.com.np/offer");
  });
  it("adds https to a bare domain", () => {
    expect(adHref("bank.com.np")).toBe("https://bank.com.np/");
  });
  it("refuses script links", () => {
    expect(adHref("javascript:alert(1)")).toBeNull();
  });
});
