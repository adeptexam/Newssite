import { Button } from "@/components/ui/button";
import { confirmDialog } from "@/components/ConfirmDialog";
import { useMemo, useRef, useState } from "react";
import { BarChart3, Megaphone, Plus, Pencil, Trash2, Loader2, ExternalLink, Upload, ImageIcon, Power } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { useSaveSettings, useSiteSettings } from "@/hooks/useSettings";
import { Switch } from "@/components/ui/switch";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useAuth } from "@/hooks/useAuth";
import AdSlotReport from "@/components/admin/AdSlotReport";
import { adStatus, AD_STATUS_LABEL, runPeriod } from "@/lib/adReport";
import { AD_SLOTS, SLOT_INFO, slotOffKey, removeAdImage, uploadAdImage, useAllAds, useSaveAd, useDeleteAd, type Ad } from "@/hooks/useAds";

const EMPTY = {
  name: "",
  slot: AD_SLOTS[0].key as string,
  image_url: "",
  image_path: "",
  image_width: 0,
  image_height: 0,
  link_url: "",
  html: "",
  is_active: true,
  sort_order: 0,
  starts_at: "",
  ends_at: "",
};

type Draft = typeof EMPTY & { id?: string | undefined };

const fmtD = (d: Date) => d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const toLocalInput = (v?: string | null | undefined) => (v ? new Date(v).toISOString().slice(0, 16) : "");

