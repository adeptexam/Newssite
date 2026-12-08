import { describe, expect, it } from "vitest";
import { HIDDEN_SOCIAL, resolveBrand } from "@/hooks/useBrand";
import { isSafeSocialUrl } from "@/lib/socialLinks";

describe("footer social links", () => {
  it("blank Facebook falls back to the default page", () => {
    expect(resolveBrand({}).socials.find((s) => s.name === "Facebook")?.url).toBe("https://facebook.com/ronbnepalupdate");
  });
  it("a saved link replaces the default", () => {
    expect(resolveBrand({ social_facebook: "https://facebook.com/newpage" }).socials.find((s) => s.name === "Facebook")?.url).toBe("https://facebook.com/newpage");
  });
  it("a hidden network is removed from the footer", () => {
    expect(resolveBrand({ social_x: HIDDEN_SOCIAL }).socials.map((s) => s.name)).not.toContain("X");
  });
  it("only https addresses are accepted", () => {
    expect(isSafeSocialUrl("https://www.youtube.com/@ronbnepalupdate")).toBe(true);
    expect(isSafeSocialUrl("javascript:alert(1)")).toBe(false);
    expect(isSafeSocialUrl("http://facebook.com/x")).toBe(false);
    expect(isSafeSocialUrl("https://user:pw@facebook.com/x")).toBe(false);
  });
});
