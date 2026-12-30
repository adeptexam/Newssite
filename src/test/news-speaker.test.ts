import { describe, expect, it } from "vitest";
import { normalizeForSpeech, pauseAfter, speechUnits, splitSentences } from "@/lib/newsSpeech";

describe("newsreader pacing", () => {
  it("pauses longest after the headline", () => {
    expect(pauseAfter("शीर्षक", 0)).toBe(650);
  });
  it("pauses after a danda longer than after a comma split", () => {
    expect(pauseAfter("वाक्य सकियो।", 3)).toBeGreaterThan(pauseAfter("अधुरो वाक्य,", 3));
  });
  it("splits Nepali text on danda", () => {
    expect(splitSentences("पहिलो वाक्य। दोस्रो वाक्य।")).toEqual(["पहिलो वाक्य।", "दोस्रो वाक्य।"]);
  });
  it("reads rupees and percent aloud", () => {
    expect(normalizeForSpeech("रु. ५०० र १०%")).toBe("रुपैयाँ ५०० र १० प्रतिशत");
  });
  it("rests longer between paragraphs than between sentences", () => {
    const u = speechUnits("शीर्षक\nपहिलो वाक्य। दोस्रो वाक्य।\nतेस्रो वाक्य।");
    expect(u[2]?.pause ?? 0).toBeGreaterThan(u[1]?.pause ?? 0);
  });
  it("reads the headline slower than body text", () => {
    const u = speechUnits("शीर्षक\nयो एउटा सामान्य लम्बाइको समाचार वाक्य हो जुन बिस्तारै पढिन्छ।");
    expect(u[0]?.pace ?? 1).toBeLessThan(u[1]?.pace ?? 0);
  });
  it("keeps decimal prices intact", () => {
    expect(splitSentences("मूल्य १२.५ प्रतिशत बढ्यो। अर्को खबर।")).toEqual(["मूल्य १२.५ प्रतिशत बढ्यो।", "अर्को खबर।"]);
  });
  it("keeps a sentence's breath chunks at a consistent pace with short connecting pauses", () => {
    const units = speechUnits("शीर्षक\n" + "यो लामो वाक्यमा धेरै शब्दहरू छन् ".repeat(8) + "।", 100).slice(1);
    expect(units.length).toBeGreaterThan(1);
    expect(new Set(units.map(u => u.pace)).size).toBe(1);
    expect(units[0]?.pause ?? 999).toBeLessThan(150);
    for (const unit of units) expect(unit.text.length).toBeLessThanOrEqual(100);
  });
});
