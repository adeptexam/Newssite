import { expect, test } from "vitest";
import { validateProfilePhoto } from "../src/lib/profilePhoto";

test("accepts supported profile photo formats", () => {
  for (const type of ["image/jpeg", "image/png", "image/webp"]) {
    expect(validateProfilePhoto({ type, size: 1024 })).toBeNull();
  }
  expect(validateProfilePhoto({ type: "image/svg+xml", size: 1024 })).not.toBeNull();
});

test("rejects empty photos and photos larger than five megabytes", () => {
  expect(validateProfilePhoto({ type: "image/png", size: 5 * 1024 * 1024 })).toBeNull();
  expect(validateProfilePhoto({ type: "image/png", size: 5 * 1024 * 1024 + 1 })).not.toBeNull();
  expect(validateProfilePhoto({ type: "image/png", size: 0 })).not.toBeNull();
});