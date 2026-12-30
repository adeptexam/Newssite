// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { copyFileSync, createReadStream, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { resolve } from "node:path";

// Build-tool-only staging from the pinned package; no binary enters the Worker module graph.
const require = createRequire(import.meta.url);

export default defineConfig({
  vite: {
    plugins: [{
      name: "stage-public-speech-runtime",
      configResolved(config) {
        if (config.command !== "build") return;
        const dir = resolve(config.root, "public/wasm");
        mkdirSync(dir, { recursive: true });
        copyFileSync(require.resolve("onnxruntime-web/ort-wasm-simd-threaded.wasm"), resolve(dir, "ort-wasm-simd-threaded-1.31.1.wasm"));
      },
      configureServer(server) {
        server.middlewares.use((req, res, next) => {
          if (req.url?.split("?")[0] !== "/wasm/ort-wasm-simd-threaded-1.31.1.wasm") { next(); return; }
          res.setHeader("Content-Type", "application/wasm");
          createReadStream(require.resolve("onnxruntime-web/ort-wasm-simd-threaded.wasm")).pipe(res);
        });
      },
    }],
  },
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
});
