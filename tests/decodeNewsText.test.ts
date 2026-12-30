import { describe, expect, it } from "vitest";
import { decodeNewsText } from "../src/lib/decodeNewsText";

describe("news entity decoding", () => {
  it("decodes Nepali headline quotation marks", () => {
    expect(decodeNewsText("&#8216;झिँगे दाउ 2&#8217; को &#8216;आमा पो स्वर्ग हुन्छ घर&#8217; गीत रिलिज"))
      .toBe("‘झिँगे दाउ 2’ को ‘आमा पो स्वर्ग हुन्छ घर’ गीत रिलिज");
  });
  it("decodes hexadecimal and nested feed entities", () => {
    expect(decodeNewsText("&amp;#x2018;नेपाल&#x2019; &amp; खबर"))
      .toBe("‘नेपाल’ & खबर");
  });
  it("preserves normal Nepali text and literal ampersands", () => {
    expect(decodeNewsText("नेपाल & विश्व २०२६" )).toBe("नेपाल & विश्व २०२६");
  });
});