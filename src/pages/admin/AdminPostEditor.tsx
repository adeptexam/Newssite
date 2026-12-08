import { confirmDialog } from "@/components/ConfirmDialog";
import { aiArticleAssist } from "@/lib/ai-article-assist.functions";
import { articleAudio } from "@/lib/article-audio.functions";
import { invokeServerFn } from "@/lib/invokeServerFn";
import { adminNumber } from "@/lib/adminLanguage";
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "@/lib/router-compat";
import { useQueryClient } from "@tanstack/react-query";
import { useAuthorName } from "@/hooks/useAuthorName";
import { ArrowLeft, Loader2, Save, Trash2, Eye, Send, User } from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";
import { supabase } from "@/integrations/supabase/client";
import { useCategoryTree } from "@/hooks/useNews";
import { useAuth } from "@/hooks/useAuth";
import RichTextEditor, { sanitizeHtml, toHtml } from "@/components/RichTextEditor";
import AiAssistPanel from "@/components/admin/AiAssistPanel";
import EditorialPanel from "@/components/admin/EditorialPanel";
import VideoField from "@/components/admin/VideoField";
import FeaturedImageField from "@/components/admin/FeaturedImageField";
import { HOUSE_AUTHOR } from "@/lib/news";

const slugify = (s: string) =>
  s.trim().toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, "-").replace(/^-+|-+$/g, "").slice(0, 80) ||
  `post-${Date.now()}`;

/** ISO <-> value for <input type="datetime-local"> in the browser's local zone. */
const toLocalInput = (iso?: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(iso);
  const off = d.getTimezoneOffset() * 60000;
  return new Date(d.getTime() - off).toISOString().slice(0, 16);
};

const schema = z.object({
  title: z.string().trim().min(3, { message: "Title must contain at least 3 characters." }).max(200),
  excerpt: z.string().trim().max(400).optional(),
  content: z.string().trim().min(10, { message: "Post content must contain at least 10 characters." }).max(120000),
  image_url: z.string().trim().url({ message: "Enter a valid image URL." }).max(4096).optional().or(z.literal("")),
});

const field =
  "w-full rounded-lg border border-border bg-card px-3.5 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40 focus:border-accent";
const label = "block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5";
const panel = "rounded-xl border border-border bg-card p-4 sm:p-5";
const panelTitle = "text-sm font-bold text-foreground mb-3.5";

