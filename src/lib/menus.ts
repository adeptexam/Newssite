/** Admin-managed header/footer menus, stored as JSON in site_settings shared by the header and footer. */
export const MENUS_KEY = "site_menus";

export type MenuLink = { id: string; label: string; url: string; enabled?: boolean; newTab?: boolean };
export type MenuItem = MenuLink & { mega?: boolean | undefined; children: MenuLink[] };
export type SiteMenus = { primary: MenuItem[]; footer: MenuItem[] };

export const emptyMenus = (): SiteMenus => ({ primary: [], footer: [] });
export const menuId = () => Math.random().toString(36).slice(2, 10);

const cleanLink = (v: unknown, draft = false): MenuLink | null => {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const rawLabel = typeof o["label"] === "string" ? o["label"] : "";
  const rawUrl = typeof o["url"] === "string" ? o["url"] : "";
  const label = draft ? rawLabel : rawLabel.trim(), url = draft ? rawUrl : rawUrl.trim();
  if (!draft && (!label || !url)) return null;
  return { id: typeof o["id"] === "string" ? o["id"] : menuId(), label, url, ...(typeof o["enabled"] === "boolean" ? { enabled: o["enabled"] } : {}), ...(typeof o["newTab"] === "boolean" ? { newTab: o["newTab"] } : {}) };
};

/** `draft` keeps blank and half-typed items, so the menu editor never drops a link while it is being typed. */
export function parseMenus(raw: string | null | undefined, draft = false): SiteMenus {
  if (!raw) return emptyMenus();
  try {
    const data = JSON.parse(raw) as Record<string, unknown>;
    const list = (key: string): MenuItem[] =>
      (Array.isArray(data[key]) ? (data[key] as unknown[]) : []).flatMap((v) => {
        const link = cleanLink(v, draft);
        if (!link) return [];
        const o = v as Record<string, unknown>;
        const children = (Array.isArray(o["children"]) ? (o["children"] as unknown[]) : []).map((c) => cleanLink(c, draft)).filter((c): c is MenuLink => !!c);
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
/** First thing wrong with an edited menu, or null when it can be saved. */
export function menuProblem(raw: string | null | undefined): string | null {
  const { primary, footer } = parseMenus(raw, true);
  for (const item of [...primary, ...footer]) for (const link of [item, ...item.children]) {
    if (!link.label.trim()) return `The menu link to “${link.url || "(no address)"}” needs a label.`;
    if (!isSafeMenuUrl(link.url.trim())) return `“${link.label.trim()}” needs an address starting with / or https://.`;
  }
  return null;
}
/** Moves an item (and its sub-items) under the item above it; menus have two levels. */
export function nestMenuItem(items: MenuItem[], i: number): MenuItem[] {
  const parent = items[i - 1], item = items[i];
  if (!parent || !item) return items;
  const { children, mega: _mega, ...link } = item;
  return items.flatMap((it, j) => (j === i ? [] : j === i - 1 ? [{ ...parent, children: [...parent.children, link, ...children] }] : [it]));
}
/** Moves a sub-item out to the main level, right after its parent. */
export function unnestMenuItem(items: MenuItem[], i: number, child: number): MenuItem[] {
  const parent = items[i], link = parent?.children[child];
  if (!parent || !link) return items;
  return items.flatMap((it, j) => (j === i ? [{ ...parent, children: parent.children.filter((_, k) => k !== child) }, { ...link, children: [] }] : [it]));
}
export const isInternal = (url: string) => url.startsWith("/") && !url.startsWith("//");

/** Links the footer shows while no footer menu is saved; also used to pre-fill the menu editor. */
export const DEFAULT_FOOTER_LINKS: Omit<MenuLink, "id">[] = [
  { url: "/", label: "होमपेज" }, { url: "/latest", label: "ताजा अपडेट" }, { url: "/about", label: "हाम्रोबारे" },
  { url: "/contact", label: "सम्पर्क" }, { url: "/advertise", label: "विज्ञापन" }, { url: "/press", label: "प्रेस किट" }, { url: "/privacy", label: "गोपनीयता नीति" }, { url: "/terms", label: "नियम तथा सर्त" },
];
