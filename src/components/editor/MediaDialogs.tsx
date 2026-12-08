import { useEffect, useMemo, useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, FileText, Film, Loader2, Search, UploadCloud } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { kindOf, MEDIA_LIMITS, uploadMedia, type MediaItem, type MediaKind } from "@/lib/mediaUpload";

/* ---------- Promise-based openers used by the editor ---------- */
type PickOpts = { kind: MediaKind; multiple?: boolean | undefined; title?: string | undefined; button?: string | undefined };
type Field = { name: string; label: string; type?: "text" | "url" | "number" | "select" | "checkbox" | undefined; value?: string | undefined; placeholder?: string | undefined; options?: [string, string][] | undefined; required?: boolean | undefined; help?: string | undefined };
type FormOpts = { title: string; description?: string | undefined; fields: Field[]; submit?: string | undefined };

let openPick: ((o: PickOpts, done: (r: MediaItem[] | null) => void) => void) | null = null;
let openForm: ((o: FormOpts, done: (r: Record<string, string> | null) => void) => void) | null = null;

export const pickMedia = (o: PickOpts) => new Promise<MediaItem[] | null>((res) => (openPick ? openPick(o, res) : res(null)));
export const askForm = (o: FormOpts) => new Promise<Record<string, string> | null>((res) => (openForm ? openForm(o, res) : res(null)));

const input = "h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/30";

