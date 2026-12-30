import { describe, expect, it } from "vitest";
import { allowedSoFar, audioAllowance, chunkNarration, monthKey, monthlyLimit, narrationText, STORY_CHAR_CAP } from "@/lib/ttsBudget";

describe("ElevenLabs monthly budget", () => {
  it("defaults to a free-plan-sized allowance", () => {
    expect(monthlyLimit(undefined)).toBe(10_000);
    expect(monthlyLimit("abc")).toBe(10_000);
    expect(monthlyLimit("30000")).toBe(30_000);
  });
  it("spreads the allowance across the month", () => {
    // November has 30 days: a 2,500-character story fits by day 8, not day 7.
    expect(allowedSoFar(10_000, new Date(Date.UTC(2026, 10, 7)))).toBeLessThan(2_500);
    expect(allowedSoFar(10_000, new Date(Date.UTC(2026, 10, 8)))).toBeGreaterThanOrEqual(2_500);
    expect(allowedSoFar(10_000, new Date(Date.UTC(2026, 10, 30)))).toBe(10_000);
  });
  it("lets queued stories use the whole month now, never more than the monthly limit", () => {
    const day5 = new Date(Date.UTC(2026, 11, 5));
    expect(audioAllowance(10_000, day5, false)).toBe(allowedSoFar(10_000, day5));
    expect(audioAllowance(10_000, day5, true)).toBe(10_000);
  });
  it("keys usage by UTC month", () => {
    expect(monthKey(new Date(Date.UTC(2026, 10, 29, 23)))).toBe("2026-11-01");
  });
});

describe("story narration", () => {
  it("sends a capped story as one coherent request, preserving paragraph breaks", () => {
    const text = narrationText("शीर्षक", "पहिलो अनुच्छेद।\n\n" + "अर्को समाचार वाक्य। ".repeat(90));
    const pieces = chunkNarration(text);
    expect(pieces).toHaveLength(1);
    expect(pieces[0]).toContain("\n\n");
    expect(pieces[0]).toBe(text);
  });
  it("never exceeds the per-story cap and ends on a full sentence", () => {
    const body = "यो एउटा लामो समाचार वाक्य हो। ".repeat(200);
    const t = narrationText("शीर्षक", body);
    expect(t.length).toBeLessThanOrEqual(STORY_CHAR_CAP);
    expect(t.endsWith("।")).toBe(true);
  });
  it("splits narration into pieces no longer than the request size", () => {
    const pieces = chunkNarration("पहिलो वाक्य। ".repeat(300), 1_000);
    expect(pieces.length).toBeGreaterThan(1);
    for (const p of pieces) expect(p.length).toBeLessThanOrEqual(1_000);
  });
});

import { audioPath, FALLBACK_VOICE_ID, hasCurrentVoice, voiceIdFrom } from "@/lib/ttsBudget";

describe("narration voice", () => {
  it("uses the saved voice ID, or the fallback when none or a malformed one is saved", () => {
    expect(voiceIdFrom("AbCdEf1234567890xyz")).toBe("AbCdEf1234567890xyz");
    expect(voiceIdFrom(undefined)).toBe(FALLBACK_VOICE_ID);
    expect(voiceIdFrom("bad id/../x")).toBe(FALLBACK_VOICE_ID);
  });
  it("treats MP3s made with an older voice as needing a re-voice", () => {
    const url = `https://x.test/storage/v1/object/sign/article-audio/${audioPath("NepaliVoice123", "p1")}?token=t`;
    expect(hasCurrentVoice(url, "NepaliVoice123")).toBe(true);
    expect(hasCurrentVoice(url, "OtherVoice4567")).toBe(false);
    expect(hasCurrentVoice("https://x.test/article-audio/eleven/p1.mp3", "NepaliVoice123")).toBe(false);
    expect(hasCurrentVoice(null, "NepaliVoice123")).toBe(false);
  });
});
