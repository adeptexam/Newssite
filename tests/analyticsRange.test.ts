import { resolve } from "node:path";
import { expect, test } from "vitest";
import { customRange, inRange, DAY } from "../src/lib/analyticsRange";
import { readFileSync } from "node:fs";

test("custom range includes both complete From and To days", () => {
  const range = customRange("2026-10-10", "2026-10-12");
  if (!range) throw new Error("Expected valid range");
  expect(range.to - range.from + 1).toBe(3 * DAY);
  expect(inRange(new Date(range.from).toISOString(), range)).toBe(true);
  expect(inRange(new Date(range.to).toISOString(), range)).toBe(true);
});

test("custom range excludes records before From and after To", () => {
  const range = customRange("2026-10-10", "2026-10-12");
  if (!range) throw new Error("Expected valid range");
  expect(inRange(new Date(range.from - 1).toISOString(), range)).toBe(false);
  expect(inRange(new Date(range.to + 1).toISOString(), range)).toBe(false);
});

test("invalid or reversed custom dates are rejected", () => {
  expect(customRange("2026-10-12", "2026-10-10")).toBeNull();
  expect(customRange("", "2026-10-10")).toBeNull();
});

test("reader aggregate SQL constrains session dates at both bounds", () => {
  const sql = readFileSync(resolve(process.cwd(), "drizzle/migrations/0026_bounded_reader_analytics.sql"), "utf8");
  expect(sql).toMatch(/r\.created_at\s*>=\s*_from\s+AND\s+r\.created_at\s*<=\s*_to/i);
});