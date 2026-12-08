import { useEffect, useMemo, useState } from "react";
import { ChevronDown, Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useSaveSettings, useSiteSettings } from "@/hooks/useSettings";
import { HIDDEN_SOCIAL, resolveBrand, SOCIAL_KEYS } from "@/hooks/useBrand";
import { LAYOUT_OPTIONS_KEY, parseLayoutOptions } from "@/lib/siteLayouts";
import { copyrightText } from "@/lib/appearance";
import { isSafeSocialUrl } from "@/lib/socialLinks";

const field = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:opacity-50";

/**
 * Footer social links and copyright, edited next to the site pages.
 * Writes the same settings the footer designs already read, so there is one source of truth.
 */
const FooterDetailsPanel = () => {
  const { data: settings = {} } = useSiteSettings();
  const save = useSaveSettings();
  const [open, setOpen] = useState(true);
  const [links, setLinks] = useState<Record<string, string>>({});
  const [copyright, setCopyright] = useState("");

  const initial = useMemo(() => {
    const l: Record<string, string> = {};
    for (const s of SOCIAL_KEYS) l[s.key] = settings[s.key] ?? "";
    return { links: l, copyright: parseLayoutOptions(settings[LAYOUT_OPTIONS_KEY]).footerCopyright };
  }, [settings]);
  useEffect(() => { setLinks(initial.links); setCopyright(initial.copyright); }, [initial]);

  const preview = resolveBrand({ ...settings, ...links });
  const year = new Date().getFullYear();
  const copyrightPreview = copyrightText(copyright.trim(), year, preview.name) || `© ${year} ${preview.name}। सर्वाधिकार सुरक्षित।`;
  const dirty = copyright !== initial.copyright || SOCIAL_KEYS.some((s) => (links[s.key] ?? "") !== (initial.links[s.key] ?? ""));

  const submit = () => {
    for (const s of SOCIAL_KEYS) {
      const v = (links[s.key] ?? "").trim();
      if (v && v !== HIDDEN_SOCIAL && !isSafeSocialUrl(v)) { toast.error(`${s.name}: enter a full https:// address.`); return; }
    }
    if (copyright.length > 500) { toast.error("Copyright text must be 500 characters or fewer."); return; }
    const values: Record<string, string> = {};
    for (const s of SOCIAL_KEYS) if ((links[s.key] ?? "") !== (initial.links[s.key] ?? "")) values[s.key] = (links[s.key] ?? "").trim();
    if (copyright !== initial.copyright) values[LAYOUT_OPTIONS_KEY] = JSON.stringify({ ...parseLayoutOptions(settings[LAYOUT_OPTIONS_KEY]), footerCopyright: copyright.trim() });
    save.mutate(values, {
      onSuccess: () => toast.success("Footer details saved and live on the website."),
      onError: (e) => toast.error((e as Error).message),
    });
  };

  return (
    <section className="ok-surface rounded-lg border border-border" aria-labelledby="footer-details-title">
      <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} className="flex w-full items-center justify-between gap-3 px-4 py-3 text-left">
        <span>
          <span id="footer-details-title" className="block text-base font-bold text-foreground">Footer details</span>
          <span className="block text-xs text-muted-foreground">Social links and copyright line shown in every footer design.</span>
        </span>
        <ChevronDown className={`h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}`} />
      </button>
      {open && (
        <div className="space-y-5 border-t border-border px-4 py-4">
          <div className="grid gap-4 md:grid-cols-2">
            {SOCIAL_KEYS.map((s) => {
              const raw = links[s.key] ?? "";
              const hidden = raw === HIDDEN_SOCIAL;
              const fallback = resolveBrand({}).socials.find((x) => x.name === s.name)?.url ?? "";
              return (
                <div key={s.key} className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <label htmlFor={`social-${s.key}`} className="text-sm font-semibold text-foreground">{s.name}</label>
                    <label className="flex items-center gap-2 text-xs text-muted-foreground">
                      <input type="checkbox" checked={!hidden} onChange={(e) => setLinks((l) => ({ ...l, [s.key]: e.target.checked ? "" : HIDDEN_SOCIAL }))} aria-label={`Show ${s.name} in footer`} />
                      Show
                    </label>
                  </div>
                  <input id={`social-${s.key}`} className={field} disabled={hidden} value={hidden ? "" : raw} placeholder={fallback || "https://"} onChange={(e) => setLinks((l) => ({ ...l, [s.key]: e.target.value }))} />
                  <span className="block text-xs text-muted-foreground">{hidden ? "Hidden from the footer." : raw.trim() ? "Custom link." : fallback ? "Blank uses the default link shown." : "Blank hides this network."}</span>
                </div>
              );
            })}
          </div>
          <div className="space-y-1.5">
            <label htmlFor="footer-copyright" className="text-sm font-semibold text-foreground">Copyright text</label>
            <input id="footer-copyright" className={field} maxLength={500} value={copyright} placeholder="© {year} {brand}। सर्वाधिकार सुरक्षित।" onChange={(e) => setCopyright(e.target.value)} />
            <span className="block text-xs text-muted-foreground">Use {"{year}"} for the current year and {"{brand}"} for the site name. Blank uses the default line.</span>
            <p className="rounded-md bg-secondary px-3 py-2 text-sm text-foreground"><span className="text-xs font-semibold text-muted-foreground">Preview: </span>{copyrightPreview}</p>
          </div>
          <div className="flex flex-wrap items-center justify-end gap-2">
            {dirty && <Button variant="outline" onClick={() => { setLinks(initial.links); setCopyright(initial.copyright); }}>Discard</Button>}
            <Button onClick={submit} disabled={!dirty || save.isPending}>{save.isPending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Save footer details</Button>
          </div>
        </div>
      )}
    </section>
  );
};

export default FooterDetailsPanel;
