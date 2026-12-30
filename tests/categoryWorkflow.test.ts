import { describe, expect, it } from "vitest";
import { categoryDirectory, categorySlug } from "../src/lib/categoryWorkflow";
import type { CategoryNode } from "../src/lib/news";

describe("category workflow", () => {
  it("includes all 38 main and subcategories, not only seven navigation groups", () => {
    const roots: CategoryNode[] = Array.from({ length: 11 }, (_, i) => ({
      id: `root-${i}`, name: `Root ${i}`, name_np: `श्रेणी ${i}`, slug: `root-${i}`, color: "", sort_order: i,
      children: Array.from({ length: i < 9 ? 3 : 0 }, (_, j) => ({
        id: `child-${i}-${j}`, name: `Child ${j}`, name_np: `उपश्रेणी ${j}`, slug: `child-${i}-${j}`, color: "", sort_order: j,
      })),
    }));
    const directory = categoryDirectory(roots);
    expect(directory.flatMap((c) => [c.url, ...c.children.map((s) => s.url)])).toHaveLength(38);
    expect(directory[10]?.url).toBe("/category/root-10");
  });
  it("supports category creation with only a Nepali name without losing vowel marks", () => {
    expect(categorySlug(" शिक्षा तथा प्रविधि ")).toBe("शिक्षा-तथा-प्रविधि");
  });
});