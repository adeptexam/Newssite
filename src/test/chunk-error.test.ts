import { describe, expect, it } from "vitest";
import { isChunkError } from "@/components/ChunkErrorBoundary";

describe("isChunkError", () => {
  it("treats this site's own failed code file as a stale-update error", () => {
    expect(isChunkError(new Error(`Failed to fetch dynamically imported module: ${window.location.origin}/assets/PostPage-abc.js`))).toBe(true);
  });
  it("never reloads the page for a third-party file such as the voice engine", () => {
    expect(isChunkError(new Error("Failed to fetch dynamically imported module: https://cdnjs.cloudflare.com/ajax/libs/onnxruntime-web/1.18.0/ort-wasm-simd-threaded.mjs"))).toBe(false);
  });
});
