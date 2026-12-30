import { useState, type ReactNode } from "react";
import MenusPanel from "@/components/admin/MenusPanel";
import { Field, Switch, settingsField as field } from "@/components/admin/SettingsFields";
import { HIDDEN_SOCIAL, resolveBrand, SOCIAL_KEYS } from "@/hooks/useBrand";
import type { SettingsMap } from "@/hooks/useSettings";
import { MENUS_KEY } from "@/lib/menus";
import { copyrightText, FOOTER_OPTION_FIELDS, FOOTER_TITLE_FIELDS, HEADER_OPTION_FIELDS, LAYOUT_OPTIONS_KEY, parseLayoutOptions, type LayoutOptions } from "@/lib/siteLayouts";

const Section = ({ title, hint, children }: { title: string; hint?: string; children: ReactNode }) => (
  <section className="space-y-3 border-t border-border pt-5">
    <div><h3 className="font-bold text-foreground">{title}</h3>{hint && <p className="text-xs text-muted-foreground">{hint}</p>}</div>
    {children}
  </section>
);

/** Everything in the website's header and footer in one place; the settings page saves it all together. */
export default function HeaderFooterPanel({ form, set, logo }: { form: SettingsMap; set: (k: string, v: string) => void; logo: (key: "brand_logo" | "brand_footer_logo") => ReactNode }) {
  const [part, setPart] = useState<"primary" | "footer">("primary");
  const brand = resolveBrand(form);
  const opts = parseLayoutOptions(form[LAYOUT_OPTIONS_KEY]);
  const setOpt = <K extends keyof LayoutOptions>(k: K, v: LayoutOptions[K]) => set(LAYOUT_OPTIONS_KEY, JSON.stringify({ ...opts, [k]: v }));
  const year = new Date().getFullYear();
  const header = part === "primary";

  return (
    <div className="space-y-6">
      <div className="inline-flex rounded-lg bg-secondary p-1" role="tablist" aria-label="Choose header or footer">
        {([["primary", "Header"], ["footer", "Footer"]] as const).map(([k, l]) => (
          <button key={k} type="button" role="tab" aria-selected={part === k} onClick={() => setPart(k)} className={`rounded-md px-6 py-2 text-sm font-semibold ${part === k ? "bg-card text-primary shadow-xs" : "text-muted-foreground"}`}>{l}</button>
        ))}
      </div>

      <MenusPanel location={part} value={form[MENUS_KEY]} onChange={(v) => set(MENUS_KEY, v)} />

      <Section title={header ? "Logo" : "Footer logo"}>
        <div className="max-w-sm">{logo(header ? "brand_logo" : "brand_footer_logo")}</div>
      </Section>

      <Section title={header ? "Show in the header" : "Show in the footer"}>
        <div className="grid gap-3 sm:grid-cols-2">
          {(header ? HEADER_OPTION_FIELDS : FOOTER_OPTION_FIELDS).map((o) => (
            <div key={o.key} className="flex items-center gap-3 rounded-lg border border-border p-3">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-foreground">{o.label}</p>
                <p className="text-xs text-muted-foreground">{o.desc}</p>
              </div>
              <Switch label={o.label} on={opts[o.key]} onChange={(v) => setOpt(o.key, v)} />
            </div>
          ))}
        </div>
      </Section>

      {!header && (
        <>
          <Section title="Column headings" hint="Blank uses the heading shown in grey.">
            <div className="grid gap-4 sm:grid-cols-3">
              {FOOTER_TITLE_FIELDS.map((t) => <Field key={t.key} label={t.label}><input className={field} maxLength={60} value={opts[t.key]} placeholder={t.fallback} onChange={(e) => setOpt(t.key, e.target.value)} /></Field>)}
            </div>
          </Section>

          <Section title="About and contact details" hint="Also used in search results and on the Contact page. Blank uses the default.">
            <Field label="Short description"><textarea rows={3} className={field} value={form["brand_description"] ?? ""} placeholder={brand.description} onChange={(e) => set("brand_description", e.target.value)} /></Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Phone"><input className={field} value={form["brand_phone"] ?? ""} placeholder={brand.phone} onChange={(e) => set("brand_phone", e.target.value)} /></Field>
              <Field label="Email"><input type="email" className={field} value={form["brand_email"] ?? ""} placeholder="info@example.com" onChange={(e) => set("brand_email", e.target.value)} /></Field>
              <Field label="Address"><input className={field} value={form["brand_address"] ?? ""} placeholder="Kathmandu, Nepal" onChange={(e) => set("brand_address", e.target.value)} /></Field>
              <Field label="Website"><input className={field} value={form["brand_website"] ?? ""} placeholder={brand.website} onChange={(e) => set("brand_website", e.target.value)} /></Field>
            </div>
          </Section>

          <Section title="Social media links">
            <div className="grid gap-4 sm:grid-cols-2">
              {SOCIAL_KEYS.map((s) => {
                const raw = form[s.key] ?? "", hidden = raw === HIDDEN_SOCIAL;
                const fallback = resolveBrand({}).socials.find((x) => x.name === s.name)?.url ?? "";
                return (
                  <div key={s.key} className="space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <label htmlFor={`social-${s.key}`} className="text-sm font-semibold text-foreground">{s.name}</label>
                      <label className="flex items-center gap-2 text-xs text-muted-foreground"><input type="checkbox" checked={!hidden} aria-label={`Show ${s.name} in footer`} onChange={(e) => set(s.key, e.target.checked ? "" : HIDDEN_SOCIAL)} /> Show</label>
                    </div>
                    <input id={`social-${s.key}`} className={field} disabled={hidden} value={hidden ? "" : raw} placeholder={fallback || "https://"} onChange={(e) => set(s.key, e.target.value)} />
                    {!hidden && !raw.trim() && !fallback && <span className="block text-xs text-muted-foreground">Not shown until you add a link.</span>}
                  </div>
                );
              })}
            </div>
          </Section>

          <Section title="Copyright line">
            <Field label="Copyright text" hint="Use {year} for the current year and {brand} for the site name.">
              <input className={field} maxLength={500} value={opts.footerCopyright} placeholder="© {year} {brand}। सर्वाधिकार सुरक्षित।" onChange={(e) => setOpt("footerCopyright", e.target.value)} />
            </Field>
            <p className="rounded-md bg-secondary px-3 py-2 text-sm text-foreground"><span className="text-xs font-semibold text-muted-foreground">Preview: </span>{copyrightText(opts.footerCopyright.trim(), year, brand.name) || `© ${year} ${brand.name}। सर्वाधिकार सुरक्षित।`}</p>
          </Section>
        </>
      )}
    </div>
  );
}
