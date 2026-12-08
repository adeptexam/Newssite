import { useEffect, useRef, useState } from "react";
import { loadStagedFont, saveStagedFont } from "@/lib/stagedFont";
import { Eye, FileUp, Loader2, Lock, Pencil, RefreshCw, Trash2, Upload, X } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { confirmDialog } from "@/components/ConfirmDialog";
import {
  FONT_EXT_FORMAT, FONT_FORMAT_LABEL, FONT_MIME, MAX_FONT_BYTES, SYSTEM_FONTS, cleanFontName, fontFileUrl, fontStack,
  formatBytes, parseCustomFonts, type CustomFont,
} from "@/lib/customFonts";

const SAMPLE = "नेपाली समाचार: सत्य, तथ्य र निष्पक्ष";
const th = "px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground";
const td = "px-3 py-3 align-middle";
const iconBtn = "inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40";
const fmtDate = (s?: string | undefined) => (s ? new Date(s).toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : "—");

async function storeFont(file: File) {
  const ext = (file.name.split(".").pop() || "").toLowerCase();
  const format = FONT_EXT_FORMAT[ext];
  if (!format) throw new Error("Use a .woff2, .woff, .ttf or .otf font file.");
  if (file.size > MAX_FONT_BYTES) throw new Error("Font file must be no larger than 8 MB.");
  const path = `fonts/${crypto.randomUUID()}.${ext}`;
  const { error } = await supabase.storage.from("site-assets").upload(path, file, { cacheControl: "31536000", ...(FONT_MIME[ext] ? { contentType: FONT_MIME[ext] } : {}) });
  if (error) throw error;
  return { path, format, size: file.size };
}

