import { describe, expect, it } from "vitest";
import { totalViews } from "@/lib/news";

describe("totalViews", () => {
  it("shows the combined total the database exposes to non-superadmins", () => {
    expect(totalViews({ total_views: 45111 })).toBe(45111);
  });

  it("treats a missing total as zero", () => {
    expect(totalViews({})).toBe(0);
  });
});
