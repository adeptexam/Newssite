import { toast } from "sonner";
/** HTML snippets for the newsroom block inserter. Rendered on articles by enhanceArticle. */
const esc = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

import { askForm, pickMedia } from "@/components/editor/MediaDialogs";
import type { MediaItem } from "@/lib/mediaUpload";

const P = "<p><br /></p>";

// Keep saved layout classes explicit so Tailwind includes them in the stylesheet.
const GALLERY_COLUMNS: Record<string, string> = {
  "2": "ok-cols-2", "3": "ok-cols-3", "4": "ok-cols-4", "5": "ok-cols-5",
};

export const youtubeId = (url: string) =>
  url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{6,})/)?.[1] ?? null;

export type BlockDef = { key: string; label: string; build: () => string | null | Promise<string | null> };

export const figureHtml = (m: MediaItem, align = "") =>
  `<figure${align ? ` class="ok-align-${align}"` : ""}><img src="${esc(m.url)}" alt="${esc(m.alt || m.caption || "समाचार फोटो")}" loading="lazy" />${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ""}</figure>${P}`;

export const youtubeHtml = (id: string) =>
  `<div class="ok-yt" title="${id}"><img src="https://i.ytimg.com/vi/${id}/hqdefault.jpg" alt="भिडियो" loading="lazy" /><span class="ok-yt-play">▶</span></div>${P}`;

export const videoHtml = (m: MediaItem) =>
  `<figure class="ok-video"><video src="${esc(m.url)}" controls preload="metadata" playsinline></video>${m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : ""}</figure>${P}`;

const gallery = async (showAll: boolean) => {
  const imgs = await pickMedia({ kind: "image", multiple: true, title: showAll ? "Create Gallery — select photos" : "Create Image Grid — select photos", button: "Next: Gallery Settings" });
  if (!imgs?.length) return null;
  const f = await askForm({
    title: "Gallery Settings",
    description: `${imgs.length} photo${imgs.length > 1 ? "s" : ""} selected. Captions entered in the media library are shown under each photo.`,
    submit: "Insert Gallery",
    fields: [
      { name: "cols", label: "Columns", type: "select", value: imgs.length >= 4 ? "3" : String(Math.max(2, imgs.length)), options: [["2", "2 columns"], ["3", "3 columns"], ["4", "4 columns"], ["5", "5 columns"]] },
      { name: "style", label: "Style", type: "select", value: "grid", options: [["grid", "Standard grid (cropped)"], ["mosaic", "Mosaic (first photo large)"], ["cards", "Cards with captions"]] },
      { name: "captions", label: "Show captions", type: "checkbox", value: "1" },
      { name: "title", label: "Gallery title (optional)", placeholder: "e.g. तस्बिरमा हेर्नुहोस्" },
    ],
  });
  if (!f) return null;
  const caps = f["captions"] === "1";
  const items = imgs.map((m) => {
    const cap = caps && m.caption ? `<figcaption>${esc(m.caption)}</figcaption>` : "";
    return `<figure class="ok-gallery-item"><img src="${esc(m.url)}" alt="${esc(m.alt || m.caption || "ग्यालरी फोटो")}" loading="lazy" />${cap}</figure>`;
  }).join("");
  const head = f["title"]?.trim() ? `<h3>${esc(f["title"].trim())}</h3>` : "";
  return `${head}<div class="ok-gallery ${GALLERY_COLUMNS[f["cols"] ?? "3"] ?? GALLERY_COLUMNS["3"]} ok-gallery-${f["style"]}${showAll ? " ok-showall" : ""}">${items}</div>${P}`;
};

