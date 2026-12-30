import { useEffect, useState } from "react";
import { RotateCcw, BarChart3, Building2, ImageIcon, Loader2, Pin, Plug, Save, Search, Rss, Type as TypeIcon, LayoutTemplate, UserCircle } from "lucide-react";
import FontsPanel from "@/components/admin/FontsPanel";
import HeaderFooterPanel from "@/components/admin/HeaderFooterPanel";
import AuthorProfilePanel from "@/components/admin/AuthorProfilePanel";
import { Field, ImageSetting, Switch, settingsField as field } from "@/components/admin/SettingsFields";
import { useSearchParams } from "@/lib/router-compat";
import { MENUS_KEY, menuProblem } from "@/lib/menus";
import { isSafeSocialUrl } from "@/lib/socialLinks";
import { CUSTOM_FONTS_KEY } from "@/lib/customFonts";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";
import { useStickyMenu } from "@/hooks/useStickyMenu";
import { adsenseSlotKey, useSaveSettings, useSiteSettings, type SettingsMap } from "@/hooks/useSettings";
import { HIDDEN_SOCIAL, resolveBrand, SOCIAL_KEYS } from "@/hooks/useBrand";
import NewsSourcesPanel from "@/components/admin/NewsSourcesPanel";
import { AD_SLOTS } from "@/hooks/useAds";

const EMPTY_SETTINGS: SettingsMap = {};

const TABS = [
  { id: "general", label: "General", icon: Building2 },
  { id: "media", label: "Logo & Images", icon: ImageIcon },
  { id: "layout", label: "Header & Footer", icon: LayoutTemplate },
  { id: "author", label: "Author Profile", icon: UserCircle },
  { id: "sources", label: "News Sources", icon: Rss },
  { id: "google", label: "Integrations", icon: Plug },
  { id: "fonts", label: "Fonts", icon: TypeIcon },
  { id: "prefs", label: "Preferences", icon: Pin },
] as const;

const MEDIA = [
  { key: "brand_logo", label: "Header Logo", hint: "Square PNG, at least 256 × 256 px" },
  { key: "brand_footer_logo", label: "Footer Logo", hint: "Leave blank to use the header logo." },
  { key: "brand_favicon", label: "Favicon", hint: "Browser tab icon, 64 × 64 px PNG" },
  { key: "brand_placeholder", label: "Default Post Image", hint: "Used for posts without an image; 16:9 ratio." },
  { key: "brand_og_image", label: "Social Share Image", hint: "Default Facebook/X share image, 1200 × 630 px" },
];

/** Uploads into the private branding folder and returns a long-lived link. */
async function uploadSiteAsset(file: File, key: string) {
  if (!file.type.startsWith("image/")) throw new Error("Upload an image file only.");
  if (file.size > 5 * 1024 * 1024) throw new Error("File must be no larger than 5 MB.");
  const path = `${key}/${Date.now()}.${file.name.split(".").pop() || "png"}`;
  const { error } = await supabase.storage.from("site-assets").upload(path, file, { upsert: true, contentType: file.type });
  if (error) throw error;
  const { data, error: e2 } = await supabase.storage.from("site-assets").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  if (e2 || !data) throw e2 ?? new Error("Unable to create the file URL.");
  return data.signedUrl;
}

type TabId = (typeof TABS)[number]["id"];

