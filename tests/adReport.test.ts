import { expect, test } from "vitest";
import { adStatus, runPeriod } from "../src/lib/adReport";

const now = new Date("2026-10-30T12:00:00Z");
const base = { id: "a", name: "x", image_url: null, is_active: true, starts_at: null, ends_at: null, created_at: "2026-10-01T12:00:00Z" };

test("an ad past its end date is expired even if switched on", () => {
  expect(adStatus({ ...base, ends_at: "2026-10-20T00:00:00Z" }, now)).toBe("expired");
});

test("a one-week booking reports 7 days run", () => {
  expect(runPeriod({ ...base, starts_at: "2026-10-10T00:00:00Z", ends_at: "2026-10-17T00:00:00Z" }, now).days).toBe(7);
});

test("future start is scheduled with zero days run", () => {
  const ad = { ...base, starts_at: "2026-11-05T00:00:00Z" };
  expect(adStatus(ad, now)).toBe("scheduled");
  expect(runPeriod(ad, now).days).toBe(0);
});