const AdminPostEditor = () => {
  const { id } = useParams<{ id: string }>();
  const isNew = !id || id === "new";
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { user, isAdmin, isSuperadmin, isReporter, isWriter, can } = useAuth();
  const { data: categories = [] } = useCategoryTree();

  const [form, setForm] = useState({
    title: "",
    excerpt: "",
    seo_keywords: [] as string[],
    content: "",
    image_url: "",
    video_url: "",
    category_id: "",
    status: "draft",
    scheduled_at: "",
    is_featured: false,
    is_breaking: false,
    is_sample: false,
    manual_views: 0,
  });
  const [loading, setLoading] = useState(!isNew);
  const [loadedStatus, setLoadedStatus] = useState("draft");
  const reporterLocked = isReporter && !isNew && loadedStatus !== "draft" && loadedStatus !== "review";
  const [saving, setSaving] = useState(false);
  const [imageUploading, setImageUploading] = useState(false);
  const [publishedAt, setPublishedAt] = useState<string | null>(null);
  const [slug, setSlug] = useState("");
  const [realViews, setRealViews] = useState(0);
  const [profileName, setProfileName] = useState("");
  const [postAuthor, setPostAuthor] = useState<{ id: string | null; name: string | null }>({
    id: null,
    name: null,
  });

  /** The signed-in writer's display name; falls back to the house byline. */
  useEffect(() => {
    if (!user) return;
    (async () => {
      const { data } = await supabase
        .from("profiles")
        .select("full_name")
        .eq("id", user.id)
        .maybeSingle();
      setProfileName(data?.full_name?.trim() || user.email?.split("@")[0] || "");
    })();
  }, [user]);

  useEffect(() => {
    if (isNew) return;
    (async () => {
      if (!id) return;
      const { data, error } = await supabase
        .from("posts")
        .select("title,excerpt,seo_keywords,content,image_url,video_url,category_id,status,scheduled_at,is_featured,is_breaking,is_sample,total_views,published_at,slug,author_id,author_name")
        .eq("id", id)
        .maybeSingle();
      if (error) toast.error(error.message);
      // Raw recorded/manual counts are readable only by the superadmin (database-enforced).
      let counts = { views: data?.total_views ?? 0, manual_views: 0 };
      if (data && isSuperadmin) {
        const { data: vc } = await supabase.rpc("post_view_counts", { _post_id: id });
        const row = Array.isArray(vc) ? vc[0] : null;
        if (row) counts = { views: row.views ?? 0, manual_views: row.manual_views ?? 0 };
      }
      if (data) {
        setForm({
          title: data.title ?? "",
          excerpt: data.excerpt ?? "",
          seo_keywords: data.seo_keywords ?? [],
          content: toHtml(data.content),
          image_url: data.image_url ?? "",
          video_url: data.video_url ?? "",
          category_id: data.category_id ?? "",
          status: data.status ?? "draft",
          scheduled_at: toLocalInput(data.scheduled_at),
          is_featured: !!data.is_featured,
          is_breaking: !!data.is_breaking,
          is_sample: !!data.is_sample,
          manual_views: counts.manual_views,
        });
        setRealViews(counts.views);
        setLoadedStatus(data.status ?? "draft");
        setPublishedAt(data.published_at ?? null);
        setSlug(data.slug ?? "");
        setPostAuthor({ id: data.author_id ?? null, name: data.author_name ?? null });
      }
      setLoading(false);
    })();
  }, [id, isNew, isSuperadmin]);

  const liveAuthor = useAuthorName(postAuthor.id);
  const byline = isNew
    ? profileName || HOUSE_AUTHOR
    : postAuthor.id
      ? liveAuthor || postAuthor.name?.trim() || HOUSE_AUTHOR
      : HOUSE_AUTHOR;

  const [summarizing, setSummarizing] = useState(false);
  const regenerateSummary = async () => {
    const text = form.content.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    if (text.length < 80) { toast.error("Add more post content before generating an excerpt."); return; }
    setSummarizing(true);
    const { data, error } = await invokeServerFn(aiArticleAssist, { text });
    setSummarizing(false);
    if (error || data?.error || !data?.summary) { toast.error(data?.error ?? error?.message ?? "Unable to generate the excerpt."); return; }
    setForm((f) => ({ ...f, excerpt: String(data.summary).slice(0, 400) }));
    toast.success("Excerpt generated. Save Changes to apply it.");
  };

  /** Builds the AI summary (when empty) and the listen-to-news audio in the background. */
  const generateAudio = (postId: string) => {
    toast.info("Generating the AI excerpt and audio…");
    void invokeServerFn(articleAudio, { post_id: postId }).then(({ data, error }) => {
      if (error || data?.error) {
        toast.error(`Unable to generate audio: ${data?.error ?? error?.message ?? ""}`);
        return;
      }
      if (data?.summary) setForm((f) => (f.excerpt ? f : { ...f, excerpt: data.summary }));
      toast.success("Post audio generated.");
      qc.invalidateQueries({ queryKey: ["posts"] });
    });
  };

  const save = async (e: React.FormEvent, overrideStatus?: string | undefined) => {
    e.preventDefault();
    if (imageUploading) { toast.info("Wait for the image upload to finish."); return; }
    const parsed = schema.safeParse(form);
    if (!parsed.success) { toast.error(parsed.error.errors[0]?.message ?? "Please check the form."); return; }
    const status = overrideStatus ?? form.status;
    if (isReporter && status !== "draft" && status !== "review") {
      { toast.error("Reporters can only save drafts or submit posts for review."); return; }
    }
    if (status === "scheduled" && !form.scheduled_at) {
      { toast.error("Choose a publication date and time."); return; }
    }
    if (status === "scheduled" && new Date(form.scheduled_at).getTime() <= Date.now()) {
      { toast.error("Choose a future publication time."); return; }
    }
    setSaving(true);
    const payload = {
      title: form.title.trim(),
      excerpt: form.excerpt.trim() || null,
      seo_keywords: form.seo_keywords,
      content: sanitizeHtml(form.content).trim(),
      image_url: form.image_url.trim() || null,
      video_url: form.video_url.trim() || null,
      category_id: form.category_id || null,
      status,
      is_featured: form.is_featured,
      is_breaking: form.is_breaking,
      is_sample: form.is_sample,
      ...(isSuperadmin ? { manual_views: form.manual_views } : {}),
      scheduled_at: status === "scheduled" ? new Date(form.scheduled_at).toISOString() : null,
      published_at:
        status === "published" ? publishedAt ?? new Date().toISOString() : null,
      ...(status === "review" || status === "published" ? { rejection_note: null } : {}),
    };
    try {
      if (isNew) {
        const { data, error } = await supabase
          .from("posts")
          .insert({
            ...payload,
            slug: `${slugify(form.title)}-${Date.now().toString(36).slice(-4)}`,
            author_id: user?.id ?? null,
            author_name: profileName || HOUSE_AUTHOR,
          })
          .select("id")
          .single();
        if (error) throw error;
        toast.success(status === "published" ? "Post published." : "Post saved.");
        if (status === "published" || status === "scheduled") generateAudio(data.id);
        navigate(`/admin/posts/${data.id}`, { replace: true });
      } else {
        if (!id) return;
        const { error } = await supabase
          .from("posts")
          .update(postAuthor.id ? { ...payload, author_name: byline } : payload)
          .eq("id", id);
        if (error) throw error;
        setPublishedAt(payload.published_at);
        setForm((f) => ({ ...f, status }));
        setLoadedStatus(status);
        toast.success("Changes saved.");
        if (status === "published" || status === "scheduled") generateAudio(id);
        qc.invalidateQueries({ queryKey: ["revisions", id] });
      }
      qc.invalidateQueries({ queryKey: ["admin", "posts"] });
      qc.invalidateQueries({ queryKey: ["posts"] });
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setSaving(false);
    }
  };

  const remove = async () => {
    if (isNew || !id || !await confirmDialog("This post will be deleted permanently and can't be restored.", { title: "Delete this post?", confirmLabel: "Delete" })) return;
    const { error } = await supabase.from("posts").delete().eq("id", id);
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["admin", "posts"] });
    qc.invalidateQueries({ queryKey: ["posts"] });
    toast.success("Post deleted.");
    navigate("/admin/posts", { replace: true });
  };

  if (loading) {
    return (
      <div className="grid place-items-center py-20">
        <Loader2 className="w-6 h-6 animate-spin text-accent" />
      </div>
    );
  }

  if (!isNew && !isAdmin && postAuthor.id !== user?.id) {
    return (
      <div className="mx-auto max-w-lg rounded-xl border border-border bg-card p-8 text-center">
        <h1 className="text-lg font-bold text-foreground">You can only edit your own posts</h1>
        <p className="mt-2 text-sm text-muted-foreground">This post was written by {byline}. Only its author or an administrator can edit it.</p>
        <Link to="/admin/posts" className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent"><ArrowLeft className="h-4 w-4" /> All Posts</Link>
      </div>
    );
  }

  return (
    <form onSubmit={(e) => save(e)} className="w-full space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="min-w-0">
          <Link to="/admin/posts" className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-accent">
            <ArrowLeft className="w-4 h-4" /> All Posts
          </Link>
          <h1 className="mt-1 text-2xl font-extrabold text-foreground">
            {isNew ? "Add New Post" : "Edit Post"}
          </h1>
        </div>
        <div className="flex items-center gap-2">
          {!isNew && form.status === "published" && slug && (
            <a href={`/post/${slug}`} target="_blank" rel="noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-border text-sm font-semibold text-foreground hover:border-accent hover:text-accent transition-colors">
              <Eye className="w-4 h-4" /> View
            </a>
          )}
          {!isNew && isAdmin && (
            <button type="button" onClick={remove}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-destructive/40 text-sm font-semibold text-destructive hover:bg-destructive/10 transition-colors">
              <Trash2 className="w-4 h-4" /> Delete Permanently
            </button>
          )}
        </div>
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px] 2xl:grid-cols-[minmax(0,1fr)_360px]">
        {/* ---------- main column ---------- */}
        <div className="min-w-0 space-y-6">
          <div className={panel}>
            <div>
              <label htmlFor="title" className={label}>Title</label>
              <input id="title" className={`${field} text-lg font-bold`} maxLength={200} value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })} required />
            </div>
            {isNew ? (
              <p className="mt-3 text-xs text-muted-foreground">An AI excerpt is generated after publication and can be edited later.</p>
            ) : (
              <div className="mt-4">
                <div className="flex items-center justify-between gap-2">
                  <label htmlFor="excerpt" className={label}>Excerpt</label>
                  <button type="button" onClick={regenerateSummary} disabled={summarizing}
                    className="mb-1.5 inline-flex items-center gap-1 rounded-md border border-border px-2.5 py-1 text-xs font-semibold text-primary hover:bg-accent/10 disabled:opacity-50">
                    {summarizing ? "Generating…" : "Regenerate with AI"}
                  </button>
                </div>
                <textarea id="excerpt" rows={3} maxLength={400} className={field} value={form.excerpt}
                  onChange={(e) => setForm({ ...form, excerpt: e.target.value })} />
              </div>
            )}
          </div>

          <AiAssistPanel content={form.content}
            onHeadline={(h) => setForm((f) => ({ ...f, title: h }))}
            onSummary={(x) => setForm((f) => ({ ...f, excerpt: x.slice(0, 400) }))}
            onKeywords={(k) => setForm((f) => ({ ...f, seo_keywords: k.slice(0, 12) }))}
            onPaste={(html) => setForm((f) => ({ ...f, content: html }))} />

          <div className={panel}>
            <label htmlFor="seo" className={label}>SEO Keywords (comma-separated)</label>
            <input id="seo" value={form.seo_keywords.join(", ")}
              onChange={(e) => setForm({ ...form, seo_keywords: e.target.value.split(",").map((s) => s.trim()).filter(Boolean) })}
              className="w-full rounded-lg border border-input bg-card px-3 py-2 text-sm" />
          </div>

          <div className={panel}>
            <label htmlFor="content" className={label}>Content</label>
            <RichTextEditor value={form.content} onChange={(html) => setForm({ ...form, content: html })} />
            <p className="mt-1.5 text-xs text-muted-foreground">
              Write in the visual editor or use <span className="font-semibold">HTML</span> to edit the code.
              Add images, YouTube videos, quotes and lists.
            </p>
          </div>
        </div>

        {/* ---------- right rail ---------- */}
        <aside className="space-y-5 xl:sticky xl:top-20 xl:self-start">
          <section className={panel}>
            <h2 className={panelTitle}>Publish</h2>

            <label htmlFor="status" className={label}>Status</label>
            <select id="status" className={field} value={form.status}
              onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="draft">Draft</option>
              <option value="review">Pending Review</option>
              {!isReporter && <option value="scheduled">Scheduled</option>}
              {(!isReporter || form.status === "published") && <option value="published">Published</option>}
            </select>

            {form.status === "scheduled" && (
              <div className="mt-3.5">
                <label htmlFor="scheduled_at" className={label}>Publication Date and Time</label>
                <input id="scheduled_at" type="datetime-local" className={field} value={form.scheduled_at}
                  onChange={(e) => setForm({ ...form, scheduled_at: e.target.value })} />
                <p className="mt-1.5 text-xs text-muted-foreground">
                  The post will publish automatically at the scheduled time.
                </p>
              </div>
            )}

            <div className="mt-4 flex items-center gap-2.5 rounded-lg bg-secondary/60 px-3 py-2.5">
              <span className="grid place-items-center w-8 h-8 rounded-full ok-ink-band text-sm font-extrabold">
                {byline.charAt(0)}
              </span>
              <span className="min-w-0">
                <span className="block text-[11px] text-muted-foreground">Author</span>
                <span className="block text-sm font-bold text-foreground truncate">{byline}</span>
              </span>
              <User className="w-4 h-4 ml-auto text-muted-foreground" />
            </div>

            <div className="mt-4 flex flex-col gap-2.5">
              {reporterLocked && (
                <p className="rounded-lg bg-secondary px-3 py-2 text-xs text-muted-foreground">
                  This post is already published. Only editors can make changes.
                </p>
              )}
              <button type="submit" disabled={saving || reporterLocked}
                className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-accent-foreground font-bold hover:bg-accent/90 transition-colors disabled:opacity-60">
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
                Save Changes
              </button>
              {isReporter && !reporterLocked && (
                <button type="button" disabled={saving} onClick={(e) => save(e as unknown as React.FormEvent, "review")}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-colors disabled:opacity-60">
                  <Send className="w-4 h-4" /> Submit for Review
                </button>
              )}
              {!isReporter && form.status !== "published" && (
                <button type="button" disabled={saving} onClick={(e) => save(e as unknown as React.FormEvent, "published")}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-bold hover:bg-primary/90 transition-colors disabled:opacity-60">
                  <Send className="w-4 h-4" /> Publish
                </button>
              )}
              {!isReporter && form.status === "published" && (
                <button type="button" disabled={saving} onClick={(e) => save(e as unknown as React.FormEvent, "draft")}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg border border-border font-bold text-foreground hover:border-accent hover:text-accent transition-colors disabled:opacity-60">
                  Switch to Draft
                </button>
              )}
            </div>
          </section>

          <section className={panel}>
            <h2 className={panelTitle}>Category</h2>
            <select id="category" aria-label="Category" className={field} value={form.category_id}
              onChange={(e) => setForm({ ...form, category_id: e.target.value })}>
              <option value="">— Select —</option>
              {categories.map((c) => (
                <optgroup key={c.id} label={c.name_np}>
                  <option value={c.id}>{c.name_np} (Parent)</option>
                  {c.children.map((sub) => (
                    <option key={sub.id} value={sub.id}>&nbsp;&nbsp;{sub.name_np}</option>
                  ))}
                </optgroup>
              ))}
            </select>
          </section>

          {!isReporter && !isWriter && <section className={panel}>
            <h2 className={panelTitle}>Post Options</h2>
            <div className="space-y-3">
              {[
                ...(isReporter ? [] : [
                  { key: "is_featured" as const, text: "Featured Post" },
                  { key: "is_breaking" as const, text: "Breaking News" },
                ]),
              ].map((opt) => (
                <label key={opt.key} className="flex items-center gap-2.5 text-sm text-foreground">
                  <input type="checkbox" className="accent-[hsl(var(--accent))]"
                    checked={form[opt.key]}
                    onChange={(e) => setForm({ ...form, [opt.key]: e.target.checked })} />
                  {opt.text}
                </label>
              ))}
            </div>
          </section>}

          <section className={panel}>
            <h2 className={panelTitle}>Featured Image</h2>
            <FeaturedImageField value={form.image_url} disabled={reporterLocked || saving}
              onBusyChange={setImageUploading} onChange={(image_url) => setForm((current) => ({ ...current, image_url }))} />
          </section>

          <section className={panel}>
            <h2 className={panelTitle}>Story Video</h2>
            <VideoField value={form.video_url} poster={form.image_url} disabled={reporterLocked || saving}
              onChange={(video_url) => setForm((current) => ({ ...current, video_url }))} />
          </section>

          <section className={panel}>
            <h2 className={panelTitle}>Views</h2>
            {isSuperadmin ? (<>
            <label htmlFor="manual_views" className={label}>Manual Views</label>
            <input
              id="manual_views"
              type="number"
              min={0}
              className={field}
              value={form.manual_views}
              onChange={(e) =>
                setForm({ ...form, manual_views: Math.max(0, Number(e.target.value) || 0) })
              }
            />
            <div className="mt-3 grid grid-cols-2 gap-3 text-center">
              <div className="rounded-lg bg-secondary/60 py-2.5">
                <p className="text-[11px] text-muted-foreground">Recorded Views</p>
                <p className="text-lg font-bold text-foreground">{adminNumber(realViews)}</p>
              </div>
              <div className="rounded-lg bg-accent/10 py-2.5">
                <p className="text-[11px] text-muted-foreground">Total Views</p>
                <p className="text-lg font-bold text-accent">
                  {adminNumber(realViews + (form.manual_views || 0))}
                </p>
              </div>
            </div>
            <p className="mt-2 text-xs text-muted-foreground">
              Manual views set the starting count. Recorded views increase as readers open the post.
            </p>
            </>) : (
              <div className="rounded-lg bg-accent/10 py-3 text-center">
                <p className="text-[11px] text-muted-foreground">Total Views</p>
                <p className="text-lg font-bold text-accent">{adminNumber(realViews + (form.manual_views || 0))}</p>
              </div>
            )}
          </section>
          {!isNew && id && (
            <section className={panel}>
              <EditorialPanel
                postId={id}
                status={loadedStatus}
                onRestore={(r) => {
                  setForm((f) => ({ ...f, title: r.title, excerpt: r.excerpt ?? "", content: toHtml(r.content) }));
                  toast.success("Revision restored in the editor. Save Changes to apply it.");
                }}
                onSentBack={() => { setLoadedStatus("draft"); setForm((f) => ({ ...f, status: "draft" })); }}
              />
            </section>
          )}
        </aside>
      </div>
    </form>
  );
};

export default AdminPostEditor;