/** `only` opens one section as its own page (used by Header & Footer in the side menu). */
const AdminSettings = ({ only }: { only?: TabId }) => {
  const { sticky, setSticky } = useStickyMenu();
  const { isAdmin, can, loading: authLoading } = useAuth();
  const { data: settings = EMPTY_SETTINGS, isLoading } = useSiteSettings();
  const save = useSaveSettings();
  const [params, setParams] = useSearchParams();
  // Everyone in the newsroom can edit their own author profile; the rest needs the settings permission.
  const canManage = isAdmin || can("settings.manage");
  const tabs = canManage ? TABS : TABS.filter((t) => t.id === "author");
  const tab: TabId = only ?? tabs.find((t) => t.id === params.get("tab"))?.id ?? tabs[0]?.id ?? "author";
  const [form, setForm] = useState<SettingsMap>({});
  const [uploading, setUploading] = useState<string | null>(null);

  useEffect(() => setForm(settings), [settings]);
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));
  const brand = resolveBrand(form);
  const dirty = Object.keys({ ...settings, ...form }).some((k) => (form[k] ?? "") !== (settings[k] ?? ""));

  const changes = Object.keys({ ...settings, ...form }).filter((k) => (form[k] ?? "") !== (settings[k] ?? "")).length;
  const submit = () => {
    const menuError = form[MENUS_KEY] === settings[MENUS_KEY] ? null : menuProblem(form[MENUS_KEY]);
    const social = SOCIAL_KEYS.find((s) => { const v = (form[s.key] ?? "").trim(); return v && v !== HIDDEN_SOCIAL && v !== settings[s.key] && !isSafeSocialUrl(v); });
    if (menuError || social) { toast.error(menuError ?? `${social?.name}: enter a full https:// address.`); return; }
    save.mutate(Object.fromEntries(Object.entries(form).filter(([key,value])=>value!==settings[key])), {
      onSuccess: () => toast.success("Settings saved and applied to the website."),
      onError: (e) => toast.error((e as Error).message),
    });
  };
  // Ctrl/Cmd+S saves; warn before leaving with unsaved edits.
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") { e.preventDefault(); if (dirty && !save.isPending) submit(); }
    };
    const onLeave = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("keydown", onKey);
    window.addEventListener("beforeunload", onLeave);
    return () => { window.removeEventListener("keydown", onKey); window.removeEventListener("beforeunload", onLeave); };
  });

  const onUpload = async (key: string, file?: File | undefined) => {
    if (!file) return;
    setUploading(key);
    try {
      set(key, await uploadSiteAsset(file, key));
      toast.success("Image uploaded. Save Changes to apply it.");
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setUploading(null);
    }
  };

  const imageSetting = (m: (typeof MEDIA)[number]) => (
    <ImageSetting key={m.key} label={m.label} hint={m.hint} custom={!!form[m.key]} busy={uploading === m.key}
      src={{ brand_logo: brand.logo, brand_footer_logo: brand.footerLogo, brand_favicon: brand.favicon, brand_placeholder: brand.placeholder, brand_og_image: brand.ogImage }[m.key]}
      onFile={(file) => void onUpload(m.key, file)} onReset={() => set(m.key, "")} />
  );

  if (only && !authLoading && !canManage) {
    return <div className="ok-surface mx-auto max-w-md p-10 text-center"><h1 className="text-xl font-bold text-foreground">Settings are for administrators</h1><p className="mt-2 text-sm text-muted-foreground">Your role can't change website settings. Ask an Admin if you need access.</p></div>;
  }

  if (isLoading) return <div className="space-y-4 p-6" role="status" aria-label="Loading"><div className="h-8 w-48 animate-pulse rounded-sm bg-muted" /><div className="h-64 animate-pulse rounded-lg bg-muted" /></div>;

  return (
    <div className="space-y-6 pb-24">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">{only ? "Header & Footer" : "Settings"}</h1>
          <p className="mt-1 text-sm text-muted-foreground">{only ? "Edit the menu, logo and details every page shows at the top and bottom, then click Save Changes." : canManage ? "Manage site identity, images, your author profile and Google integrations." : "Manage how you appear on the website."}</p>
        </div>
      </div>

      <div className={only ? "" : "grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]"}>
        {!only && <nav className="flex gap-1 overflow-x-auto lg:flex-col" aria-label="Settings sections">
          {tabs.map((t) => (
            <button key={t.id} aria-current={tab === t.id ? "page" : undefined} onClick={() => setParams({ tab: t.id }, { replace: true })}
              className={`flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-colors ${tab === t.id ? "bg-accent/10 text-accent" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`}>
              <t.icon className="h-4 w-4" /> {t.label}
            </button>
          ))}
        </nav>}

        <div className="ok-surface min-w-0 space-y-5 p-5 sm:p-6">
          {tab === "general" && (
            <>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Site Title"><input className={field} value={form["brand_name"] ?? ""} placeholder={brand.name} onChange={(e) => set("brand_name", e.target.value)} /></Field>
                <Field label="Full Name / Tagline"><input className={field} value={form["brand_full_name"] ?? ""} placeholder={brand.fullName} onChange={(e) => set("brand_full_name", e.target.value)} /></Field>
              </div>
              <Field label="Description" hint="Shown in search and social previews; aim for 160 characters or fewer.">
                <textarea rows={3} className={field} value={form["brand_description"] ?? ""} placeholder={brand.description} onChange={(e) => set("brand_description", e.target.value)} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone"><input className={field} value={form["brand_phone"] ?? ""} placeholder={brand.phone} onChange={(e) => set("brand_phone", e.target.value)} /></Field>
                <Field label="Email"><input type="email" className={field} value={form["brand_email"] ?? ""} placeholder="info@example.com" onChange={(e) => set("brand_email", e.target.value)} /></Field>
                <Field label="Website"><input className={field} value={form["brand_website"] ?? ""} placeholder={brand.website} onChange={(e) => set("brand_website", e.target.value)} /></Field>
                <Field label="Address"><input className={field} value={form["brand_address"] ?? ""} placeholder="Kathmandu, Nepal" onChange={(e) => set("brand_address", e.target.value)} /></Field>
              </div>
              <p className="text-xs text-muted-foreground">Blank fields use the current default details.</p>
            </>
          )}

          {tab === "media" && (
            <div className="grid gap-4 sm:grid-cols-2">
              {MEDIA.map(imageSetting)}
            </div>
          )}

          {tab === "sources" && <NewsSourcesPanel />}

          {tab === "google" && (
            <div className="space-y-6">
              <section className="space-y-3">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 font-bold text-foreground"><BarChart3 className="h-4 w-4 text-accent" /> Google Analytics (GA4)</h2>
                  <Switch label="Google Analytics" on={form["ga_enabled"] === "true"} onChange={(v) => set("ga_enabled", String(v))} />
                </div>
                <Field label="Measurement ID" hint="Find this in Analytics → Admin → Data streams, e.g. G-AB12CD34EF.">
                  <input className={field} value={form["ga_id"] ?? ""} placeholder="G-XXXXXXXXXX" onChange={(e) => set("ga_id", e.target.value.trim())} />
                </Field>
              </section>
              <section className="space-y-3 border-t border-border pt-5">
                <h2 className="flex items-center gap-2 font-bold text-foreground"><Search className="h-4 w-4 text-accent" /> Google Search Console</h2>
                <Field label="Verification code" hint="Paste the HTML tag content value or full verification meta tag from Search Console.">
                  <input className={field} value={form["gsc_verification"] ?? ""} placeholder='<meta name="google-site-verification" content="…">' onChange={(e) => set("gsc_verification", e.target.value)} />
                </Field>
              </section>
              <section className="space-y-3 border-t border-border pt-5">
                <div className="flex items-center justify-between gap-3">
                  <h2 className="flex items-center gap-2 font-bold text-foreground"><Plug className="h-4 w-4 text-accent" /> Google AdSense</h2>
                  <Switch label="Google AdSense" on={form["adsense_enabled"] === "true"} onChange={(v) => set("adsense_enabled", String(v))} />
                </div>
                <Field label="Publisher ID" hint="Find this in AdSense → Account, e.g. ca-pub-1234567890123456.">
                  <input className={field} value={form["adsense_client"] ?? ""} placeholder="ca-pub-XXXXXXXXXXXXXXXX" onChange={(e) => set("adsense_client", e.target.value.trim())} />
                </Field>
                <details className="rounded-lg border border-border p-3">
                  <summary className="cursor-pointer text-sm font-semibold">Ad Unit IDs by Placement</summary>
                  <p className="mt-2 text-xs text-muted-foreground">AdSense appears only in placements without a custom ad.</p>
                  <div className="mt-3 grid gap-3 sm:grid-cols-2">
                    {AD_SLOTS.map((s) => (
                      <Field key={s.key} label={s.label}>
                        <input className={field} value={form[adsenseSlotKey(s.key)] ?? ""} placeholder="1234567890" onChange={(e) => set(adsenseSlotKey(s.key), e.target.value.trim())} />
                      </Field>
                    ))}
                  </div>
                </details>
              </section>
            </div>
          )}

          {tab === "layout" && <HeaderFooterPanel form={form} set={set} logo={(key) => { const m = MEDIA.find((x) => x.key === key); return m ? imageSetting(m) : null; }} />}

          {tab === "author" && <AuthorProfilePanel />}

          {tab === "fonts" && (
            <FontsPanel value={form[CUSTOM_FONTS_KEY] ?? ""} onChange={(v) => set(CUSTOM_FONTS_KEY, v)} />
          )}

          {tab === "prefs" && (
            <div className="flex items-center gap-4">
              <div className="min-w-0 flex-1">
                <p className="font-semibold text-foreground">Sticky Navigation</p>
                <p className="text-sm text-muted-foreground">Keep the main navigation at the top while scrolling.</p>
              </div>
              <Switch label="Sticky Navigation" on={sticky} onChange={setSticky} />
            </div>
          )}
        </div>
      </div>

      {canManage && (tab !== "author" || dirty) && <div className="fixed bottom-4 right-4 z-40 flex justify-end">
        <div className={`flex items-center gap-3 rounded-xl border bg-card/95 px-4 py-3 shadow-lg backdrop-blur ${dirty ? "border-accent" : "border-border"}`}>
          <span className={`hidden text-sm sm:inline ${dirty ? "font-semibold text-foreground" : "text-muted-foreground"}`}>
            {dirty ? `${changes} unsaved change${changes > 1 ? "s" : ""}` : "All changes saved"}
            {dirty && <span className="ml-2 hidden text-xs font-normal text-muted-foreground lg:inline">Ctrl+S</span>}
          </span>
          <button type="button" onClick={() => setForm(settings)} disabled={!dirty || save.isPending}
            className="inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary disabled:opacity-40">
            <RotateCcw className="h-4 w-4" /> Cancel
          </button>
          <button type="button" onClick={submit} disabled={!dirty || save.isPending}
            className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground hover:bg-accent/90 disabled:opacity-40">
            {save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save Changes
          </button>
        </div>
      </div>}
    </div>
  );
};

export default AdminSettings;
