import { useMemo, useRef, useState } from "react";
import type React from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, ChevronDown, Download, GripVertical, Plus, Search } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useCategories, useCategoryTree } from "@/hooks/useNews";
import { Button } from "@/components/ui/button";
import { STATIC_DEFAULTS, STATIC_PAGE_SLUGS } from "@/lib/staticPages";
import { pagePath } from "@/lib/pages";
import { DEFAULT_FOOTER_LINKS, isInternal, isSafeMenuUrl, menuId, nestMenuItem, parseMenus, unnestMenuItem, type MenuItem, type MenuLink, type SiteMenus } from "@/lib/menus";
import { catalogueMenus, isMenuCatalogue } from "@/lib/menuCatalogue";

const field = "w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20";
type Loc = keyof SiteMenus;

type Pick = { label: string; url: string; note?: string | undefined };

/** WordPress "Add menu items" box: tick several entries, then add them together. */
const PickList = ({ title, options, open, onAdd }: { title: string; options: Pick[]; open?: boolean; onAdd: (picked: Pick[]) => void }) => {
  const [q, setQ] = useState("");
  const [picked, setPicked] = useState<string[]>([]);
  const shown = options.filter((o) => o.label.toLowerCase().includes(q.trim().toLowerCase()));
  const all = shown.length > 0 && shown.every((o) => picked.includes(o.url));
  return (
    <details open={open} className="rounded-lg border border-border bg-card">
      <summary className="cursor-pointer px-3 py-2.5 text-sm font-bold">{title}</summary>
      <div className="space-y-2 border-t border-border p-3">
        {options.length > 8 && <label className="relative block"><Search className="absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" /><input className={`${field} pl-8`} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search" aria-label={`Search ${title.toLowerCase()}`} /></label>}
        <ul className="max-h-56 space-y-0.5 overflow-y-auto">
          {shown.map((o) => (
            <li key={o.url}><label className="flex cursor-pointer items-center gap-2 rounded-md px-1.5 py-1.5 text-sm hover:bg-secondary">
              <input type="checkbox" checked={picked.includes(o.url)} onChange={(e) => setPicked(e.target.checked ? [...picked, o.url] : picked.filter((u) => u !== o.url))} />
              <span className="min-w-0 truncate">{o.label}{o.note && <span className="ml-1 text-xs text-muted-foreground">({o.note})</span>}</span>
            </label></li>
          ))}
          {shown.length === 0 && <li className="px-1.5 py-2 text-sm text-muted-foreground">Nothing found.</li>}
        </ul>
        <div className="flex items-center justify-between gap-2 border-t border-border pt-2">
          <label className="flex items-center gap-2 text-xs"><input type="checkbox" checked={all} onChange={(e) => setPicked(e.target.checked ? [...new Set([...picked, ...shown.map((o) => o.url)])] : picked.filter((u) => !shown.some((o) => o.url === u)))} /> Select all</label>
          <Button size="sm" variant="outline" disabled={!picked.length} onClick={() => { onAdd(options.filter((o) => picked.includes(o.url))); setPicked([]); }}>Add to Menu</Button>
        </div>
      </div>
    </details>
  );
};

/** WordPress-style menu builder: tick pages or categories, or type a custom link, then arrange them. */
export default function MenusPanel({ value, onChange, location: loc }: { value: string | undefined; onChange: (v: string) => void; location: Loc }) {
  const menus = useMemo(() => (isMenuCatalogue(value) ? catalogueMenus(value) : parseMenus(value, true)), [value]);
  const [openId, setOpenId] = useState<string | null>(null);
  const [custom, setCustom] = useState({ label: "", url: "" });
  const { data: categories = [] } = useCategories();
  const { data: tree = [] } = useCategoryTree();
  const { data: pages = [] } = useQuery({
    queryKey: ["admin", "site-pages"],
    queryFn: async () => {
      const { data, error } = await supabase.from("site_pages").select("*").order("updated_at", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
  const pageOptions = useMemo(() => {
    const list: Pick[] = pages.filter((p) => p.status !== "trash").map((p) => ({ label: p.title, url: pagePath(p.slug), note: p.status === "published" ? undefined : p.status }));
    STATIC_PAGE_SLUGS.forEach((s) => { if (!list.some((p) => p.url === `/${s}`)) list.push({ label: STATIC_DEFAULTS[s].title, url: `/${s}` }); });
    return [{ label: "होमपेज", url: "/" }, { label: "ताजा अपडेट", url: "/latest" }, ...list];
  }, [pages]);

  const items = menus[loc];
  const commit = (next: MenuItem[]) => onChange(JSON.stringify({ ...menus, [loc]: next }));
  const add = (links: Pick[]) => {
    if (links.some((l) => !isSafeMenuUrl(l.url))) { toast.error("Use a site address starting with / or a full https:// link."); return false; }
    commit([...items, ...links.map((l) => ({ label: l.label, url: l.url, id: menuId(), children: [] }))]);
    toast.success(`${links.length} ${links.length === 1 ? "link" : "links"} added to the end of the menu. Click Save Changes to publish.`);
    return true;
  };
  // Copies what the website shows right now (category menu / standard footer links) so it can be edited.
  const loadCurrent = () => {
    const next = loc === "primary"
      ? tree.slice(0, 7).map((c) => ({ id: menuId(), label: c.name_np, url: `/category/${c.slug}`, mega: c.children.length > 0, children: c.children.map((x) => ({ id: menuId(), label: x.name_np, url: `/category/${x.slug}` })) }))
      : DEFAULT_FOOTER_LINKS.map((l) => ({ ...l, id: menuId(), children: [] }));
    const seen = new Set(items.map((i) => i.url));
    commit([...items, ...next.filter((n) => !seen.has(n.url))]);
    toast.success("Current website links added — edit them, then click Save Changes.");
  };
  const update = (i: number, patch: Partial<MenuItem>) => commit(items.map((it, j) => (j === i ? { ...it, ...patch } : it)));
  const move = <T,>(list: T[], i: number, d: -1 | 1) => { const n=i+d;const a=list[i],b=list[n];if(a===undefined||b===undefined)return list;const c=[...list];c[i]=b;c[n]=a;return c; };
  const moveTo = <T,>(list: T[], from: number, to: number) => { if (from === to || to < 0 || to >= list.length) return list; const c = [...list]; const [x] = c.splice(from, 1); if(x===undefined)return list;c.splice(to, 0, x); return c; };
  // Drag state: top-level index, or "parent:child" for sub-items (sub-items only reorder within their parent).
  const [drag, setDrag] = useState<string | null>(null);
  const [over, setOver] = useState<string | null>(null);
  const dropTop = (to: number) => { if (drag && !drag.includes(":")) commit(moveTo(items, Number(drag), to)); setDrag(null); setOver(null); };
  const dropSub = (pi: number, to: number) => {
    const parent=items[pi];if (parent&&drag?.startsWith(`${pi}:`)) update(pi, { children: moveTo(parent.children, Number(drag.split(":")[1]), to) });
    setDrag(null); setOver(null);
  };
  // Touch/pen drag (HTML5 drag events never fire on phones). Arrows remain as the accessible fallback.
  const overRef = useRef<string | null>(null);
  const touchDrag = (key: string) => {
    const sub = key.includes(":");
    const reset = () => { overRef.current = null; setDrag(null); setOver(null); };
    return {
      style: { touchAction: "none" as const },
      onPointerDown: (e: React.PointerEvent<HTMLElement>) => { if (e.pointerType === "mouse") return; e.preventDefault(); try { e.currentTarget.setPointerCapture(e.pointerId); } catch { /* pointer already released */ } overRef.current = null; setDrag(key); },
      onPointerMove: (e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType === "mouse") return;
        if (e.clientY < 90) window.scrollBy(0, -14); else if (e.clientY > window.innerHeight - 90) window.scrollBy(0, 14);
        const el = document.elementFromPoint(e.clientX, e.clientY)?.closest(sub ? "[data-drop-sub]" : "[data-drop-top]");
        const t = el?.getAttribute(sub ? "data-drop-sub" : "data-drop-top") ?? null;
        if (t && (!sub || t.startsWith(`${key.split(":")[0]}:`))) { overRef.current = t; setOver(t); }
      },
      onPointerUp: (e: React.PointerEvent<HTMLElement>) => {
        if (e.pointerType === "mouse") return;
        const t = overRef.current;
        if (!t) return reset();
        if (sub) { const pi = Number(key.split(":")[0]);const parent=items[pi];if(parent)update(pi, { children: moveTo(parent.children, Number(key.split(":")[1]), Number(t.split(":")[1])) }); }
        else commit(moveTo(items, Number(key), Number(t)));
        reset();
      },
      onPointerCancel: reset,
    };
  };

  const typeOf = (url: string) => url.startsWith("/category/") ? "Category" : pageOptions.some((p) => p.url === url) ? "Page" : "Custom Link";
  const patchSub = (i: number, ci: number, patch: Partial<MenuLink>) => { const it = items[i]; if (it) update(i, { children: it.children.map((x, k) => (k === ci ? { ...x, ...patch } : x)) }); };

  /** One collapsed bar; opening it shows the label, address and position controls. */
  const bar = (link: MenuLink, grip: React.ReactNode, body: React.ReactNode) => {
    const open = openId === link.id;
    const bad = !link.label.trim() || !isSafeMenuUrl(link.url.trim());
    return (
      <>
        <div className="flex items-center gap-2 px-2 py-1.5">
          {grip}
          <button type="button" onClick={() => setOpenId(open ? null : link.id)} aria-expanded={open} aria-label={`Edit ${link.label || "menu link"}`} className="flex min-w-0 flex-1 items-center gap-2 py-1.5 text-left">
            <span className="min-w-0 flex-1 truncate font-semibold text-foreground">{link.label || "(no label)"}</span>
            {bad && <span className="shrink-0 text-xs font-semibold text-destructive">Needs attention</span>}
            {link.enabled === false && <span className="shrink-0 rounded-sm bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">Hidden</span>}
            <span className="shrink-0 text-xs text-muted-foreground">{typeOf(link.url)}</span>
            <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
          </button>
        </div>
        {open && <div className="space-y-3 border-t border-border p-3">{body}</div>}
      </>
    );
  };
  const fields = (link: MenuLink, patch: (p: Partial<MenuLink>) => void) => (
    <>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="space-y-1 text-xs font-semibold text-muted-foreground">Navigation label<input className={field} value={link.label} onChange={(e) => patch({ label: e.target.value })} /></label>
        <label className="space-y-1 text-xs font-semibold text-muted-foreground">Address (URL)<input className={field} value={link.url} onChange={(e) => patch({ url: e.target.value })} /></label>
      </div>
      <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
        <label className="flex items-center gap-2"><input type="checkbox" checked={link.enabled !== false} onChange={(e) => patch({ enabled: e.target.checked })} /> Show on website</label>
        <label className="flex items-center gap-2"><input type="checkbox" checked={link.newTab ?? !isInternal(link.url)} onChange={(e) => patch({ newTab: e.target.checked })} /> Open in a new tab</label>
      </div>
    </>
  );
  const removeButton = (onClick: () => void) => <Button size="sm" variant="ghost" className="ml-auto text-destructive" onClick={onClick}>Remove</Button>;
  const gripClass = "shrink-0 cursor-grab p-1 text-muted-foreground active:cursor-grabbing";
  const shown = items.filter((i) => i.enabled !== false && i.label.trim());

  return (
    <div className="space-y-5">
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-muted-foreground">Preview</p>
        <div aria-label="Menu preview" className={`flex gap-x-5 gap-y-1 overflow-x-auto rounded-md px-4 py-2.5 ${loc === "primary" ? "bg-nav-band text-nav-paper" : "ok-ink-band flex-wrap text-primary-foreground"}`}>
          {shown.length === 0 && <span className="text-sm">{loc === "primary" ? "Your categories are shown automatically" : "The standard links are shown automatically"}</span>}
          {shown.map((i) => <span key={i.id} className={`inline-flex shrink-0 items-center gap-1 ${loc === "primary" ? "font-noto text-xl font-semibold" : "text-sm"}`}>{i.label}{loc === "primary" && i.children.length > 0 && <ChevronDown className="h-3.5 w-3.5" />}</span>)}
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="space-y-3">
          <h3 className="font-bold text-foreground">Add menu items</h3>
          <PickList title="Pages" options={pageOptions} open onAdd={add} />
          <PickList title="Categories" options={categories.map((c) => ({ label: c.name_np, url: `/category/${c.slug}` }))} onAdd={add} />
          <details className="rounded-lg border border-border bg-card">
            <summary className="cursor-pointer px-3 py-2.5 text-sm font-bold">Custom Links</summary>
            <form className="space-y-2 border-t border-border p-3" onSubmit={(e) => { e.preventDefault(); if (add([{ label: custom.label.trim(), url: custom.url.trim() }])) setCustom({ label: "", url: "" }); }}>
              <input className={field} placeholder="https://… or /latest" aria-label="Custom link address" value={custom.url} onChange={(e) => setCustom({ ...custom, url: e.target.value })} />
              <input className={field} placeholder="Link text" aria-label="Custom link label" value={custom.label} onChange={(e) => setCustom({ ...custom, label: e.target.value })} />
              <div className="flex justify-end"><Button type="submit" size="sm" variant="outline" disabled={!custom.label.trim() || !custom.url.trim()}>Add to Menu</Button></div>
            </form>
          </details>
        </aside>

        <section className="min-w-0 space-y-2">
          <h3 className="font-bold text-foreground">Menu structure</h3>
          <p className="text-xs text-muted-foreground">Drag to reorder. Click an item to rename it, move it{loc === "primary" ? ", place it under another item" : ""} or remove it.</p>
          {items.length === 0 && (
            <div className="rounded-lg border border-dashed border-border p-8 text-center text-sm text-muted-foreground">
              <p>{loc === "primary" ? "The header currently shows your categories automatically." : "The footer currently shows the standard links automatically."}</p>
              <Button size="sm" className="mt-3" onClick={loadCurrent}><Download className="h-3.5 w-3.5" /> Load current website links to edit</Button>
            </div>
          )}
          {items.map((it, i) => (
            <div key={it.id} className="space-y-1.5">
              <div data-drop-top={i}
                onDragOver={(e) => { if (drag && !drag.includes(":")) { e.preventDefault(); setOver(String(i)); } }}
                onDrop={(e) => { if (drag && !drag.includes(":")) { e.preventDefault(); dropTop(i); } }}
                className={`rounded-md border bg-card ${over === String(i) && drag !== String(i) ? "border-accent ring-2 ring-accent/30" : "border-border"} ${drag === String(i) ? "opacity-40" : ""}`}>
                {bar(it,
                  <span draggable title="Drag to reorder" aria-hidden {...touchDrag(String(i))}
                    onDragStart={(e) => { setDrag(String(i)); e.dataTransfer.effectAllowed = "move"; }}
                    onDragEnd={() => { setDrag(null); setOver(null); }} className={gripClass}><GripVertical className="h-5 w-5" /></span>,
                  <>
                    {fields(it, (p) => update(i, p))}
                    {loc === "primary" && it.children.length > 0 && <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={!!it.mega} onChange={(e) => update(i, { mega: e.target.checked })} /> Show sub-items in a wide panel</label>}
                    <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                      <Button size="sm" variant="outline" disabled={i === 0} onClick={() => commit(move(items, i, -1))}><ArrowUp className="h-3.5 w-3.5" /> Up</Button>
                      <Button size="sm" variant="outline" disabled={i === items.length - 1} onClick={() => commit(move(items, i, 1))}><ArrowDown className="h-3.5 w-3.5" /> Down</Button>
                      {loc === "primary" && i > 0 && <Button size="sm" variant="outline" onClick={() => commit(nestMenuItem(items, i))}>Under {items[i - 1]?.label || "previous item"}</Button>}
                      {loc === "primary" && <Button size="sm" variant="outline" onClick={() => { const id = menuId(); update(i, { children: [...it.children, { id, label: "New item", url: "/" }] }); setOpenId(id); }}><Plus className="h-3.5 w-3.5" /> Sub-item</Button>}
                      {removeButton(() => commit(items.filter((_, j) => j !== i)))}
                    </div>
                  </>)}
              </div>
              {loc === "primary" && it.children.map((c, ci) => (
                <div key={c.id} data-drop-sub={`${i}:${ci}`}
                  onDragOver={(e) => { if (drag?.startsWith(`${i}:`)) { e.preventDefault(); setOver(`${i}:${ci}`); } }}
                  onDrop={(e) => { if (drag?.startsWith(`${i}:`)) { e.preventDefault(); dropSub(i, ci); } }}
                  className={`ml-6 rounded-md border bg-card sm:ml-10 ${over === `${i}:${ci}` && drag !== `${i}:${ci}` ? "border-accent ring-2 ring-accent/30" : "border-border"} ${drag === `${i}:${ci}` ? "opacity-40" : ""}`}>
                  {bar(c,
                    <span draggable title="Drag to reorder" aria-hidden {...touchDrag(`${i}:${ci}`)}
                      onDragStart={(e) => { setDrag(`${i}:${ci}`); e.dataTransfer.effectAllowed = "move"; }}
                      onDragEnd={() => { setDrag(null); setOver(null); }} className={gripClass}><GripVertical className="h-5 w-5" /></span>,
                    <>
                      {fields(c, (p) => patchSub(i, ci, p))}
                      <div className="flex flex-wrap items-center gap-2 border-t border-border pt-3">
                        <Button size="sm" variant="outline" disabled={ci === 0} onClick={() => update(i, { children: move(it.children, ci, -1) })}><ArrowUp className="h-3.5 w-3.5" /> Up</Button>
                        <Button size="sm" variant="outline" disabled={ci === it.children.length - 1} onClick={() => update(i, { children: move(it.children, ci, 1) })}><ArrowDown className="h-3.5 w-3.5" /> Down</Button>
                        <Button size="sm" variant="outline" onClick={() => commit(unnestMenuItem(items, i, ci))}>Out from under {it.label || "parent"}</Button>
                        {removeButton(() => update(i, { children: it.children.filter((_, k) => k !== ci) }))}
                      </div>
                    </>)}
                </div>
              ))}
            </div>
          ))}
        </section>
      </div>
    </div>
  );
}
