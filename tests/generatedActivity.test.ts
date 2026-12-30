import { describe, expect, it } from "vitest";
import { commentTopic, generatedActivity, generatedComment, orderComments } from "../src/lib/generatedActivity";

describe("transparent generated activity limits", () => {
  const published = "2026-11-25T01:00:00Z";
  const start = Date.parse(published);
  it("uses 25–60% of views without changing genuine counts", () => {
    const percentages = new Set<number>();
    for (let i = 0; i < 1000; i++) {
      const result = generatedActivity(`post-${i}`, 12000, published, start);
      percentages.add(result.percentage);
      expect(result.reactions).toBeGreaterThanOrEqual(3000);
      expect(result.reactions).toBeLessThanOrEqual(7200);
    }
    expect(percentages.has(25)).toBe(true);
    expect(percentages.has(60)).toBe(true);
  });
  it("adds 5–15 sample records on each 30-minute interval", () => {
    for (let i = 0; i < 100; i++) {
      const initial = generatedActivity(`p-${i}`, 1000, published, start);
      expect(initial.perInterval).toBeGreaterThanOrEqual(5);
      expect(initial.perInterval).toBeLessThanOrEqual(15);
      expect(generatedActivity(`p-${i}`, 1000, published, start + 1799999).commentCount).toBe(initial.commentCount);
      expect(generatedActivity(`p-${i}`, 1000, published, start + 1800000).commentCount).toBe(initial.commentCount + initial.perInterval);
    }
  });
  it("caps each post between 50 and 300 records", () => {
    for (let i = 0; i < 1000; i++) {
      const result = generatedActivity(`p-${i}`, 1000, published, start + 365 * 86400000);
      expect(result.cap).toBeGreaterThanOrEqual(50);
      expect(result.cap).toBeLessThanOrEqual(300);
      expect(result.commentCount).toBe(result.cap);
    }
  });
  it("creates distinct sample records, not invented user identities", () => {
    const records = Array.from({ length: 300 }, (_, i) => generatedComment("story", i));
    expect(new Set(records.map((record) => record.id)).size).toBe(300);
    expect(new Set(records.map((record) => record.body)).size).toBe(300);
    expect(records.every((record) => !("user_id" in record))).toBe(true);
  });
  it("does not generate activity for future or invalid publication dates", () => {
    expect(generatedActivity("story", 0, published, start - 1).commentCount).toBe(0);
    expect(generatedActivity("story", 0, null, start).commentCount).toBe(0);
  });
  it("matches generated comments to the story's subject, in a supportive tone", () => {
    expect(commentTopic("Inspired by her sister, she ran and won gold ahead of her teacher")).toBe("sports");
    expect(commentTopic("बस दुर्घटनामा तीन जनाको मृत्यु")).toBe("sad");
    expect(commentTopic("Cooperatives must prioritize production")).toBe("economy");
    for (const title of ["She ran and won gold", "बस दुर्घटनामा तीन जनाको मृत्यु", "नेप्से बढ्यो", "Some other story"]) {
      const bodies = Array.from({ length: 300 }, (_, i) => generatedComment("story", i, title).body);
      expect(new Set(bodies).size).toBe(300);
    }
    const sad = Array.from({ length: 300 }, (_, i) => generatedComment("s", i, "Three killed in bus accident").body).join(" ");
    expect(sad).not.toMatch(/बधाई|खुसी|Great news|congrat|khusi|badhai|Wow|❤️|💯|👍/i);
    const sports = Array.from({ length: 300 }, (_, i) => generatedComment("s", i, "She won gold").body).join(" ");
    expect(sports).toMatch(/खेलाडी/);
    expect(sports).not.toMatch(/समवेदना|condolences/);
  });
  it("excludes generated comments and replies under every sort", () => {
    const gen = Array.from({ length: 20 }, (_, i) => ({ id: `p:generated:${i}`, user_id: null, created_at: new Date(1e12 + i * 1000).toISOString(), likes_count: 6, dislikes_count: 0 }));
    const real = [{ id: "a", user_id: "u1", created_at: new Date(1e11).toISOString(), likes_count: 0, dislikes_count: 0 }, { id: "b", user_id: "u2", created_at: new Date(2e11).toISOString(), likes_count: 0, dislikes_count: 0 }];
    for (const sort of ["new", "old", "top"] as const) expect(orderComments([...gen, ...real], sort).slice(0, 2).every((c) => c.user_id)).toBe(true);
    gen.push({ id: "p:generated:0:r", user_id: null, created_at: new Date(3e11).toISOString(), likes_count: 99, dislikes_count: 0 });
    for (const sort of ["new", "old", "top"] as const) expect(orderComments([...gen, ...real], sort)).toHaveLength(2);
    expect(orderComments(gen, "new")).toEqual([]);
    expect(orderComments(real, "old").map((c) => c.id)).toEqual(["a", "b"]);
    const ids = orderComments([...gen, ...real], "new").map((c) => c.id);
    expect(ids.slice(0, 2)).toEqual(["b", "a"]);
    expect(ids).toEqual(["b", "a"]);
  });
});