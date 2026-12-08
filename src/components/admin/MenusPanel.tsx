import { useMemo, useRef, useState } from "react";
import type React from "react";
import { useQuery } from "@tanstack/react-query";
import { ArrowDown, ArrowUp, CornerDownRight, Download, GripVertical, LayoutGrid, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useCategories, useCategoryTree } from "@/hooks/useNews";
import { Button } from "@/components/ui/button";
import { STATIC_DEFAULTS, STATIC_PAGE_SLUGS } from "@/lib/staticPages";
import { pagePath } from "@/lib/pages";
import { DEFAULT_FOOTER_LINKS, isSafeMenuUrl, menuId, parseMenus, type MenuItem, type MenuLink, type SiteMenus } from "@/lib/menus";

const field = "w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20";
type Loc = keyof SiteMenus;

/** WordPress-style menu builder: pick pages, categories or custom links and arrange them per location. */
export default function MenusPanel({ value, onChange, location }: { value: string; onChange: (v: string) => void; location?: Loc }) {
  const menus = useMemo(() => parseMenus(value), [value]);
  const [locState, setLoc] = useState<Loc>("primary");
  const loc = location ?? locState;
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
    const list = pages.filter((p) => p.status !== "trash").map((p) => ({ label: p.title, url: pagePath(p.slug), status: p.status }));
    STATIC_PAGE_SLUGS.forEach((s) => { if (!list.some((p) => p.url === `/${s}`)) list.push({ label: STATIC_DEFAULTS[s].title, url: `/${s}`, status: "published" }); });
    return list;
  }, [pages]);

  const items = menus[loc];
  const commit = (next: MenuItem[]) => onChange(JSON.stringify({ ...menus, [loc]: next }));
  const add = (link: Omit<MenuLink, "id">) => {
    if (!isSafeMenuUrl(link.url)) { toast.error("Use a site address starting with / or a full https:// link."); return; }
    commit([...items, { ...link, id: menuId(), children: [] }]);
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

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        {!location && <div className="inline-flex rounded-lg bg-secondary p-1" role="tablist" aria-label="Menu location">
          {([["primary", "Header menu"], ["footer", "Footer menu"]] as const).map(([k, l]) => (
            <button key={k} role="tab" aria-selected={loc === k} onClick={() => setLoc(k)} className={`rounded-md px-4 py-1.5 text-sm font-semibold ${loc === k ? "bg-card text-primary shadow-xs" : "text-muted-foreground"}`}>{l} ({menus[k].length})</button>
          ))}
        </div>}
        <p className="text-xs text-muted-foreground">{items.length === 0 ? (loc === "primary" ? "Empty — the header shows your categories automatically." : "Empty — the footer shows the standard links automatically.") : "Shown in every header/footer design."}</p>
      </div>

      <div className="grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <details open className="rounded-lg border border-border bg-card">
            <summary className="cursor-pointer px-3 py-2 text-sm font-bold">Pages</summary>
            <ul className="max-h-56 space-y-1 overflow-y-auto px-3 pb-3">
              {pageOptions.map((p) => (
                <li key={p.url} className="flex items-center justify-between gap-2 text-sm">
                  <span className="min-w-0 truncate">{p.label}{p.status !== "published" && <span className="ml-1 text-xs text-muted-foreground">({p.status})</span>}</span>
                  <Button size="sm" variant="ghost" className="h-7" aria-label={`Add ${p.label}`} onClick={() => add({ label: p.label, url: p.url })}><Plus className="h-3.5 w-3.5" /></Button>
                </li>
              ))}
            </ul>
          </details>
          <details className="rounded-lg border border-border bg-card">
            <summary className="cursor-pointer px-3 py-2 text-sm font-bold">Categories</summary>
            <ul className="max-h-56 space-y-1 overflow-y-auto px-3 pb-3">
              {categories.map((c) => (
                <li key={c.id} className="flex items-center justify-between gap-2 text-sm">
                  <span className="min-w-0 truncate">{c.name_np}</span>
                  <Button size="sm" variant="ghost" className="h-7" aria-label={`Add ${c.name_np}`} onClick={() => add({ label: c.name_np, url: `/category/${c.slug}` })}><Plus className="h-3.5 w-3.5" /></Button>
                </li>
              ))}
            </ul>
          </details>
          <div className="space-y-2 rounded-lg border border-border bg-card p-3">
            <p className="text-sm font-bold">Custom Link</p>
            <input className={field} placeholder="Label" aria-label="Custom link label" value={custom.label} onChange={(e) => setCustom({ ...custom, label: e.target.value })} />
            <input className={field} placeholder="/latest or https://…" aria-label="Custom link address" value={custom.url} onChange={(e) => setCustom({ ...custom, url: e.target.value })} />
            <Button size="sm" className="w-full" disabled={!custom.label.trim() || !custom.url.trim()} onClick={() => { add({ label: custom.label.trim(), url: custom.url.trim() }); setCustom({ label: "", url: "" }); }}><Plus className="h-3.5 w-3.5" /> Add to Menu</Button>
          </div>
        </aside>

        <section className="space-y-2">
          {items.length === 0 && (
            <div className="rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
              <p>{loc === "primary" ? "The header currently shows your categories automatically." : "The footer currently shows the standard links automatically."}</p>
              <Button size="sm" className="mt-3" onClick={loadCurrent}><Download className="h-3.5 w-3.5" /> Load current website links to edit</Button>
              <p className="mt-2 text-xs">Or add pages, categories or links from the left.</p>
            </div>
          )}
          {items.map((it, i) => (
            <div key={it.id} data-drop-top={i}
              onDragOver={(e) => { if (drag && !drag.includes(":")) { e.preventDefault(); setOver(String(i)); } }}
              onDrop={(e) => { if (drag && !drag.includes(":")) { e.preventDefault(); dropTop(i); } }}
              className={`rounded-lg border bg-card p-3 transition-all ${over === String(i) && drag !== String(i) ? "border-accent ring-2 ring-accent/30" : "border-border"} ${drag === String(i) ? "opacity-40" : ""}`}>
              <div className="flex flex-wrap items-center gap-2">
                <span draggable title="Drag to reorder" aria-hidden {...touchDrag(String(i))}
                  onDragStart={(e) => { setDrag(String(i)); e.dataTransfer.effectAllowed = "move"; }}
                  onDragEnd={() => { setDrag(null); setOver(null); }}
                  className="cursor-grab p-1 text-muted-foreground active:cursor-grabbing"><GripVertical className="h-5 w-5" /></span>
                <span className="w-5 text-center text-xs font-bold text-muted-foreground">{i + 1}</span>
                <input className={`${field} min-w-[9rem] w-40 flex-1 font-semibold`} aria-label="Menu label" value={it.label} onChange={(e) => update(i, { label: e.target.value })} />
                <input className={`${field} min-w-[9rem] w-48 flex-1`} aria-label="Menu address" value={it.url} onChange={(e) => update(i, { url: e.target.value })} />
                <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={it.enabled!==false} onChange={e=>update(i,{enabled:e.target.checked})}/>Enabled</label>
                <label className="flex items-center gap-1 text-xs"><input type="checkbox" checked={it.newTab===true} onChange={e=>update(i,{newTab:e.target.checked})}/>New tab</label>
                {loc === "primary" && (
                  <Button size="sm" variant={it.mega ? "default" : "outline"} onClick={() => update(i, { mega: !it.mega })} title="Show sub-items as a large mega menu"><LayoutGrid className="h-3.5 w-3.5" /> {it.mega ? "Mega" : "Normal"}</Button>
                )}
                <Button size="icon" variant="ghost" aria-label="Move up" onClick={() => commit(move(items, i, -1))}><ArrowUp className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" aria-label="Move down" onClick={() => commit(move(items, i, 1))}><ArrowDown className="h-4 w-4" /></Button>
                <Button size="icon" variant="ghost" aria-label="Remove" className="text-destructive" onClick={() => commit(items.filter((_, j) => j !== i))}><Trash2 className="h-4 w-4" /></Button>
              </div>
              {loc === "primary" && (
                <div className="mt-2 space-y-2 border-l-2 border-border pl-3">
                  {it.children.map((c, ci) => (
                    <div key={c.id} data-drop-sub={`${i}:${ci}`}
                      onDragOver={(e) => { if (drag?.startsWith(`${i}:`)) { e.preventDefault(); e.stopPropagation(); setOver(`${i}:${ci}`); } }}
                      onDrop={(e) => { if (drag?.startsWith(`${i}:`)) { e.preventDefault(); e.stopPropagation(); dropSub(i, ci); } }}
                      className={`flex flex-wrap items-center gap-2 rounded-md ${over === `${i}:${ci}` && drag !== `${i}:${ci}` ? "ring-2 ring-accent/30" : ""} ${drag === `${i}:${ci}` ? "opacity-40" : ""}`}>
                      <span draggable title="Drag to reorder" aria-hidden {...touchDrag(`${i}:${ci}`)}
                        onDragStart={(e) => { e.stopPropagation(); setDrag(`${i}:${ci}`); e.dataTransfer.effectAllowed = "move"; }}
                        onDragEnd={() => { setDrag(null); setOver(null); }}
                        className="cursor-grab text-muted-foreground active:cursor-grabbing"><GripVertical className="h-4 w-4" /></span>
                      <CornerDownRight className="h-4 w-4 text-muted-foreground" />
                      <input className={`${field} min-w-[8rem] w-36 flex-1`} aria-label="Sub-item label" value={c.label} onChange={(e) => update(i, { children: it.children.map((x, k) => (k === ci ? { ...x, label: e.target.value } : x)) })} />
                      <input className={`${field} min-w-[8rem] w-44 flex-1`} aria-label="Sub-item address" value={c.url} onChange={(e) => update(i, { children: it.children.map((x, k) => (k === ci ? { ...x, url: e.target.value } : x)) })} />
                      <Button size="icon" variant="ghost" aria-label="Move sub-item up" onClick={() => update(i, { children: move(it.children, ci, -1) })}><ArrowUp className="h-4 w-4" /></Button>
                      <Button size="icon" variant="ghost" aria-label="Remove sub-item" className="text-destructive" onClick={() => update(i, { children: it.children.filter((_, k) => k !== ci) })}><Trash2 className="h-4 w-4" /></Button>
                    </div>
                  ))}
                  <Button size="sm" variant="ghost" onClick={() => update(i, { children: [...it.children, { id: menuId(), label: "New item", url: "/" }] })}><Plus className="h-3.5 w-3.5" /> Add sub-item</Button>
                </div>
              )}
            </div>
          ))}
          <p className="text-xs text-muted-foreground">Click Save Changes below to apply. Menus stay the same when you switch header or footer designs.</p>
        </section>
      </div>
    </div>
  );
}