export const BLOCKS: BlockDef[] = [
  {
    key: "dropcap", label: "Paragraph with Drop Cap",
    build: () => `<p class="ok-dropcap">यहाँ अनुच्छेद लेख्नुहोस्…</p>${P}`,
  },
  {
    key: "image", label: "Image with Caption",
    build: async () => { const m = (await pickMedia({ kind: "image" }))?.[0]; return m ? figureHtml(m) : null; },
  },
  { key: "grid", label: "Image Grid", build: () => gallery(false) },
  { key: "gallery", label: "Gallery (Show All)", build: () => gallery(true) },
  {
    key: "video", label: "Video (Upload or Link)",
    build: async () => {
      const m = (await pickMedia({ kind: "video", title: "Add Video" }))?.[0]; if (!m) return null;
      const id = youtubeId(m.url);
      return id ? youtubeHtml(id) : videoHtml(m);
    },
  },
  {
    key: "youtube", label: "YouTube (Lazy Load)",
    build: async () => {
      const f = await askForm({ title: "Embed YouTube Video", fields: [{ name: "url", label: "YouTube Link", type: "url", placeholder: "https://www.youtube.com/watch?v=…", required: true }] });
      if (!f) return null;
      const id = youtubeId(f["url"] ?? "");
      if (!id) { toast.error("Enter a valid YouTube link."); return null; }
      return youtubeHtml(id);
    },
  },
  {
    key: "button", label: "Button",
    build: async () => {
      const f = await askForm({ title: "Insert Button", fields: [
        { name: "text", label: "Button Text", value: "थप पढ्नुहोस्", required: true },
        { name: "url", label: "Link", type: "url", placeholder: "https://", required: true },
        { name: "tab", label: "Open in new tab", type: "checkbox", value: "1" },
      ] });
      if (!f) return null;
      const t = f["tab"] ? ` target="_blank" rel="noopener noreferrer"` : "";
      return `<p><a class="ok-btn" href="${esc(f["url"] ?? "")}"${t}>${esc(f["text"] ?? "")}</a></p>${P}`;
    },
  },
  {
    key: "download", label: "Download Link",
    build: async () => {
      const m = (await pickMedia({ kind: "file", title: "Add Download File" }))?.[0]; if (!m) return null;
      return `<div class="ok-download"><span class="ok-download-icon">⬇</span><span class="ok-download-name">${esc(m.name)}</span><a href="${esc(m.url)}" target="_blank" rel="noopener noreferrer">डाउनलोड</a></div>${P}`;
    },
  },
  { key: "note", label: "Note", build: () => `<div class="ok-callout ok-note"><strong>नोट:</strong> यहाँ लेख्नुहोस्…</div>${P}` },
  { key: "info", label: "Information Alert", build: () => `<div class="ok-callout ok-info"><strong>जानकारी:</strong> यहाँ लेख्नुहोस्…</div>${P}` },
  { key: "success", label: "Success Alert", build: () => `<div class="ok-callout ok-success"><strong>सफल:</strong> यहाँ लेख्नुहोस्…</div>${P}` },
  { key: "warning", label: "Warning Alert", build: () => `<div class="ok-callout ok-warning"><strong>चेतावनी:</strong> यहाँ लेख्नुहोस्…</div>${P}` },
  { key: "danger", label: "Danger Alert", build: () => `<div class="ok-callout ok-danger"><strong>सावधान:</strong> यहाँ लेख्नुहोस्…</div>${P}` },
  {
    key: "table", label: "Table",
    build: async () => {
      const f = await askForm({ title: "Insert Table", fields: [
        { name: "r", label: "Rows", type: "number", value: "3" }, { name: "c", label: "Columns", type: "number", value: "3" },
      ] });
      if (!f) return null;
      const r = Math.min(20, Math.max(1, Number(f["r"]) || 3));
      const c = Math.min(8, Math.max(1, Number(f["c"]) || 3));
      const head = `<tr>${Array.from({ length: c }, (_, i) => `<th>शीर्षक ${i + 1}</th>`).join("")}</tr>`;
      const body = Array.from({ length: r }, () => `<tr>${"<td>—</td>".repeat(c)}</tr>`).join("");
      return `<div class="ok-table"><table><thead>${head}</thead><tbody>${body}</tbody></table></div>${P}`;
    },
  },
  {
    key: "code", label: "Code Block",
    build: () => `<pre><code>// कोड यहाँ</code></pre>${P}`,
  },
  {
    key: "codetabs", label: "Tabbed Code Block",
    build: async () => {
      const f = await askForm({ title: "Tabbed Code Block", fields: [{ name: "l", label: "Languages", value: "HTML, CSS, JavaScript", help: "Separate with commas." }] });
      if (!f) return null;
      const langs = (f["l"] ?? "").split(",").map((s) => s.trim()).filter(Boolean);
      if (!langs.length) return null;
      return `<div class="ok-codetabs">${langs.map((l) => `<div class="ok-codetab" title="${esc(l)}"><pre><code>// ${esc(l)} कोड</code></pre></div>`).join("")}</div>${P}`;
    },
  },
  {
    key: "spoiler", label: "Spoiler",
    build: () => `<details class="ok-spoiler"><summary>स्पोइलर हेर्न क्लिक गर्नुहोस्</summary><p>लुकेको सामग्री…</p></details>${P}`,
  },
  {
    key: "accordion", label: "Accordion / FAQ",
    build: () => `<div class="ok-accordion"><details><summary>प्रश्न १?</summary><p>उत्तर…</p></details><details><summary>प्रश्न २?</summary><p>उत्तर…</p></details></div>${P}`,
  },
  {
    key: "toc", label: "Table of Contents (Automatic)",
    build: () => `<div class="ok-toc"><strong>विषयसूची</strong><p>लेखका शीर्षकहरूबाट स्वतः बन्छ</p></div>${P}`,
  },
];