/** Settings → Fonts: built-in news fonts plus uploaded Unicode fonts (WOFF2, WOFF, TTF, OTF) for the post editor. */
export default function FontsPanel({ value, onChange }: { value: string; onChange: (v: string) => void }) {
  const fonts = parseCustomFonts(value);
  const [name, setName] = useState("");
  const [staged, setStaged] = useState<File | null>(null);
  const [busy, setBusy] = useState<string | null>(null);
  const restored = useRef(false);
  useEffect(() => { void loadStagedFont().then((v) => { if (v?.file) { setStaged(v.file); setName(v.name); } restored.current = true; }); }, []);
  useEffect(() => { if (restored.current) void saveStagedFont(staged ? { file: staged, name } : null); }, [staged, name]);
  const [preview, setPreview] = useState<{ name: string; stack: string } | null>(null);
  const [text, setText] = useState(SAMPLE);
  const [editing, setEditing] = useState<{ old: string; name: string } | null>(null);
  const replaceRef = useRef<HTMLInputElement>(null);
  const replaceTarget = useRef<string>("");

  const save = (next: CustomFont[]) => onChange(JSON.stringify(next));
  const taken = (n: string, except?: string | undefined) =>
    [...SYSTEM_FONTS.map((f) => f.name), ...fonts.map((f) => f.name)].some((x) => x !== except && x.toLowerCase() === n.toLowerCase());

  const stage = (file?: File | undefined) => {
    if (!file) return;
    const ext = (file.name.split(".").pop() || "").toLowerCase();
    if (!FONT_EXT_FORMAT[ext]) { toast.error("Use a .woff2, .woff, .ttf or .otf font file."); return; }
    if (file.size > MAX_FONT_BYTES) { toast.error("Font file must be no larger than 8 MB."); return; }
    setStaged(file);
    setName(cleanFontName(file.name.replace(/\.[^.]+$/, "")));
  };

  const upload = async (file?: File | null | undefined) => {
    if (!file) return;
    const fontName = cleanFontName(name.trim() || file.name.replace(/\.[^.]+$/, ""));
    if (!fontName) { toast.error("Enter a font name."); return; }
    if (taken(fontName)) { toast.error("A font with this name already exists."); return; }
    setBusy("upload");
    try {
      const { path, format, size } = await storeFont(file);
      const now = new Date().toISOString();
      save([...fonts, { id: crypto.randomUUID(), name: fontName, path, format, size, version: 1, uploadedAt: now, updatedAt: now, url: fontFileUrl(path, 1) }]);
      setName("");
      setStaged(null);
      toast.success(`"${fontName}" added. Click Save Changes to make it available in the editor.`);
    } catch (e) { toast.error((e as Error).message || "Font upload failed."); }
    finally { setBusy(null); }
  };
  const stagedExt = (staged?.name.split(".").pop() || "").toLowerCase();

  const replace = async (file?: File | undefined) => {
    const target = fonts.find((f) => f.name === replaceTarget.current);
    if (!file || !target) return;
    setBusy(target.name);
    try {
      const { path, format, size } = await storeFont(file);
      const version = (target.version ?? 1) + 1;
      save(fonts.map((f) => (f.name === target.name ? { ...f, path, format, size, version, updatedAt: new Date().toISOString(), url: fontFileUrl(path, version) } : f)));
      toast.success(`"${target.name}" replaced. Click Save Changes — readers get the new file right away.`);
    } catch (e) { toast.error((e as Error).message || "Font replacement failed."); }
    finally { setBusy(null); }
  };

  const rename = () => {
    if (!editing) return;
    const n = cleanFontName(editing.name);
    if (!n) { toast.error("Enter a font name."); return; }
    if (taken(n, editing.old)) { toast.error("A font with this name already exists."); return; }
    save(fonts.map((f) => (f.name === editing.old ? { ...f, name: n, updatedAt: new Date().toISOString() } : f)));
    setEditing(null);
    toast.success("Font renamed. Text already styled with the old name falls back to the default font.");
  };

  const remove = async (f: CustomFont) => {
    if (!(await confirmDialog(`"${f.name}" will no longer appear in the editor. Stories that used it will show the default font.`, { title: "Delete font?", confirmLabel: "Delete" }))) return;
    save(fonts.filter((x) => x.name !== f.name));
  };

  const rows = [
    ...SYSTEM_FONTS.map((f) => ({ key: f.name, name: f.name, stack: f.stack, note: f.role, format: "System", size: "Bundled", date: "Built-in", custom: null as CustomFont | null })),
    ...fonts.map((f) => ({ key: f.name, name: f.name, stack: fontStack(f.name), note: f.version && f.version > 1 ? `Version ${f.version}` : "Uploaded font", format: FONT_FORMAT_LABEL[f.format] ?? f.format.toUpperCase(), size: formatBytes(f.size), date: fmtDate(f.uploadedAt), custom: f })),
  ];

  return (
    <div className="space-y-5">
      <div>
        <p className="font-semibold text-foreground">Fonts</p>
        <p className="text-sm text-muted-foreground">
          Upload Unicode fonts in WOFF2 (recommended), WOFF, TTF or OTF format, up to 8 MB. They appear in the post editor's Font list. Readers download a font only when a story uses it, then keep it cached for a year; replacing a font gives it a new address so everyone gets the update. Legacy Preeti fonts (ARAP, Ganess) are not Unicode and show broken Nepali text.
        </p>
      </div>

      <div
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); stage(e.dataTransfer.files?.[0]); }}
        className="space-y-3 rounded-lg border border-dashed border-border bg-secondary/40 p-3">
        {!staged ? (
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <label className="inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary">
              <FileUp className="h-4 w-4" /> Choose font file
              <input type="file" accept=".woff2,.woff,.ttf,.otf" aria-label="Choose font file" className="sr-only" onChange={(e) => { stage(e.target.files?.[0]); e.target.value = ""; }} />
            </label>
            <span className="text-xs text-muted-foreground">or drop a file here · .woff2 · .woff · .ttf · .otf · max 8 MB</span>
          </div>
        ) : (
          <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
            <div className="flex min-w-0 flex-1 items-center gap-3 rounded-lg border lg:min-w-[280px] border-border bg-background px-3 py-2" data-testid="staged-font">
              <FileUp className="h-5 w-5 shrink-0 text-accent" />
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground" title={staged.name}>{staged.name}</p>
                <p className="text-xs text-muted-foreground">{FONT_FORMAT_LABEL[FONT_EXT_FORMAT[stagedExt] ?? ""] ?? stagedExt.toUpperCase()} · {formatBytes(staged.size)}</p>
              </div>
              <button type="button" onClick={() => { setStaged(null); setName(""); }} disabled={busy === "upload"} className={`${iconBtn} ml-auto`} aria-label="Remove selected file" title="Remove selected file"><X className="h-4 w-4" /></button>
            </div>
            <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Font name" aria-label="Font name"
              className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent lg:max-w-xs" />
            <button type="button" onClick={() => void upload(staged)} disabled={!!busy}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-foreground hover:bg-accent/90 disabled:opacity-60">
              {busy === "upload" ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} {busy === "upload" ? "Uploading…" : "Upload Font"}
            </button>
          </div>
        )}
      </div>

      <input ref={replaceRef} type="file" accept=".woff2,.woff,.ttf,.otf" className="sr-only" onChange={(e) => { void replace(e.target.files?.[0]); e.target.value = ""; }} />

      <div className="overflow-x-auto rounded-lg border border-border">
        <table className="w-full min-w-[720px] text-sm">
          <thead className="bg-secondary/60">
            <tr><th className={`${th} w-12`}>SN</th><th className={th}>Font Name</th><th className={th}>Preview</th><th className={th}>Type</th><th className={th}>Size</th><th className={th}>Uploaded</th><th className={`${th} text-right`}>Actions</th></tr>
          </thead>
          <tbody className="divide-y divide-border">
            {rows.map((r, i) => (
              <tr key={r.key} className="hover:bg-secondary/30">
                <td className={`${td} tabular-nums text-muted-foreground`}>{String(i + 1).padStart(2, "0")}</td>
                <td className={td}>
                  {editing?.old === r.name ? (
                    <form className="flex gap-1.5" onSubmit={(e) => { e.preventDefault(); rename(); }}>
                      <input autoFocus value={editing.name} onChange={(e) => setEditing({ ...editing, name: e.target.value })} aria-label="New font name"
                        className="w-40 rounded-md border border-border bg-background px-2 py-1 text-sm outline-hidden focus:border-accent" />
                      <button type="submit" className="rounded-md bg-accent px-2 text-xs font-bold text-accent-foreground">Save</button>
                      <button type="button" onClick={() => setEditing(null)} className="rounded-md border border-border px-2 text-xs">Cancel</button>
                    </form>
                  ) : (
                    <><p className="font-semibold text-foreground">{r.name}</p><p className="text-xs text-muted-foreground">{r.note}</p></>
                  )}
                </td>
                <td className={`${td} max-w-[240px]`}><p className="truncate text-lg leading-relaxed text-foreground" style={{ fontFamily: r.stack }}>{SAMPLE}</p></td>
                <td className={td}>
                  <span className={`inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${r.custom ? "bg-accent/10 text-accent" : "bg-primary text-primary-foreground"}`}>
                    {!r.custom && <Lock className="h-2.5 w-2.5" />}{r.format}
                  </span>
                </td>
                <td className={`${td} tabular-nums text-muted-foreground`}>{r.size}</td>
                <td className={`${td} whitespace-nowrap text-muted-foreground`}>{r.date}</td>
                <td className={td}>
                  <div className="flex items-center justify-end gap-0.5">
                    <button type="button" className={iconBtn} title="Preview" aria-label={`Preview ${r.name}`} onClick={() => setPreview({ name: r.name, stack: r.stack })}><Eye className="h-4 w-4" /></button>
                    {r.custom && (
                      <>
                        <button type="button" className={iconBtn} title="Rename" aria-label={`Rename ${r.name}`} onClick={() => setEditing({ old: r.name, name: r.name })}><Pencil className="h-4 w-4" /></button>
                        <button type="button" className={iconBtn} title="Replace file" aria-label={`Replace ${r.name}`} disabled={!!busy}
                          onClick={() => { replaceTarget.current = r.name; replaceRef.current?.click(); }}>
                          {busy === r.name ? <Loader2 className="h-4 w-4 animate-spin" /> : <RefreshCw className="h-4 w-4" />}
                        </button>
                        <button type="button" className={`${iconBtn} hover:bg-destructive/10 hover:text-destructive`} title="Delete" aria-label={`Delete ${r.name}`} onClick={() => void remove(r.custom!)}><Trash2 className="h-4 w-4" /></button>
                      </>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="text-xs text-muted-foreground">Built-in fonts are part of the site and can't be removed. Deleting an uploaded font keeps existing stories readable with the default font.</p>

      <Dialog open={!!preview} onOpenChange={(o) => !o && setPreview(null)}>
        <DialogContent className="max-w-3xl">
          <DialogHeader>
            <DialogTitle>{preview?.name}</DialogTitle>
            <DialogDescription>Type your own text to check letters, conjuncts and sizes.</DialogDescription>
          </DialogHeader>
          <input value={text} onChange={(e) => setText(e.target.value)} aria-label="Preview text"
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent" />
          <div className="max-h-[60vh] space-y-3 overflow-y-auto">
            {[14, 18, 24, 32, 48].map((s) => (
              <div key={s} className="flex items-baseline gap-3 border-b border-border/60 pb-2">
                <span className="w-10 shrink-0 text-xs tabular-nums text-muted-foreground">{s}px</span>
                <p className="min-w-0 break-words leading-snug text-foreground" style={{ fontFamily: preview?.stack, fontSize: s }}>{text || SAMPLE}</p>
              </div>
            ))}
            <p className="text-lg text-foreground" style={{ fontFamily: preview?.stack }}>क्ष त्र ज्ञ द्ध ष्ट श्र ह्र — ०१२३४५६७८९ — ABC abc 123</p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