const AdminAds = () => {
  const { can: canPerm, isAdmin, loading: authLoading } = useAuth();
  const can = (perm: string) => isAdmin && canPerm(perm);
  const { data: ads = [], isLoading } = useAllAds();
  const save = useSaveAd();
  const remove = useDeleteAd();
  const { data: settings = {} } = useSiteSettings();
  const saveSettings = useSaveSettings();
  const toggleSlot = async (key: string, on: boolean) => {
    try {
      await saveSettings.mutateAsync({ [slotOffKey(key)]: on ? "false" : "true" });
      toast({ title: on ? "Ad placement enabled." : "Ad placement disabled." });
    } catch (e) {
      toast({ title: "Unable to save.", description: (e as Error).message, variant: "destructive" });
    }
  };
  const [draft, setDraft] = useState<Draft | null>(null);
  const [report, setReport] = useState<string>(AD_SLOTS[0].key);
  const [tab, setTab] = useState<"all" | "active" | "scheduled" | "past">("all");
  const [reportAd, setReportAd] = useState<Ad | null>(null);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  /** Image uploaded in this edit session, removed again if the edit is cancelled. */
  const freshPath = useRef<string | null>(null);
  const originalPath = useRef<string | null>(null);

  const onFile = async (file?: File | undefined) => {
    if (!file || !draft) return;
    setUploading(true);
    try {
      if (freshPath.current) await removeAdImage(freshPath.current);
      const { url, path, width, height } = await uploadAdImage(file);
      freshPath.current = path;
      setDraft((d) => (d ? { ...d, image_url: url, image_path: path, image_width: width, image_height: height } : d));
      toast({ description: "Image uploaded." });
    } catch (err) {
      toast({ description: (err as Error).message, variant: "destructive" });
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const closeDraft = async () => {
    if (freshPath.current) await removeAdImage(freshPath.current);
    freshPath.current = null;
    setDraft(null);
  };

  const toggleActive = async (ad: Ad) => {
    try {
      await save.mutateAsync({ ...ad, is_active: !ad.is_active });
    } catch (err) {
      toast({ description: (err as Error).message, variant: "destructive" });
    }
  };

  const bySlot = useMemo(() => {
    const map = new Map<string, Ad[]>();
    ads.forEach((a) => map.set(a.slot, [...(map.get(a.slot) ?? []), a]));
    const rank = (a: Ad) => ({ active: 0, scheduled: 1, inactive: 2, expired: 3 })[adStatus(a)];
    map.forEach((list) => list.sort((a, b) => rank(a) - rank(b) || +new Date(b.created_at) - +new Date(a.created_at)));
    return map;
  }, [ads]);

  const openNew = (slot: string) => {
    freshPath.current = null;
    originalPath.current = null;
    setDraft({ ...EMPTY, slot });
  };

  const openEdit = (ad: Ad) => {
    freshPath.current = null;
    originalPath.current = ad.image_path ?? null;
    setDraft({
      id: ad.id,
      name: ad.name,
      slot: ad.slot,
      image_url: ad.image_url ?? "",
      image_path: ad.image_path ?? "",
      image_width: ad.image_width ?? 0,
      image_height: ad.image_height ?? 0,
      link_url: ad.link_url ?? "",
      html: ad.html ?? "",
      is_active: ad.is_active,
      sort_order: ad.sort_order,
      starts_at: toLocalInput(ad.starts_at),
      ends_at: toLocalInput(ad.ends_at),
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft) return;
    if (!draft.name.trim()) { toast({ description: "Enter an ad name.", variant: "destructive" }); return; }
    if (!draft.image_url.trim() && !draft.html.trim())
      { toast({ description: "Upload an image or enter HTML code.", variant: "destructive" }); return; }
    try {
      await save.mutateAsync({
        ...draft,
        starts_at: draft.starts_at ? new Date(draft.starts_at).toISOString() : null,
        ends_at: draft.ends_at ? new Date(draft.ends_at).toISOString() : null,
      });
      // a replaced picture is no longer needed
      if (originalPath.current && originalPath.current !== draft.image_path) await removeAdImage(originalPath.current);
      freshPath.current = null;
      toast({ description: "Ad saved." });
      setDraft(null);
    } catch (err) {
      toast({ description: (err as Error).message, variant: "destructive" });
    }
  };

  const del = async (ad: Ad) => {
    if (!await confirmDialog(`"${ad.name}" Delete permanently?`)) return;
    try {
      await remove.mutateAsync({ id: ad.id, image_path: ad.image_path });
      toast({ description: "Ad deleted." });
    } catch (err) {
      toast({ description: (err as Error).message, variant: "destructive" });
    }
  };

  const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";

  if (!authLoading && !isAdmin) return <div className="p-10 text-center text-muted-foreground">Only administrators can manage ads.</div>;
  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground flex items-center gap-2">
            <Megaphone className="w-6 h-6 text-accent" /> Ads Management
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Manage images and HTML creatives for website ad placements.
          </p>
        </div>
        {can("ads.create") && <Button
          onClick={() => openNew(AD_SLOTS[0].key)}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-accent-foreground text-sm font-semibold hover:bg-accent/90"
        >
          <Plus className="w-4 h-4" /> Add New Ad
        </Button>}
      </div>


      <div className="grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]">
        <nav aria-label="Placements" className="lg:sticky lg:top-20 lg:self-start">
          <p className="mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground">Placements</p>
          <select aria-label="Placement" className={`${field} lg:hidden`} value={report} onChange={(e) => setReport(e.target.value)}>
            {AD_SLOTS.map((slot) => <option key={slot.key} value={slot.key}>{slot.label}</option>)}
          </select>
          <ul className="hidden space-y-1 lg:block">
            {AD_SLOTS.map((slot) => {
              const list = bySlot.get(slot.key) ?? [];
              const live = list.filter((a) => adStatus(a) === "active").length;
              const off = settings[slotOffKey(slot.key)] === "true";
              return <li key={slot.key}><button type="button" onClick={() => setReport(slot.key)} className={`flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${report === slot.key ? "bg-accent text-accent-foreground" : "hover:bg-secondary text-foreground"}`}>
                <span className="min-w-0 truncate font-semibold">{slot.label}</span>
                <span className={`shrink-0 rounded-full px-2 text-[11px] font-bold ${report === slot.key ? "bg-accent-foreground/20" : off ? "bg-muted text-muted-foreground" : "bg-secondary text-accent"}`}>{off ? "Off" : `${live}/${list.length}`}</span>
              </button></li>;
            })}
          </ul>
        </nav>
        <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4">
        <div className="min-w-0">
          <h2 className="text-lg font-extrabold text-foreground">{SLOT_INFO[report]?.label ?? report}</h2>
          <p className="text-xs text-muted-foreground">Recommended size {SLOT_INFO[report]?.size} px</p>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <label className="flex items-center gap-2 text-sm"><Switch aria-label="Placement enabled" checked={settings[slotOffKey(report)] !== "true"} disabled={!can("settings.edit")} onCheckedChange={(v) => toggleSlot(report, v)} />Placement on</label>
          {can("ads.create") && <Button onClick={() => openNew(report)}><Plus className="h-4 w-4" />New ad here</Button>}
        </div>
      </div>
      {(() => {
        const list = bySlot.get(report) ?? [];
        const group = (a: Ad) => { const s = adStatus(a); return s === "active" ? "active" : s === "scheduled" ? "scheduled" : "past"; };
        const count = (t: string) => t === "all" ? list.length : list.filter((a) => group(a) === t).length;
        const shown = tab === "all" ? list : list.filter((a) => group(a) === tab);
        const tone: Record<string, string> = { active: "bg-accent/15 text-accent", scheduled: "bg-secondary text-foreground", expired: "bg-muted text-muted-foreground", inactive: "bg-muted text-muted-foreground" };
        return <div className="rounded-lg border border-border bg-card">
          <div role="tablist" className="flex gap-1 overflow-x-auto border-b border-border p-2">
            {([["all", "All"], ["active", "Live now"], ["scheduled", "Upcoming"], ["past", "Past & stopped"]] as const).map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} type="button" onClick={() => setTab(k)} className={`shrink-0 rounded-md px-3 py-1.5 text-sm font-semibold ${tab === k ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-secondary"}`}>{l} <span className="opacity-70">({count(k)})</span></button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm"><thead className="border-b border-border text-left text-xs text-muted-foreground"><tr><th className="px-4 py-3">Ad</th><th className="px-3">Status</th><th className="hidden px-3 md:table-cell">Run period</th><th className="hidden px-3 sm:table-cell">Size</th><th className="px-4 text-right">Actions</th></tr></thead><tbody className="divide-y divide-border">
              {shown.map((ad) => { const st = adStatus(ad); const p = runPeriod(ad); return <tr key={ad.id}>
                <td className="px-4 py-3"><div className="flex items-center gap-3">{ad.image_url && <img loading="lazy" decoding="async" src={ad.image_url} alt="" className="hidden h-10 w-20 rounded-sm object-contain sm:block" />}<span className="max-w-40 break-words font-semibold sm:max-w-none">{ad.name}</span></div></td>
                <td className="px-3"><span className={`rounded-full px-2 py-0.5 text-xs font-semibold ${tone[st]}`}>{AD_STATUS_LABEL[st]}</span></td>
                <td className="hidden px-3 text-muted-foreground md:table-cell">{st === "scheduled" ? `Starts ${fmtD(p.start)}` : `${fmtD(p.start)} – ${p.ongoing ? "Present" : fmtD(p.end)}`}</td>
                <td className="hidden px-3 text-muted-foreground sm:table-cell">{ad.image_width && ad.image_height ? `${ad.image_width} × ${ad.image_height}` : "HTML"}</td>
                <td className="px-4"><div className="flex justify-end gap-1">
                  <Button variant="ghost" size="icon" aria-label={`Report for ${ad.name}`} title="Report" onClick={() => setReportAd(ad)}><BarChart3 className="h-4 w-4" /></Button>
                  {can("ads.edit") && <><Button variant="ghost" size="icon" title={ad.is_active ? "Stop ad" : "Start ad"} aria-label={ad.is_active ? "Stop ad" : "Start ad"} onClick={() => toggleActive(ad)}><Power className={`h-4 w-4 ${ad.is_active ? "text-accent" : "text-muted-foreground"}`} /></Button><Button variant="outline" size="icon" aria-label={`Edit ${ad.name}`} onClick={() => openEdit(ad)}><Pencil className="h-4 w-4" /></Button></>}
                  {can("ads.delete") && <Button variant="ghost" size="icon" aria-label={`Delete ${ad.name}`} onClick={() => del(ad)}><Trash2 className="h-4 w-4 text-destructive" /></Button>}
                </div></td>
              </tr>; })}
              {isLoading && <tr><td colSpan={5} className="p-4"><div className="h-10 animate-pulse rounded-sm bg-muted" /></td></tr>}
              {!isLoading && !shown.length && <tr><td colSpan={5} className="py-10 text-center text-muted-foreground">No ads here yet.{can("ads.create") && <> <button type="button" className="font-semibold text-accent underline" onClick={() => openNew(report)}>Create one</button></>}</td></tr>}
            </tbody></table>
          </div>
        </div>;
      })()}
      <AdSlotReport key={report} slot={report} label={SLOT_INFO[report]?.label ?? report} ads={bySlot.get(report) ?? []} open inline onOpenChange={() => {}} />
        </div>
      </div>

      <Sheet open={!!draft} onOpenChange={(o) => { if (!o) void closeDraft(); }}>
        <SheetContent side="right" className="w-full overflow-y-auto sm:max-w-xl">
      {draft && (
        <section aria-label="Creative editor">
          <form
            onSubmit={submit}
            className="w-full space-y-4"
          >
            <SheetHeader>
              <SheetTitle>{draft.id ? "Edit Ad" : "Add New Ad"}</SheetTitle>
              <SheetDescription>{SLOT_INFO[draft.slot]?.label ?? draft.slot}</SheetDescription>
            </SheetHeader>


            <label className="block space-y-1">
              <span className="text-xs font-bold text-foreground">Name</span>
              <input
                className={field}
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="e.g. Bank Banner"
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-foreground">Placement</span>
              <select
                className={field}
                value={draft.slot}
                onChange={(e) => setDraft({ ...draft, slot: e.target.value })}
              >
                {AD_SLOTS.map((s) => (
                  <option key={s.key} value={s.key}>
                    {s.label}
                  </option>
                ))}
              </select>
            </label>

            <div className="space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="text-xs font-bold text-foreground">Ad Image</span>
                <span className="text-[11px] text-muted-foreground">Recommended: {SLOT_INFO[draft.slot]?.size} px · Up to 5 MB</span>
              </div>
              <div
                className="grid w-full place-items-center overflow-hidden rounded-lg border border-dashed border-border bg-secondary"
                style={{ aspectRatio: SLOT_INFO[draft.slot]?.aspect, maxHeight: 260 }}
              >
                {draft.image_url ? (
                  <img loading="lazy" decoding="async" src={draft.image_url} alt="Preview" className="h-full w-full object-contain" />
                ) : (
                  <span className="flex flex-col items-center gap-1 p-3 text-xs text-muted-foreground">
                    <ImageIcon className="h-5 w-5" /> No image
                  </span>
                )}
              </div>
              <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => onFile(e.target.files?.[0])} />
              <div className="flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="outline"
                  disabled={uploading}
                  onClick={() => fileRef.current?.click()}
                  className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary disabled:opacity-60"
                >
                  {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                  {draft.image_url ? "Replace Image" : "Upload Image"}
                </Button>
                {draft.image_url && (
                  <Button
                    type="button"
                    variant="outline"
                    onClick={() => setDraft({ ...draft, image_url: "", image_path: "", image_width: 0, image_height: 0 })}
                    className="inline-flex items-center gap-2 rounded-lg border border-destructive/40 px-3 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10"
                  >
                    <Trash2 className="h-4 w-4" /> Remove
                  </Button>
                )}
              </div>
            </div>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-foreground">Destination URL</span>
              <input
                className={field}
                value={draft.link_url}
                onChange={(e) => setDraft({ ...draft, link_url: e.target.value })}
                placeholder="https://..."
              />
            </label>

            <label className="block space-y-1">
              <span className="text-xs font-bold text-foreground">Or Ad Code (HTML)</span>
              <textarea
                className={`${field} font-mono text-xs min-h-[90px]`}
                value={draft.html}
                onChange={(e) => setDraft({ ...draft, html: e.target.value })}
                placeholder="Sanitized HTML or iframe (scripts are removed)"
              />
            </label>

            <div className="grid grid-cols-2 gap-3">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-foreground">Start Date</span>
                <input
                  type="datetime-local"
                  className={field}
                  value={draft.starts_at}
                  onChange={(e) => setDraft({ ...draft, starts_at: e.target.value })}
                />
              </label>
              <label className="block space-y-1">
                <span className="text-xs font-bold text-foreground">End Date</span>
                <input
                  type="datetime-local"
                  className={field}
                  value={draft.ends_at}
                  onChange={(e) => setDraft({ ...draft, ends_at: e.target.value })}
                />
              </label>
            </div>

            <div className="grid grid-cols-2 gap-3 items-end">
              <label className="block space-y-1">
                <span className="text-xs font-bold text-foreground">Order</span>
                <input
                  type="number"
                  className={field}
                  value={draft.sort_order}
                  onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })}
                />
              </label>
              <label className="flex items-center gap-2 pb-2">
                <input
                  type="checkbox"
                  checked={draft.is_active}
                  onChange={(e) => setDraft({ ...draft, is_active: e.target.checked })}
                  className="w-4 h-4 accent-[hsl(var(--accent))]"
                />
                <span className="text-sm font-semibold text-foreground">Active</span>
              </label>
            </div>

            <div className="flex gap-2 pt-2">
              <Button
                type="submit"
                disabled={save.isPending}
                className="flex-1 px-4 py-2.5 rounded-lg bg-accent text-accent-foreground text-sm font-bold disabled:opacity-60"
              >
                {save.isPending ? "Saving…" : "Save Changes"}
              </Button>
              <Button
                type="button"
                variant="outline"
                onClick={closeDraft}
                className="px-4 py-2.5 rounded-lg border border-border text-sm font-semibold text-foreground"
              >
                Cancel
              </Button>
            </div>
          </form>
        </section>
      )}
        </SheetContent>
      </Sheet>
      {reportAd && <AdSlotReport key={reportAd.id} slot={reportAd.slot} label={reportAd.name} ads={[reportAd]} open onOpenChange={(o) => { if (!o) setReportAd(null); }} />}
    </div>
  );
};

export default AdminAds;
