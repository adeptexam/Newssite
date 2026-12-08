import { expect, test } from "vitest";
import { LIMITS } from "../src/lib/edge/auth-gateway-limits";

test("password sign-in is limited to five IP attempts per minute", () => {
  expect(LIMITS.signin.ip).toEqual([5, 60]);
});
test("password sign-in is limited to ten email attempts per fifteen minutes", () => {
  expect(LIMITS.signin.email).toEqual([10, 900]);
});
test("signup is limited to three attempts per hour", () => {
  expect(LIMITS.signup.ip).toEqual([3, 3600]);
  expect(LIMITS.signup.email).toEqual([3, 3600]);
});
test("password reset is limited to three attempts per hour", () => {
  expect(LIMITS.reset.ip).toEqual([3, 3600]);
  expect(LIMITS.reset.email).toEqual([3, 3600]);
});