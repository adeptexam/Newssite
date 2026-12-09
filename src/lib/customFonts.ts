import { useEffect } from "react";
import { useSiteSettings } from "@/hooks/useSettings";

/** A font uploaded in Settings → Fonts, stored as JSON in site_settings.custom_fonts. */
export interface CustomFont {
  name: string;
  url: string;
  format: string;
  id?: string | undefined;
  path?: string | undefined;
  size?: number | undefined;
  uploadedAt?: string | undefined;
  updatedAt?: string | undefined;
  version?: number | undefined;
}

/** Bundled, self-hosted fonts that are always available (cannot be deleted). */
export interface SystemFont { name: string; stack: string; role: string; format: string }
export const SYSTEM_FONTS: SystemFont[] = [
  { name: "Noto Sans Devanagari", stack: "'Noto Sans Devanagari', sans-serif", role: "Article body text", format: "WOFF2" },
  { name: "Mukta", stack: "Mukta, sans-serif", role: "Summaries and subtitles", format: "WOFF2" },
  { name: "Teko", stack: "Teko, sans-serif", role: "Headlines and navigation", format: "WOFF2" },
];

export const CUSTOM_FONTS_KEY = "custom_fonts";

export const FONT_EXT_FORMAT: Record<string, string> = { woff2: "woff2", woff: "woff", ttf: "truetype", otf: "opentype" };
export const FONT_FORMAT_LABEL: Record<string, string> = { woff2: "WOFF2", woff: "WOFF", truetype: "TTF", opentype: "OTF" };
export const FONT_MIME: Record<string, string> = { woff2: "font/woff2", woff: "font/woff", ttf: "font/ttf", otf: "font/otf" };
export const MAX_FONT_BYTES = 8 * 1024 * 1024;

const NAME_RE = /^[\p{L}\p{N} _-]{1,60}$/u;

export function parseCustomFonts(raw?: string | null | undefined): CustomFont[] {
  try {
    const list = JSON.parse(raw || "[]");
    return Array.isArray(list)
      ? list.filter((f) => f && typeof f.name === "string" && /^https:\/\//.test(f.url) && NAME_RE.test(f.name))
      : [];
  } catch { return []; }
}

export const cleanFontName = (s: string) =>
  s.replace(/[^\p{L}\p{N} _-]/gu, " ").replace(/\s+/g, " ").trim().slice(0, 60);

/** Versioned, long-cache URL served by the font-file function. A new path or version always changes the URL. */
export function fontFileUrl(path: string, version: number) {
  const base = import.meta.env["VITE_LOCAL_API_URL"] || "http://127.0.0.1:8000";
  return `${base}/media/site-assets/${path.split("/").map(encodeURIComponent).join("/")}?v=${version}`;
}

export const fontStack = (name: string) => `'${name}', 'Noto Sans Devanagari', sans-serif`;

/** Injects @font-face rules once; browsers download a font only when text uses it and keep it in their HTTP cache. */
export function applyCustomFonts(fonts: CustomFont[]) {
  if (typeof document === "undefined") return;
  let el = document.getElementById("custom-fonts") as HTMLStyleElement | null;
  if (!el) { el = document.createElement("style"); el.id = "custom-fonts"; document.head.appendChild(el); }
  el.textContent = fonts
    .map((f) => `@font-face{font-family:'${f.name}';src:url("${f.url.replace(/"/g, "%22")}") format("${f.format}");font-display:swap;}`)
    .join("\n");
}

export function useCustomFonts() {
  const { data } = useSiteSettings();
  const fonts = parseCustomFonts(data?.[CUSTOM_FONTS_KEY]);
  const sig = JSON.stringify(fonts);
  useEffect(() => applyCustomFonts(fonts), [sig]); // eslint-disable-line react-hooks/exhaustive-deps
  return fonts;
}

export const CustomFontLoader = () => { useCustomFonts(); return null; };

export const formatBytes = (n?: number | undefined) =>
  !n ? "—" : n < 1024 * 1024 ? `${Math.max(1, Math.round(n / 1024))} KB` : `${(n / 1024 / 1024).toFixed(1)} MB`;
