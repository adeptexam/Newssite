import { describe, expect, it } from "vitest";
import { bodyPx, clampFontLevel, DEFAULT_FONT_LEVEL, FONT_SIZES_PX, titleScale } from "../src/lib/fontScale";

describe("article text size", () => {
  it("ranges from 18px to 36px", () => {
    expect(bodyPx(0)).toBe(18);
    expect(bodyPx(FONT_SIZES_PX.length - 1)).toBe(36);
  });
  it("never goes outside 18px–36px", () => {
    expect(bodyPx(99)).toBe(36);
    expect(bodyPx(-5)).toBe(18);
    expect(clampFontLevel(Number.NaN)).toBe(DEFAULT_FONT_LEVEL);
  });
  it("starts at 20px", () => {
    expect(bodyPx(DEFAULT_FONT_LEVEL)).toBe(20);
  });
  it("headline grows only modestly with the body", () => {
    expect(titleScale(DEFAULT_FONT_LEVEL)).toBe(1);
    expect(titleScale(FONT_SIZES_PX.length - 1)).toBe(1.32);
  });
});
