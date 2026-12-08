import { useEffect, useState } from "react";
/** Admin-managed header/footer menus, stored as JSON in site_settings so every header/footer design shares them. */
export const MENUS_KEY = "site_menus";

export type MenuLink = { id: string; label: string; url: string; enabled?: boolean; newTab?: boolean };
export type MenuItem = MenuLink & { mega?: boolean | undefined; children: MenuLink[] };
export type SiteMenus = { primary: MenuItem[]; footer: MenuItem[] };

export const emptyMenus = (): SiteMenus => ({ primary: [], footer: [] });
export const menuId = () => Math.random().toString(36).slice(2, 10);

const cleanLink = (v: unknown): MenuLink | null => {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const label = typeof o["label"] === "string" ? o["label"].trim() : "";
  const url = typeof o["url"] === "string" ? o["url"].trim() : "";
  if (!label || !url) return null;
  return { id: typeof o["id"] === "string" ? o["id"] : menuId(), label, url, ...(typeof o["enabled"] === "boolean" ? { enabled: o["enabled"] } : {}), ...(typeof o["newTab"] === "boolean" ? { newTab: o["newTab"] } : {}) };
};

export function parseMenus(raw: string | null | undefined): SiteMenus {
  if (!raw) return emptyMenus();
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    const list = (key: string): MenuItem[] =>
      (Array.isArray(data[key]) ? (data[key] as unknown[]) : []).flatMap((v) => {
        const link = cleanLink(v);
        if (!link) return [];
        const o = v as Record<string, unknown>;
        const children = (Array.isArray(o["children"]) ? (o["children"] as unknown[]) : []).map(cleanLink).filter((c): c is MenuLink => !!c);
        return [{ ...link, mega: o["mega"] === true, children }];
      });
    return { primary: list("primary"), footer: list("footer") };
  } catch {
    return emptyMenus();
  }
}

/** Only same-site paths and http(s) links are allowed, so menus can't inject script URLs. */
export const isSafeMenuUrl = (url: string) => {
  // eslint-disable-next-line no-control-regex
  if (/\s|[\\\u0000-\u001f]/.test(url)) return false;
  if (url.startsWith("/")) return !url.startsWith("//");
  try { const parsed = new URL(url); return ["http:", "https:"].includes(parsed.protocol) && !!parsed.hostname && !parsed.username && !parsed.password; } catch { return false; }
};
export const isInternal = (url: string) => url.startsWith("/") && !url.startsWith("//");

/** Links the footer shows while no footer menu is saved; also used to pre-fill the menu editor. */
export const DEFAULT_FOOTER_LINKS: Omit<MenuLink, "id">[] = [
  { url: "/", label: "होमपेज" }, { url: "/latest", label: "ताजा अपडेट" }, { url: "/about", label: "हाम्रोबारे" },
  { url: "/contact", label: "सम्पर्क" }, { url: "/advertise", label: "विज्ञापन" }, { url: "/privacy", label: "गोपनीयता नीति" }, { url: "/terms", label: "नियम तथा सर्त" },
];

/** Unsaved menus handed to the newsroom design preview (same-site frame); only read on ?previewHeader/?previewFooter pages. */
export const PREVIEW_MENUS_STORAGE = "ronb:preview-menus";
export function usePreviewMenus(search: string): string | null {
  const [raw, setRaw] = useState<string | null>(null);
  useEffect(() => {
    const q = new URLSearchParams(search.replace(/^\?+/, ""));
    if (!q.get("previewHeader") && !q.get("previewFooter")) { setRaw(null); return; }
    try { setRaw(window.sessionStorage.getItem(PREVIEW_MENUS_STORAGE)); } catch { setRaw(null); }
  }, [search]);
  return raw;
}
