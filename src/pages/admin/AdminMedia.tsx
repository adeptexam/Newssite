import { confirmDialog } from "@/components/ConfirmDialog";
import { useRef, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Copy, FileText, ImagePlus, Loader2, Trash2, Grid2X2, List, X, Save, ExternalLink } from "lucide-react";
import { kindOf, uploadMedia } from "@/lib/mediaUpload";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

const field = "w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-accent";
const AdminMedia = () => {
  const { user } = useAuth();
  const qc = useQueryClient();
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [q, setQ] = useState("");
  const [kind, setKind] = useState("all");
  const [month, setMonth] = useState("all");
  const [view, setView] = useState("grid");
  const [selected, setSelected] = useState<string | null>(null);
  const [alt, setAlt] = useState("");
  const [credit, setCredit] = useState("");
  const { data = [], isLoading, error } = useQuery({
    queryKey: ["admin", "media"],
    queryFn: async () => {
      const { data, error } = await supabase.from("media_assets").select("*").order("created_at", { ascending: false }).limit(500);
      if (error) throw error;
      return data ?? [];
    },
  });
  const current = data.find((m) => m.id === selected);
  const months = [...new Set(data.map((m) => m.created_at.slice(0, 7)))];
  const shown = data.filter((m) => (kind === "all" || kindOf(m.mime_type) === kind) && (month === "all" || m.created_at.startsWith(month)) && (!q || `${m.filename} ${m.alt_text} ${m.credit}`.toLowerCase().includes(q.toLowerCase())));
  const upload = async (files: FileList | null) => {
    if (!files?.length || !user) return;
    setBusy(true);
    try {
      for (const file of Array.from(files)) await uploadMedia(file, user.id);
      toast.success("Upload complete.");
      await qc.invalidateQueries({ queryKey: ["admin", "media"] });
    } catch (e) { toast.error((e as Error).message || "Upload failed."); }
    finally { setBusy(false); if (input.current) input.current.value = ""; }
  };
  const save = async () => {
    if (!current) return;
    setBusy(true);
    const { error } = await supabase.from("media_assets").update({ alt_text: alt, credit }).eq("id", current.id);
    setBusy(false);
    if (error) { toast.error("Unable to save attachment details."); return; }
    await qc.invalidateQueries({ queryKey: ["admin", "media"] });
    toast.success("Attachment details saved.");
  };
  const remove = async () => {
    if (!current || !await confirmDialog("Delete this attachment permanently? Stories using it may lose their media.", { destructive: true })) return;
    const { error } = await supabase.from("media_assets").delete().eq("id", current.id);
    if (error) { toast.error("Unable to remove attachment."); return; }
    if (current.file_path) await supabase.storage.from("site-assets").remove([current.file_path]);
    setSelected(null);
    await qc.invalidateQueries({ queryKey: ["admin", "media"] });
    toast.success("Attachment deleted.");
  };
  const preview = (m: typeof data[number], large = false) => kindOf(m.mime_type) === "image" ? <img src={m.file_url} alt={m.alt_text ?? ""} loading="lazy" className={large ? "max-h-72 w-full object-contain" : "aspect-[4/3] w-full object-cover"} /> : kindOf(m.mime_type) === "video" && large ? <video src={m.file_url} controls preload="metadata" className="max-h-72 w-full" /> : <div className="grid aspect-[4/3] place-items-center bg-muted"><FileText className="h-8 w-8 text-muted-foreground" /></div>;
  return <div className="space-y-5">
    <header className="flex flex-wrap items-center justify-between gap-3"><h1 className="text-2xl font-extrabold">Media Library</h1><input ref={input} type="file" accept="image/*,video/mp4,video/webm,video/quicktime,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.csv" multiple hidden onChange={(e) => upload(e.target.files)} /><Button onClick={() => input.current?.click()} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ImagePlus className="h-4 w-4" />}Upload</Button></header>
    <div className="flex flex-wrap gap-2 border-y border-border py-3">
      <select aria-label="Media type" value={kind} onChange={(e) => setKind(e.target.value)} className={`${field} !w-auto`}><option value="all">All Types</option><option value="image">Images</option><option value="video">Videos</option><option value="file">Documents</option></select>
      <select aria-label="Upload month" value={month} onChange={(e) => setMonth(e.target.value)} className={`${field} !w-auto`}><option value="all">All Dates</option>{months.map((m) => <option key={m} value={m}>{new Date(`${m}-01`).toLocaleDateString("en-GB", { month: "long", year: "numeric" })}</option>)}</select>
      <input aria-label="Search media" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search media…" className={`${field} flex-1 basis-40`} />
      <Button variant={view === "grid" ? "secondary" : "ghost"} size="icon" aria-label="Grid view" aria-pressed={view === "grid"} onClick={() => setView("grid")}><Grid2X2 className="h-4 w-4" /></Button><Button variant={view === "list" ? "secondary" : "ghost"} size="icon" aria-label="List view" aria-pressed={view === "list"} onClick={() => setView("list")}><List className="h-4 w-4" /></Button>
    </div>
    <p className="text-xs text-muted-foreground">{shown.length} of {data.length} attachments{data.length === 500 ? " · Latest 500 shown" : ""}</p>
    {error && <p role="alert" className="text-destructive">Media could not be loaded.</p>}
    <div className={`grid gap-6 ${current ? "xl:grid-cols-[minmax(0,1fr)_320px]" : ""}`}>
      <div className="min-w-0">{isLoading && <div className="h-64 animate-pulse bg-muted" />}{!isLoading && !shown.length && <p className="py-12 text-center text-muted-foreground">No media found.</p>}
        <div className={view === "grid" ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" : "divide-y divide-border"}>{shown.map((m) => <Button key={m.id} variant="ghost" aria-label={`Details for ${m.filename}`} onClick={() => { setSelected(m.id); setAlt(m.alt_text ?? ""); setCredit(m.credit ?? ""); }} className={`h-auto overflow-hidden whitespace-normal p-0 text-left ${view === "grid" ? "block border border-border" : "flex w-full justify-start gap-4 rounded-none py-3"} ${selected === m.id ? "ring-2 ring-accent" : ""}`}><div className={view === "list" ? "w-16 shrink-0" : ""}>{preview(m)}</div><div className="min-w-0 p-2"><p className="truncate text-xs font-semibold">{m.filename || "Untitled"}</p><p className="text-xs text-muted-foreground">{kindOf(m.mime_type)} · {new Date(m.created_at).toLocaleDateString("en-GB")}</p></div></Button>)}</div>
      </div>
      {current && <aside className="order-first space-y-4 border-b border-border pb-5 xl:order-last xl:sticky xl:top-24 xl:self-start xl:border-b-0 xl:border-l xl:pl-5" aria-label="Attachment details"><div className="flex items-center justify-between"><h2 className="font-bold">Attachment Details</h2><Button variant="ghost" size="icon" aria-label="Close details" onClick={() => setSelected(null)}><X className="h-4 w-4" /></Button></div>{preview(current, true)}<p className="break-all text-sm font-semibold">{current.filename}</p><p className="text-xs text-muted-foreground">{current.mime_type} · {new Date(current.created_at).toLocaleString("en-GB")}</p><label className="block space-y-1 text-xs font-semibold">Alternative Text<input className={field} value={alt} onChange={(e) => setAlt(e.target.value)} /></label><label className="block space-y-1 text-xs font-semibold">Credit<input className={field} value={credit} onChange={(e) => setCredit(e.target.value)} /></label><div className="flex flex-wrap gap-2"><Button size="sm" disabled={busy} onClick={save}><Save className="h-4 w-4" />Save Details</Button><Button size="sm" variant="outline" onClick={async () => { try { await navigator.clipboard.writeText(current.file_url); toast.success("URL copied."); } catch { toast.error("Unable to copy URL."); } }}><Copy className="h-4 w-4" />URL</Button><Button asChild variant="outline" size="sm"><a href={current.file_url} target="_blank" rel="noopener noreferrer"><ExternalLink className="h-4 w-4" />Open</a></Button>{<Button variant="ghost" size="sm" onClick={remove}><Trash2 className="h-4 w-4 text-destructive" />Delete</Button>}</div></aside>}
    </div>
  </div>;
};
export default AdminMedia;
