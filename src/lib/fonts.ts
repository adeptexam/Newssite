// Font CSS lives in src/styles.css (@import) so production CSS includes it.
// Self-hosted fonts: bundled by Vite with hashed, long-cache filenames — no third-party font requests.
// Teko = headlines + navigation; Noto Sans Devanagari / Mukta = reading text; Inter = Latin UI.
// The stylesheets already declare the faces. A second preload of one subset was not the file
// the browser used, so it only added a console warning and an extra download.
