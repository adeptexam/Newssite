import { expect, test } from "vitest";
import { canReactToArticle, canWriteComment } from "../src/lib/readerAccess";
test("article reactions do not require login", () => { expect(canReactToArticle()).toBe(true); });
test("written comments require login", () => {
  expect(canWriteComment(false)).toBe(false);
  expect(canWriteComment(true)).toBe(true);
});