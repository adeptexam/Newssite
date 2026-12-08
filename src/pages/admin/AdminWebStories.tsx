import { useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2, Pencil, Loader2, X, ArrowUp, ArrowDown, Eye, Copy, Search, ImageIcon, ArrowLeft, Film, Camera } from "lucide-react";
import { WebStoryViewer } from "@/components/WebStoriesSection";
import { supabase } from "@/integrations/supabase/client";
import { slideHasMedia, useWebStories, type StorySlide, type WebStory } from "@/hooks/useWebStories";
import VideoField from "@/components/admin/VideoField";
import { youtubeId } from "@/lib/editorBlocks";
import FeaturedImageField from "@/components/admin/FeaturedImageField";
import { confirmDialog } from "@/components/ConfirmDialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

type Draft = { id?: string | undefined; title: string; category: string; cover_image: string; status: string; sort_order: number; slides: StorySlide[] };
const empty: Draft = { title: "", category: "", cover_image: "", status: "draft", sort_order: 0, slides: [{ image: "", caption: "" }] };
const CAPTION_MAX = 220;

/** Web Stories manager: list with tabs/search/duplicate, and a slide editor beside a live phone preview. */
export default function AdminWebStories() {
  const { data: stories = [], isLoading } = useWebStories(true);
  const qc = useQueryClient();
  const [draft, setDraft] = useState<Draft | null>(null);
  const [active, setActive] = useState(0);
  const [saving, setSaving] = useState(false);
  const [busy, setBusy] = useState(false);
  const [tab, setTab] = useState<"all" | "published" | "draft">("all");
  const [q, setQ] = useState("");
  const [modes, setModes] = useState<Record<number, "photo" | "video">>({});
  const [preview, setPreview] = useState<Pick<WebStory, "title" | "category" | "cover_image" | "slides"> | null>(null);

  const refresh = () => qc.invalidateQueries({ queryKey: ["web-stories"] });
  const visible = useMemo(() => stories
    .filter((s) => tab === "all" || s.status === tab)
    .filter((s) => !q.trim() || `${s.title} ${s.category ?? ""}`.toLowerCase().includes(q.trim().toLowerCase())), [stories, tab, q]);
  const count = (k: "published" | "draft") => stories.filter((s) => s.status === k).length;

  const open = (d: Draft) => { setDraft(d); setActive(0); setModes({}); };
  const edit = (s: WebStory) => open({ id: s.id, title: s.title, category: s.category ?? "", cover_image: s.cover_image ?? "", status: s.status, sort_order: s.sort_order, slides: s.slides.length ? s.slides : [{ image: "", caption: "" }] });

  const save = async (status?: string) => {
    if (!draft) return;
    const slides = draft.slides.filter(slideHasMedia).map((s) => ({ ...s, video: s.video || undefined }));
    if (!draft.title.trim()) { toast.error("Title is required"); return; }
    if (!slides.length) { toast.error("Add at least one slide with a photo or video"); return; }
    if (!draft.cover_image && !slides.some((s) => s.image)) { toast.error("Add a cover photo (used on the homepage card for video stories)"); return; }
    if (slides.some((s) => s.link && !/^https?:\/\//i.test(s.link) && !s.link.startsWith("/"))) { toast.error("Slide links must start with https:// or /"); return; }
    setSaving(true);
    const { data: u } = await supabase.auth.getUser();
    const row = { title: draft.title.trim(), category: draft.category || null, cover_image: draft.cover_image || slides.find((s) => s.image)?.image || "", status: status ?? draft.status, sort_order: draft.sort_order, slides: slides as never };
    const { error } = draft.id
      ? await supabase.from("web_stories").update(row).eq("id", draft.id)
      : await supabase.from("web_stories").insert({ ...row, author_id: u.user?.id ?? null });
    setSaving(false);
    if (error) { toast.error(error.message); return; }
    toast.success(row.status === "published" ? "Web story published" : "Web story saved as draft");
    setDraft(null); refresh();
  };

  const duplicate = async (s: WebStory) => {
    const { data: u } = await supabase.auth.getUser();
    const { error } = await supabase.from("web_stories").insert({ title: `${s.title} (प्रतिलिपि)`, category: s.category, cover_image: s.cover_image, slides: s.slides as never, status: "draft", sort_order: stories.length + 1, author_id: u.user?.id ?? null });
    if (error) { toast.error(error.message); return; }
    toast.success("Copy created as a draft"); refresh();
  };

  const toggleStatus = async (s: WebStory) => {
    const status = s.status === "published" ? "draft" : "published";
    const { error } = await supabase.from("web_stories").update({ status }).eq("id", s.id);
    if (error) { toast.error(error.message); return; }
    toast.success(status === "published" ? "Published" : "Moved to draft"); refresh();
  };

  const remove = async (id: string) => {
    if (!await confirmDialog("Delete this web story permanently?", { title: "Delete story?", confirmLabel: "Delete", destructive: true })) return;
    const { error } = await supabase.from("web_stories").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    toast.success("Deleted"); refresh();
  };

  const setSlide = (i: number, patch: Partial<StorySlide>) => setDraft((d) => d && { ...d, slides: d.slides.map((s, j) => (j === i ? { ...s, ...patch } : s)) });
  const moveSlide = (i: number, dir: -1 | 1) => setDraft((d) => {
    if (!d) return d; const n = i + dir; if (n < 0 || n >= d.slides.length) return d;
    const s = [...d.slides]; [s[i], s[n]] = [s[n]!, s[i]!]; setActive(n); return { ...d, slides: s };
  });

  if (draft) {
    const slide = draft.slides[active] ?? draft.slides[0];
    const mode = modes[active] ?? (slide?.video ? "video" : "photo");
    const previewVideo = slide?.video && !youtubeId(slide.video) ? slide.video : null;
    return (
      <div className="space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <button onClick={() => setDraft(null)} className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-primary"><ArrowLeft className="h-4 w-4" /> All Stories</button>
            <h1 className="text-2xl font-extrabold text-foreground">{draft.id ? "Edit Story" : "New Story"}</h1>
          </div>
          <div className="flex flex-wrap gap-2">
            <Button variant="outline" disabled={!draft.slides.some(slideHasMedia)} onClick={() => setPreview({ title: draft.title || "शीर्षक", category: draft.category || null, cover_image: draft.cover_image || null, slides: draft.slides.filter(slideHasMedia) })}><Eye className="h-4 w-4" /> Play Preview</Button>
            <Button variant="outline" onClick={() => save("draft")} disabled={saving || busy}>Save Draft</Button>
            <Button onClick={() => save("published")} disabled={saving || busy}>{saving && <Loader2 className="h-4 w-4 animate-spin" />} Publish</Button>
          </div>
        </header>

        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            <section className="grid gap-4 rounded-lg border border-border bg-card p-4 md:grid-cols-[1fr_1fr_120px]">
              <p className="text-sm font-bold md:col-span-3"><span className="mr-2 inline-grid h-5 w-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground">1</span>Story details</p>
              <label className="space-y-1 text-sm font-medium">Title (Nepali)<Input value={draft.title} maxLength={120} onChange={(e) => setDraft({ ...draft, title: e.target.value })} placeholder="शीर्षक" /></label>
              <label className="space-y-1 text-sm font-medium">Category label<Input value={draft.category} maxLength={40} onChange={(e) => setDraft({ ...draft, category: e.target.value })} placeholder="जीवनशैली" /></label>
              <label className="space-y-1 text-sm font-medium">Order<Input type="number" value={draft.sort_order} onChange={(e) => setDraft({ ...draft, sort_order: Number(e.target.value) })} /></label>
            </section>

            <section className="rounded-lg border border-border bg-card p-4">
              <div className="mb-3 flex items-center justify-between">
                <p className="text-sm font-bold"><span className="mr-2 inline-grid h-5 w-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground">2</span>Slides ({draft.slides.length}) <span className="font-normal text-muted-foreground">— click a slide to edit it</span></p>
                <Button size="sm" variant="outline" onClick={() => { setDraft({ ...draft, slides: [...draft.slides, { image: "", caption: "" }] }); setActive(draft.slides.length); }}><Plus className="h-4 w-4" /> Add Slide</Button>
              </div>
              <div className="flex gap-2 overflow-x-auto pb-2" role="tablist" aria-label="Slides">
                {draft.slides.map((s, i) => (
                  <button key={i} role="tab" aria-selected={active === i} onClick={() => setActive(i)} className={`relative h-24 w-16 shrink-0 overflow-hidden rounded-md border-2 bg-muted ${active === i ? "border-accent" : "border-transparent"}`}>
                    {s.image ? <img src={s.image} alt="" className="h-full w-full object-cover" /> : s.video ? <Film className="mx-auto h-5 w-5 text-muted-foreground" /> : <ImageIcon className="mx-auto h-5 w-5 text-muted-foreground" />}
                    {s.video && <span className="absolute bottom-1 right-1 grid h-5 w-5 place-items-center rounded-full bg-foreground/75 text-background"><Film className="h-3 w-3" /></span>}
                    <span className="absolute left-1 top-1 rounded-sm bg-foreground/70 px-1 text-[10px] font-bold text-background">{i + 1}</span>
                  </button>
                ))}
              </div>
              {slide && (
                <div className="mt-3 grid gap-4 md:grid-cols-2">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-muted-foreground">Slide {active + 1} media</p>
                      <div className="inline-flex rounded-lg bg-secondary p-1" role="tablist" aria-label="Slide media type">
                        {([["photo", "Photo", Camera], ["video", "Video", Film]] as const).map(([k, l, Icon]) => (
                          <button key={k} type="button" role="tab" aria-selected={mode === k} onClick={() => setModes((m) => ({ ...m, [active]: k }))}
                            className={`inline-flex items-center gap-1 rounded-md px-3 py-1 text-xs font-semibold ${mode === k ? "bg-card text-primary shadow-xs" : "text-muted-foreground"}`}><Icon className="h-3.5 w-3.5" /> {l}</button>
                        ))}
                      </div>
                    </div>
                    {mode === "video" ? (
                      <>
                        <VideoField key={`v${active}`} value={slide.video ?? ""} poster={slide.image || undefined} onChange={(v) => setSlide(active, { video: v })} hint="Upload MP4/WebM, pick from the library, or paste a YouTube link. The slide moves on when the video ends." />
                        <details className="rounded-md border border-border p-2 text-xs">
                          <summary className="cursor-pointer font-semibold text-muted-foreground">Poster photo (optional — shown before the video plays)</summary>
                          <div className="mt-2"><FeaturedImageField key={`p${active}`} value={slide.image} onChange={(v: string) => setSlide(active, { image: v })} onBusyChange={setBusy} /></div>
                        </details>
                      </>
                    ) : (
                      <>
                        <FeaturedImageField key={`i${active}`} value={slide.image} onChange={(v: string) => setSlide(active, { image: v })} onBusyChange={setBusy} />
                        <p className="text-xs text-muted-foreground">Portrait (9:16) photos look best.{slide.video && " This slide also has a video — it plays instead of the photo."}</p>
                      </>
                    )}
                  </div>
                  <div className="space-y-3">
                    <label className="block text-xs font-semibold text-muted-foreground">Caption (Nepali)
                      <textarea className="mt-1 min-h-28 w-full rounded-md border border-input bg-background p-2 text-sm text-foreground" maxLength={CAPTION_MAX} value={slide.caption ?? ""} onChange={(e) => setSlide(active, { caption: e.target.value })} />
                      <span className="block text-right">{(slide.caption ?? "").length}/{CAPTION_MAX}</span>
                    </label>
                    <label className="block text-xs font-semibold text-muted-foreground">Read-more link (optional)
                      <Input className="mt-1" placeholder="/post/… or https://…" value={slide.link ?? ""} onChange={(e) => setSlide(active, { link: e.target.value })} />
                    </label>
                    <div className="flex flex-wrap gap-1">
                      <Button variant="outline" size="sm" onClick={() => moveSlide(active, -1)}><ArrowUp className="h-4 w-4" /> Earlier</Button>
                      <Button variant="outline" size="sm" onClick={() => moveSlide(active, 1)}><ArrowDown className="h-4 w-4" /> Later</Button>
                      <Button variant="outline" size="sm" onClick={() => { setDraft({ ...draft, slides: [...draft.slides.slice(0, active + 1), { ...slide }, ...draft.slides.slice(active + 1)] }); setActive(active + 1); }}><Copy className="h-4 w-4" /> Duplicate</Button>
                      <Button variant="outline" size="sm" className="text-destructive" disabled={draft.slides.length === 1} onClick={() => { setDraft({ ...draft, slides: draft.slides.filter((_, j) => j !== active) }); setActive(Math.max(0, active - 1)); }}><Trash2 className="h-4 w-4" /> Remove</Button>
                    </div>
                  </div>
                </div>
              )}
            </section>

            <section className="rounded-lg border border-border bg-card p-4">
              <p className="mb-2 text-sm font-bold"><span className="mr-2 inline-grid h-5 w-5 place-items-center rounded-full bg-primary text-[11px] text-primary-foreground">3</span>Cover image <span className="font-normal text-muted-foreground">(optional — first slide is used if empty)</span></p>
              <FeaturedImageField value={draft.cover_image} onChange={(v: string) => setDraft({ ...draft, cover_image: v })} onBusyChange={setBusy} />
            </section>
          </div>

          {/* Live phone preview of the selected slide */}
          <aside className="xl:sticky xl:top-20 xl:self-start">
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">Live preview</p>
            <div className="mx-auto w-[280px] rounded-[2rem] border-8 border-foreground/85 bg-foreground/85 shadow-card">
              <div className="relative aspect-[9/16] overflow-hidden rounded-[1.4rem] bg-muted">
                {previewVideo ? <video key={previewVideo} src={previewVideo} poster={slide?.image || undefined} muted autoPlay loop playsInline className="absolute inset-0 h-full w-full object-cover" />
                  : slide?.video ? <div className="absolute inset-0 grid place-items-center bg-foreground text-background">{slide.image && <img src={slide.image} alt="" className="absolute inset-0 h-full w-full object-cover opacity-60" />}<span className="relative inline-flex items-center gap-1 text-xs font-bold"><Film className="h-4 w-4" /> YouTube video</span></div>
                  : slide?.image ? <img src={slide.image} alt="" className="absolute inset-0 h-full w-full object-cover" /> : <div className="grid h-full place-items-center text-xs text-muted-foreground">Add a photo or video</div>}
                <div className="absolute inset-x-2 top-2 flex gap-1">{draft.slides.map((_, i) => <span key={i} className={`h-0.5 flex-1 rounded-full ${i <= active ? "bg-background" : "bg-background/40"}`} />)}</div>
                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-foreground/85 to-transparent p-4 pt-16 text-background">
                  {draft.category && <span className="rounded-sm bg-accent px-1.5 py-0.5 text-[10px] font-bold text-accent-foreground">{draft.category}</span>}
                  {active === 0 && <p className="mt-1.5 font-noto text-lg font-bold leading-tight">{draft.title || "शीर्षक"}</p>}
                  {slide?.caption && <p className="mt-1.5 text-xs leading-relaxed">{slide.caption}</p>}
                  {slide?.link && <span className="mt-2 inline-block rounded-full bg-background px-3 py-1 text-[11px] font-bold text-foreground">थप पढ्नुहोस्</span>}
                </div>
              </div>
            </div>
          </aside>
        </div>
        <WebStoryViewer stories={preview ? [preview] : []} open={preview ? 0 : null} setOpen={(i) => i === null && setPreview(null)} />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Web Stories</h1>
          <p className="text-sm text-muted-foreground">Tap-through photo and video stories shown in the homepage “वेबस्टोरिज” row.</p>
        </div>
        <Button onClick={() => open({ ...empty, sort_order: stories.length + 1 })}><Plus className="h-4 w-4" /> Add New Story</Button>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <nav className="flex gap-1 text-sm" aria-label="Story status">
          {([["all", "All", stories.length], ["published", "Published", count("published")], ["draft", "Draft", count("draft")]] as const).map(([k, l, n]) => (
            <button key={k} onClick={() => setTab(k)} className={`rounded-md px-3 py-1.5 font-semibold ${tab === k ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}>{l} <span className="opacity-70">({n})</span></button>
          ))}
        </nav>
        <label className="relative w-full sm:w-64"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><Input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search stories" aria-label="Search stories" className="pl-9" /></label>
      </div>

      {isLoading ? <div className="grid place-items-center py-16"><Loader2 className="h-5 w-5 animate-spin" /></div>
        : visible.length === 0 ? <div className="rounded-lg border border-dashed border-border p-12 text-center text-sm text-muted-foreground">No web stories here yet.</div>
        : (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {visible.map((s) => (
              <article key={s.id} className="group overflow-hidden rounded-lg border border-border bg-card">
                <button onClick={() => setPreview(s)} className="relative block aspect-[9/14] w-full bg-muted" aria-label={`Preview ${s.title}`}>
                  {s.cover_image && <img src={s.cover_image} alt="" className="h-full w-full object-cover" loading="lazy" />}
                  <span className={`absolute left-2 top-2 rounded-sm px-2 py-0.5 text-[11px] font-bold ${s.status === "published" ? "bg-accent text-accent-foreground" : "bg-background text-muted-foreground"}`}>{s.status === "published" ? "Published" : "Draft"}</span>
                  <span className="absolute right-2 top-2 rounded-sm bg-foreground/70 px-1.5 text-[11px] font-bold text-background">{s.slides.length} slides</span>
                </button>
                <div className="p-3">
                  <p className="line-clamp-2 text-sm font-bold text-foreground">{s.title}</p>
                  {s.category && <p className="text-xs text-muted-foreground">{s.category}</p>}
                  <div className="mt-2 flex flex-wrap gap-1">
                    <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Edit" title="Edit" onClick={() => edit(s)}><Pencil className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Duplicate" title="Duplicate" onClick={() => duplicate(s)}><Copy className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8" aria-label="Preview story" title="Preview" onClick={() => setPreview(s)}><Eye className="h-4 w-4" /></Button>
                    <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive" aria-label="Delete" title="Delete" onClick={() => remove(s.id)}><Trash2 className="h-4 w-4" /></Button>
                  </div>
                  <Button size="sm" variant="outline" className="mt-1 w-full" onClick={() => toggleStatus(s)}>{s.status === "published" ? "Unpublish" : "Publish"}</Button>
                </div>
              </article>
            ))}
          </div>
        )}
      <WebStoryViewer stories={preview ? [preview] : []} open={preview ? 0 : null} setOpen={(i) => i === null && setPreview(null)} />
    </div>
  );
}
