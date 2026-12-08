// Font CSS lives in src/styles.css (@import) so production CSS includes it.
// Self-hosted fonts: bundled by Vite with hashed, long-cache filenames — no third-party font requests.
// Teko = headlines + navigation; Noto Sans Devanagari / Mukta = reading text; Inter = Latin UI.
// Preload the main headline weight so titles paint quickly.
import tekoHeadline from "@fontsource/teko/files/teko-devanagari-700-normal.woff2?url";

if (typeof document !== "undefined") {
  const link = document.createElement("link");
  link.rel = "preload";
  link.as = "font";
  link.type = "font/woff2";
  link.crossOrigin = "anonymous";
  link.href = tekoHeadline;
  document.head.appendChild(link);
}
