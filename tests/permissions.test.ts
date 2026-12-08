import { expect, test } from "vitest";
import { effectivePermissions, hasPerm } from "../src/lib/permissions";

test("reporter can only create own drafts by default", () => {
  expect([...effectivePermissions(["reporter"], [])]).toEqual(["posts.create"]);
});

test("granular extras add only the chosen action", () => {
  const p = effectivePermissions(["reporter"], ["ads.view", "ads.edit"]);
  expect(p.has("ads.edit")).toBe(true);
  expect(p.has("ads.delete")).toBe(false);
  expect(p.has("ads.create")).toBe(false);
  expect(hasPerm(p, "ads.manage")).toBe(true); // can open the ads page
  expect(hasPerm(p, "settings.manage")).toBe(false);
});

test("legacy umbrella grants expand to every action in the feature", () => {
  const p = effectivePermissions(["user"], ["ads.manage"]);
  expect(["ads.view", "ads.create", "ads.edit", "ads.delete"].every((k) => p.has(k))).toBe(true);
});

test("editor cannot change settings or delete categories by default", () => {
  const p = effectivePermissions(["editor"], []);
  expect(p.has("posts.publish")).toBe(true);
  expect(p.has("settings.edit")).toBe(false);
  expect(p.has("categories.delete")).toBe(false);
});

test("plain reader has no newsroom rights", () => {
  expect(effectivePermissions(["user"], []).size).toBe(0);
});

test("editors and reporters get no ads rights by default", () => {
  for (const r of ["editor", "reporter"] as const) {
    const p = effectivePermissions([r], []);
    expect(["ads.view", "ads.create", "ads.edit", "ads.delete"].some((k) => p.has(k))).toBe(false);
  }
});

test("writers get no ads, settings, delete or others' post rights by default", () => {
  const p = effectivePermissions(["writer"], []);
  expect(p.has("posts.create")).toBe(true);
  for (const k of ["posts.delete", "posts.edit", "posts.view", "ads.view", "settings.edit", "comments.edit"]) expect(p.has(k)).toBe(false);
});
