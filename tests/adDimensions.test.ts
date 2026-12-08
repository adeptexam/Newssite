import { expect, test } from "vitest";
import { adAspect } from "../src/lib/adDimensions";

test("banner reservation uses the uploaded 1905 by 469 image rather than the recommended strip", () => {
  expect(adAspect(1905, 469, "970/90")).toBe("1905/469");
});
test("missing creative dimensions use the placement fallback", () => {
  expect(adAspect(null, null, "970/90")).toBe("970/90");
});