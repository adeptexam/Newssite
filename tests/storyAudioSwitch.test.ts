import { expect, test } from "vitest";
import { storyAudioOn } from "../src/lib/storyAudio";

test("story audio stays on until an admin switches it off, and comes back on", () => {
  expect(storyAudioOn(undefined)).toBe(true);
  expect(storyAudioOn("false")).toBe(false);
  expect(storyAudioOn("true")).toBe(true);
});
