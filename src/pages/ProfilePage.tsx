import { promptDialog } from "@/components/ConfirmDialog";
import { useEffect, useMemo, useState } from "react";
import { deleteAccount as deleteAccountFn } from "@/lib/delete-account.functions";
import { invokeServerFn } from "@/lib/invokeServerFn";
import { Link, Navigate } from "@/lib/router-compat";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Bell, Check, Loader2, Plus, Upload } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PROFILE_PHOTO_BUCKET, validateProfilePhoto } from "@/lib/profilePhoto";
import SiteLayout from "@/components/SiteLayout";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useCategories, usePublishedPosts } from "@/hooks/useNews";
import { useSavedSearches } from "@/hooks/useSavedSearches";
import { toNepaliDigits } from "@/lib/news";

const input = "w-full rounded-lg border border-input bg-card px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40";
const lbl = "block text-xs font-bold text-muted-foreground mb-1.5";

const FIELDS = [
  ["full_name", "पूरा नाम"], ["facebook_url", "Facebook"],
  ["twitter_url", "X / Twitter"], ["youtube_url", "YouTube"], ["website_url", "वेबसाइट"],
] as const;

type Form = Record<(typeof FIELDS)[number][0] | "bio" | "avatar_url", string>;

const ProfilePage = () => {
  const { user, loading, isStaff } = useAuth();
  const qc = useQueryClient();
  const { data: categories = [] } = useCategories();
  const { data: posts = [] } = usePublishedPosts();
  const saved = useSavedSearches();
  const [form, setForm] = useState<Form>({ full_name: "", avatar_url: "", facebook_url: "", twitter_url: "", youtube_url: "", website_url: "", bio: "" });
  const [busy, setBusy] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (!user) return;
    supabase.from("profiles").select("*").eq("id", user.id).maybeSingle().then(({ data }) => {
      if (data) setForm({
        full_name: data.full_name ?? "", avatar_url: data.avatar_url ?? "", facebook_url: data.facebook_url ?? "",
        twitter_url: data.twitter_url ?? "", youtube_url: data.youtube_url ?? "", website_url: data.website_url ?? "", bio: data.bio ?? "",
      });
    });
  }, [user]);

  const { data: follows = [] } = useQuery({
    queryKey: ["follows", user?.id],
    enabled: !!user,
    queryFn: async () => (await supabase.from("category_follows").select("category_id,last_seen_at")).data ?? [],
  });

  const newCount = useMemo(() => {
    const m = new Map<string, number>();
    for (const f of follows) m.set(f.category_id, posts.filter((p) => p.category_id === f.category_id && p.published_at && p.published_at > f.last_seen_at).length);
    return m;
  }, [follows, posts]);

  if (!loading && !user) return <Navigate to="/auth" replace />;

  const changePassword = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const current_password = String(fd.get("current") ?? "");
    const password = String(fd.get("next") ?? "");
    if (password.length < 12) { toast.error("नयाँ पासवर्ड कम्तीमा १२ अक्षरको हुनुपर्छ"); return; }
    if (password !== String(fd.get("confirm") ?? "")) { toast.error("दुवै नयाँ पासवर्ड मिलेनन्"); return; }
    const { error } = await supabase.auth.updateUser({ password, current_password } as { password: string });
    if (error?.code === "weak_password") { toast.error("यो पासवर्ड चुहिएको वा कमजोर सूचीमा छ। अर्को बलियो पासवर्ड राख्नुहोस्।"); return; }
    if (error) { toast.error("पासवर्ड परिवर्तन हुन सकेन — हालको पासवर्ड जाँच्नुहोस्"); return; }
    e.currentTarget.reset();
    await supabase.auth.signOut({ scope: "others" });
    toast.success("पासवर्ड परिवर्तन भयो; अन्य उपकरणबाट साइन आउट गरियो");
  };

  const deleteAccount = async () => {
    const typed = await promptDialog("खाता र व्यक्तिगत विवरण स्थायी रूपमा मेटिनेछ। पुष्टि गर्न DELETE टाइप गर्नुहोस्।", "", { title: "खाता मेटाउनुहोस्", placeholder: "DELETE", requireText: "DELETE", destructive: true, confirmLabel: "स्थायी रूपमा मेटाउनुहोस्" });
    if (typed !== "DELETE") return;
    const { data, error } = await invokeServerFn(deleteAccountFn, { confirm: "DELETE" });
    if (error || data?.error) { toast.error(data?.error ?? "खाता मेटाउन सकिएन"); return; }
    await supabase.auth.signOut();
    toast.success("तपाईंको खाता मेटाइयो");
    window.location.assign("/");
  };

  const refreshAuthors = () => {
    qc.invalidateQueries({ queryKey: ["author-profile"] });
    qc.invalidateQueries({ queryKey: ["author-name"] });
  };

  const uploadPhoto = async (file?: File | undefined) => {
    if (!file || !user) return;
    const invalid = validateProfilePhoto(file);
    if (invalid) { toast.error(invalid); return; }
    setUploading(true);
    const ext = file.type === "image/jpeg" ? "jpg" : file.type === "image/webp" ? "webp" : "png";
    const path = `${user.id}/${crypto.randomUUID()}.${ext}`;
    try {
      const { error: uploadError } = await supabase.storage.from(PROFILE_PHOTO_BUCKET).upload(path, file, { contentType: file.type });
      if (uploadError) throw uploadError;
      const { data, error: linkError } = await supabase.storage.from(PROFILE_PHOTO_BUCKET).createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
      if (linkError || !data?.signedUrl) throw linkError || new Error("फोटो लिंक बनाउन सकिएन");
      const { error } = await supabase.from("profiles").update({ avatar_url: data.signedUrl }).eq("id", user.id).select("id").single();
      if (error) {
        await supabase.storage.from(PROFILE_PHOTO_BUCKET).remove([path]);
        throw error;
      }
      setForm((current) => ({ ...current, avatar_url: data.signedUrl }));
      refreshAuthors();
      toast.success("प्रोफाइल फोटो परिवर्तन भयो");
    } catch (error) {
      toast.error(error instanceof Error ? error.message : "फोटो अपलोड हुन सकेन");
    } finally {
      setUploading(false);
    }
  };

  const save = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || uploading) return;
    for (const k of ["facebook_url", "twitter_url", "youtube_url", "website_url"] as const) {
      if (form[k] && !/^https:\/\//.test(form[k])) { toast.error("लिंक https:// बाट सुरु हुनुपर्छ"); return; }
    }
    setBusy(true);
    const clean = { ...Object.fromEntries(Object.entries(form).filter(([k]) => k !== "avatar_url").map(([k, v]) => [k, v.trim().slice(0, k === "bio" ? 600 : 300) || null])), avatar_url: form.avatar_url || null };
    const { error } = await supabase.from("profiles").update(clean).eq("id", user.id).select("id").single();
    setBusy(false);
    if (error) { toast.error(error.message); return; }
    toast.success("प्रोफाइल सेभ भयो");
    refreshAuthors();
  };

  const toggle = async (catId: string, on: boolean) => {
    if (!user) return;
    const { error } = on
      ? await supabase.from("category_follows").delete().eq("category_id", catId).eq("user_id", user.id)
      : await supabase.from("category_follows").insert({ user_id: user.id, category_id: catId });
    if (error) { toast.error(error.message); return; }
    qc.invalidateQueries({ queryKey: ["follows"] });
  };

  const markSeen = async (catId: string) => {
    if (!user) return;
    await supabase.from("category_follows").update({ last_seen_at: new Date().toISOString() }).eq("category_id", catId).eq("user_id", user.id);
    qc.invalidateQueries({ queryKey: ["follows"] });
  };

  const followed = new Set(follows.map((f) => f.category_id));
  const roots = categories.filter((c) => !c.parent_id);

  return (
    <SiteLayout>
      <main className="container mx-auto py-8 grid gap-8 lg:grid-cols-12">
        <form onSubmit={save} className="lg:col-span-7 rounded-xl border border-border bg-card p-5 sm:p-6 space-y-4">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-accent text-accent-foreground grid place-items-center text-2xl font-extrabold overflow-hidden">
              {form.avatar_url ? <img src={form.avatar_url} alt="प्रोफाइल फोटो" className="w-full h-full object-cover" /> : (form.full_name || user?.email || "?").charAt(0)}
            </div>
            <div>
              <h1 className="text-2xl font-extrabold">मेरो प्रोफाइल</h1>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
              {isStaff && user && <Link to={`/author/${user.id}`} className="text-sm font-bold text-accent">लेखक पेज हेर्नुहोस् →</Link>}
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <Button asChild variant="outline" disabled={uploading || busy}>
              <label className={uploading || busy ? "pointer-events-none opacity-60" : "cursor-pointer"}>
                {uploading ? <Loader2 className="animate-spin" /> : <Upload />}
                {uploading ? "अपलोड हुँदैछ…" : "फोटो परिवर्तन गर्नुहोस्"}
                <input type="file" accept="image/jpeg,image/png,image/webp" aria-label="प्रोफाइल फोटो अपलोड" className="sr-only" disabled={uploading || busy} onChange={(e) => { const file = e.target.files?.[0]; e.target.value = ""; void uploadPhoto(file); }} />
              </label>
            </Button>
            <span className="text-sm text-muted-foreground">JPG, PNG, WebP · अधिकतम ५ MB</span>
          </div>
          <div className="grid sm:grid-cols-2 gap-4">
            {FIELDS.map(([k, t]) => (
              <div key={k}>
                <label htmlFor={k} className={lbl}>{t}</label>
                <input id={k} value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={input} />
              </div>
            ))}
          </div>
          <div>
            <label htmlFor="bio" className={lbl}>परिचय (Bio)</label>
            <textarea id="bio" rows={4} maxLength={600} value={form.bio} onChange={(e) => setForm({ ...form, bio: e.target.value })} className={input} />
          </div>
          <Button type="submit" disabled={busy || uploading || !user}>
            {busy && <Loader2 className="w-4 h-4 animate-spin" />} सेभ गर्नुहोस्
          </Button>
        </form>

        <div className="lg:col-span-5 space-y-6">
          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-bold text-lg flex items-center gap-2"><Bell className="w-5 h-5 text-accent" /> फलो गरिएका श्रेणी</h2>
            <p className="text-xs text-muted-foreground mt-1">फलो गरेको श्रेणीमा नयाँ समाचार आएपछि यहाँ देखिन्छ।</p>
            <div className="mt-4 flex flex-wrap gap-2">
              {roots.map((c) => {
                const on = followed.has(c.id);
                const n = newCount.get(c.id) ?? 0;
                return (
                  <span key={c.id} className="inline-flex items-center rounded-full border border-border overflow-hidden text-sm">
                    <button type="button" onClick={() => toggle(c.id, on)}
                      className={`px-3 py-1 inline-flex items-center gap-1 font-semibold ${on ? "bg-accent text-accent-foreground" : "hover:bg-secondary"}`}>
                      {on ? <Check className="w-3.5 h-3.5" /> : <Plus className="w-3.5 h-3.5" />} {c.name_np}
                    </button>
                    {on && n > 0 && (
                      <Link to={`/category/${c.slug}`} onClick={() => markSeen(c.id)} className="px-2 py-1 bg-destructive text-destructive-foreground text-xs font-bold">
                        {toNepaliDigits(n)} नयाँ
                      </Link>
                    )}
                  </span>
                );
              })}
            </div>
          </section>

          <section className="rounded-xl border border-border bg-card p-5">
            <h2 className="font-bold text-lg">सेभ गरिएका खोज</h2>
            {saved.searches.length === 0 ? (
              <p className="text-sm text-muted-foreground mt-2">अहिलेसम्म कुनै खोज सेभ छैन। <Link to="/search" className="text-accent font-bold">खोज्नुहोस्</Link></p>
            ) : (
              <ul className="mt-3 space-y-2">
                {saved.searches.map((s) => (
                  <li key={s.id}>
                    <Link to={`/search?${s.params}`} onClick={() => saved.markSeen(s.id)} className="flex justify-between text-sm font-semibold hover:text-accent">
                      {s.name}
                      {s.fresh.length > 0 && <span className="text-xs font-bold text-destructive">{toNepaliDigits(s.fresh.length)} नयाँ</span>}
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <form onSubmit={changePassword} className="rounded-xl border border-border bg-card p-5 space-y-3">
            <h2 className="font-bold text-lg">पासवर्ड परिवर्तन</h2>
            <input name="current" type="password" autoComplete="current-password" placeholder="हालको पासवर्ड" required className={input} />
            <input name="next" type="password" autoComplete="new-password" placeholder="नयाँ पासवर्ड (कम्तीमा १२ अक्षर)" minLength={12} required className={input} />
            <input name="confirm" type="password" autoComplete="new-password" placeholder="नयाँ पासवर्ड फेरि" minLength={12} required className={input} />
            <Button type="submit" variant="outline">पासवर्ड परिवर्तन गर्नुहोस्</Button>
          </form>

          <section className="rounded-xl border border-destructive/30 bg-card p-5">
            <h2 className="font-bold text-lg">खाता मेटाउनुहोस्</h2>
            <p className="text-sm text-muted-foreground mt-1">तपाईंको प्रोफाइल, फोटो, फलो र सेभ गरिएका खोज स्थायी रूपमा मेटिन्छन्; टिप्पणीहरूबाट नाम हटाइन्छ।</p>
            <Button type="button" variant="destructive" className="mt-3" onClick={deleteAccount}>खाता स्थायी रूपमा मेटाउनुहोस्</Button>
          </section>
        </div>
      </main>
    </SiteLayout>
  );
};

export default ProfilePage;