/* ---------- WordPress-style media modal ---------- */
export function MediaLibraryDialog({ open, opts, onDone }: { open: boolean; opts: PickOpts; onDone: (r: MediaItem[] | null) => void }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const file = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"library" | "upload" | "url">("library");
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<MediaItem[]>([]);
  const [busy, setBusy] = useState(false);
  const [drag, setDrag] = useState(false);
  const [url, setUrl] = useState({ url: "", alt: "", caption: "", name: "" });
  const limit = MEDIA_LIMITS[opts.kind];

  useEffect(() => { if (open) { setTab("library"); setSel([]); setQ(""); setUrl({ url: "", alt: "", caption: "", name: "" }); } }, [open]);

  const { data = [], isLoading } = useQuery({
    queryKey: ["admin", "media"], enabled: open,
    queryFn: async () => {
      const { data, error } = await supabase.from("media_assets").select("*").order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      return data ?? [];
    },
  });
  const items = useMemo(() => data
    .filter((m) => opts.kind === "file" || kindOf(m.mime_type) === opts.kind)
    .filter((m) => !q || `${m.filename} ${m.alt_text} ${m.credit}`.toLowerCase().includes(q.toLowerCase())), [data, opts.kind, q]);

  const toggle = (m: MediaItem) => setSel((s) => s.some((x) => x.url === m.url) ? s.filter((x) => x.url !== m.url) : opts.multiple ? [...s, m] : [m]);
  const active = sel[sel.length - 1];
  const patchActive = (p: Partial<MediaItem>) => setSel((s) => s.map((x) => (x === active ? { ...x, ...p } : x)));

  const upload = async (files: FileList | null) => {
    if (!files?.length || !user) return;
    setBusy(true);
    const added: MediaItem[] = [];
    for (const f of opts.multiple ? Array.from(files) : Array.from(files).slice(0, 1)) {
      try { added.push(await uploadMedia(f, user.id, opts.kind === "file" ? undefined : opts.kind)); }
      catch (e) { toast.error((e as Error).message || "Upload failed."); }
    }
    setBusy(false);
    if (file.current) file.current.value = "";
    if (!added.length) return;
    toast.success(`${added.length} file${added.length > 1 ? "s" : ""} uploaded.`);
    await qc.invalidateQueries({ queryKey: ["admin", "media"] });
    setSel((s) => (opts.multiple ? [...s, ...added] : added.slice(0, 1)));
    setTab("library");
  };

  const insertUrl = () => {
    if (!/^https?:\/\//i.test(url.url.trim())) { toast.error("Enter a full link starting with https://"); return; }
    onDone([{ url: url.url.trim(), alt: url.alt, caption: url.caption, name: url.name || url.url.split("/").pop() || "file", mime: "" }]);
  };

  const Thumb = ({ m }: { m: (typeof data)[number] }) => {
    const k = kindOf(m.mime_type);
    if (k === "image") return <img src={m.file_url} alt={m.alt_text ?? ""} loading="lazy" className="h-full w-full object-cover" />;
    return <div className="grid h-full w-full place-items-center bg-secondary text-muted-foreground">{k === "video" ? <Film className="h-8 w-8" /> : <FileText className="h-8 w-8" />}<span className="line-clamp-1 px-1 text-[10px]">{m.filename}</span></div>;
  };

  const tabs = [["library", "Media Library"], ["upload", "Upload Files"], ["url", "Insert from URL"]] as const;

  return (
    <Dialog open={open} onOpenChange={(o) => !o && onDone(null)}>
      <DialogContent className="flex h-[92vh] max-w-6xl flex-col gap-0 p-0 sm:h-[85vh]">
        <DialogHeader className="border-b border-border px-5 py-4">
          <DialogTitle>{opts.title ?? (opts.kind === "image" ? "Add Media" : opts.kind === "video" ? "Add Video" : "Add File")}</DialogTitle>
          <DialogDescription className="sr-only">Choose from the media library, upload a new file, or insert from a link.</DialogDescription>
          <div className="flex gap-1 pt-2" role="tablist">
            {tabs.map(([k, l]) => (
              <button key={k} role="tab" aria-selected={tab === k} onClick={() => setTab(k)} type="button"
                className={`rounded-t-md border-b-2 px-3 py-1.5 text-sm font-semibold ${tab === k ? "border-accent text-accent" : "border-transparent text-muted-foreground hover:text-foreground"}`}>{l}</button>
            ))}
          </div>
        </DialogHeader>

        <input ref={file} type="file" hidden accept={limit.accept} multiple={opts.multiple} onChange={(e) => upload(e.target.files)} />

        {tab === "upload" && (
          <div className="flex flex-1 items-center justify-center p-6"
            onDragOver={(e) => { e.preventDefault(); setDrag(true); }} onDragLeave={() => setDrag(false)}
            onDrop={(e) => { e.preventDefault(); setDrag(false); upload(e.dataTransfer.files); }}>
            <div className={`flex w-full max-w-xl flex-col items-center gap-3 rounded-xl border-2 border-dashed p-10 text-center ${drag ? "border-accent bg-accent/5" : "border-border"}`}>
              {busy ? <Loader2 className="h-10 w-10 animate-spin text-accent" /> : <UploadCloud className="h-10 w-10 text-muted-foreground" />}
              <p className="text-lg font-semibold">Drop files to upload</p>
              <p className="text-sm text-muted-foreground">or</p>
              <Button type="button" onClick={() => file.current?.click()} disabled={busy}>Select Files</Button>
              <p className="text-xs text-muted-foreground">{limit.label}</p>
            </div>
          </div>
        )}

        {tab === "url" && (
          <div className="mx-auto w-full max-w-xl flex-1 space-y-3 overflow-y-auto p-6">
            <label className="block text-sm font-medium">Link<input autoFocus className={`${input} mt-1`} value={url.url} onChange={(e) => setUrl({ ...url, url: e.target.value })} placeholder="https://" /></label>
            {opts.kind === "image" && url.url && <img src={url.url} alt="" className="max-h-56 rounded-md border border-border object-contain" />}
            {opts.kind === "file" && <label className="block text-sm font-medium">File Name<input className={`${input} mt-1`} value={url.name} onChange={(e) => setUrl({ ...url, name: e.target.value })} /></label>}
            {opts.kind !== "file" && <label className="block text-sm font-medium">Alternative Text<input className={`${input} mt-1`} value={url.alt} onChange={(e) => setUrl({ ...url, alt: e.target.value })} /></label>}
            {opts.kind !== "file" && <label className="block text-sm font-medium">Caption<input className={`${input} mt-1`} value={url.caption} onChange={(e) => setUrl({ ...url, caption: e.target.value })} /></label>}
          </div>
        )}

        {tab === "library" && (
          <div className="flex min-h-0 flex-1 flex-col md:flex-row">
            <div className="flex min-h-0 flex-1 flex-col">
              <div className="flex flex-wrap items-center gap-2 border-b border-border px-4 py-2">
                <div className="relative flex-1 sm:max-w-xs">
                  <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" />
                  <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search media…" className={`${input} pl-8`} />
                </div>
                <Button type="button" size="sm" variant="outline" onClick={() => file.current?.click()} disabled={busy}>
                  {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <UploadCloud className="h-4 w-4" />} Upload
                </Button>
                <span className="text-xs text-muted-foreground">{items.length} items</span>
              </div>
              <div className="min-h-0 flex-1 overflow-y-auto p-4">
                {isLoading && <div className="h-40 animate-pulse rounded-lg bg-muted" />}
                {!isLoading && !items.length && (
                  <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground">
                    No matching media yet.
                    <Button type="button" size="sm" onClick={() => setTab("upload")}>Upload Files</Button>
                  </div>
                )}
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
                  {items.map((m) => {
                    const on = sel.some((x) => x.url === m.file_url);
                    return (
                      <button key={m.id} type="button" title={m.filename ?? ""} aria-pressed={on}
                        onClick={() => toggle({ id: m.id, url: m.file_url, name: m.filename ?? "file", mime: m.mime_type ?? "", alt: m.alt_text ?? "", caption: m.credit ?? "" })}
                        className={`relative aspect-square overflow-hidden rounded-md border-2 bg-muted ${on ? "border-accent ring-2 ring-accent/40" : "border-transparent hover:border-border"}`}>
                        <Thumb m={m} />
                        {on && <span className="absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-sm bg-accent text-accent-foreground"><Check className="h-3.5 w-3.5" /></span>}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
            {active && (
              <aside className="max-h-64 shrink-0 space-y-2 overflow-y-auto border-t border-border bg-secondary/40 p-4 text-sm md:max-h-none md:w-72 md:border-l md:border-t-0">
                <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">Attachment Details</p>
                {kindOf(active.mime) === "image" && <img src={active.url} alt="" className="max-h-40 w-full rounded-sm border border-border object-contain" />}
                <p className="break-all text-xs font-semibold">{active.name}</p>
                {opts.kind !== "file" ? (
                  <>
                    <label className="block text-xs font-medium">Alternative Text<input className={`${input} mt-1`} value={active.alt ?? ""} onChange={(e) => patchActive({ alt: e.target.value })} /></label>
                    <label className="block text-xs font-medium">Caption<input className={`${input} mt-1`} value={active.caption ?? ""} onChange={(e) => patchActive({ caption: e.target.value })} /></label>
                  </>
                ) : (
                  <label className="block text-xs font-medium">Display Name<input className={`${input} mt-1`} value={active.name} onChange={(e) => patchActive({ name: e.target.value })} /></label>
                )}
              </aside>
            )}
          </div>
        )}

        <DialogFooter className="flex-row items-center justify-between gap-2 border-t border-border px-5 py-3 sm:justify-between">
          <span className="text-xs text-muted-foreground">{tab === "library" && sel.length ? `${sel.length} selected` : ""}</span>
          <div className="flex gap-2">
            <Button type="button" variant="outline" onClick={() => onDone(null)}>Cancel</Button>
            {tab === "url"
              ? <Button type="button" onClick={insertUrl}>{opts.button ?? "Insert"}</Button>
              : <Button type="button" disabled={!sel.length} onClick={() => onDone(sel)}>{opts.button ?? (opts.multiple ? "Insert Selected" : "Insert")}</Button>}
          </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

/* ---------- Generic form dialog replacing browser prompts ---------- */
function FormDialog({ opts, onDone }: { opts: FormOpts | null; onDone: (r: Record<string, string> | null) => void }) {
  const [vals, setVals] = useState<Record<string, string>>({});
  useEffect(() => { if (opts) setVals(Object.fromEntries(opts.fields.map((f) => [f.name, f.value ?? ""]))); }, [opts]);
  if (!opts) return null;
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const miss = opts.fields.find((f) => f.required && !vals[f.name]?.trim());
    if (miss) { toast.error(`${miss.label} is required.`); return; }
    onDone(vals);
  };
  return (
    <Dialog open onOpenChange={(o) => !o && onDone(null)}>
      <DialogContent className="max-w-md">
        <form onSubmit={submit} className="space-y-4">
          <DialogHeader>
            <DialogTitle>{opts.title}</DialogTitle>
            <DialogDescription className={opts.description ? "" : "sr-only"}>{opts.description ?? opts.title}</DialogDescription>
          </DialogHeader>
          {opts.fields.map((f, i) => f.type === "checkbox" ? (
            <label key={f.name} className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={vals[f.name] === "1"} onChange={(e) => setVals({ ...vals, [f.name]: e.target.checked ? "1" : "" })} /> {f.label}
            </label>
          ) : (
            <label key={f.name} className="block text-sm font-medium">
              {f.label}
              {f.type === "select" ? (
                <select className={`${input} mt-1`} value={vals[f.name] ?? ""} onChange={(e) => setVals({ ...vals, [f.name]: e.target.value })}>
                  {f.options?.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              ) : (
                <input autoFocus={i === 0} type={f.type === "number" ? "number" : "text"} inputMode={f.type === "url" ? "url" : undefined}
                  className={`${input} mt-1`} placeholder={f.placeholder} value={vals[f.name] ?? ""} onChange={(e) => setVals({ ...vals, [f.name]: e.target.value })} />
              )}
              {f.help && <span className="mt-1 block text-xs font-normal text-muted-foreground">{f.help}</span>}
            </label>
          ))}
          <DialogFooter className="gap-2">
            <Button type="button" variant="outline" onClick={() => onDone(null)}>Cancel</Button>
            <Button type="submit">{opts.submit ?? "Insert"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

/** Mount once inside the editor; powers pickMedia() and askForm(). */
export function EditorDialogHost() {
  const [pick, setPick] = useState<{ o: PickOpts; done: (r: MediaItem[] | null) => void } | null>(null);
  const [form, setForm] = useState<{ o: FormOpts; done: (r: Record<string, string> | null) => void } | null>(null);
  useEffect(() => {
    openPick = (o, done) => setPick({ o, done });
    openForm = (o, done) => setForm({ o, done });
    return () => { openPick = null; openForm = null; };
  }, []);
  return (
    <>
      <MediaLibraryDialog open={!!pick} opts={pick?.o ?? { kind: "image" }} onDone={(r) => { pick?.done(r); setPick(null); }} />
      <FormDialog opts={form?.o ?? null} onDone={(r) => { form?.done(r); setForm(null); }} />
    </>
  );
}
