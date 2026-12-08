import { Link, useLocation } from "@/lib/router-compat";
import { Facebook, Twitter, Youtube, Instagram, Phone, Globe, Mail, MapPin, Music2 } from "lucide-react";

const ICONS: Record<string, typeof Facebook> = { Facebook, X: Twitter, YouTube: Youtube, Instagram, TikTok: Music2 };
import { useCategories } from "@/hooks/useNews";
import { useBrand } from "@/hooks/useBrand";
import BrandLogo from "./BrandLogo";
import { useSiteSettings } from "@/hooks/useSettings";
import { FOOTER_LAYOUT_KEY, resolveFooterLayout } from "@/lib/siteLayouts";
import { DEFAULT_FOOTER_LINKS, MENUS_KEY, isInternal, isSafeMenuUrl, parseMenus, usePreviewMenus } from "@/lib/menus";
import { Bell } from "lucide-react";
import { useLayoutOptions } from "@/hooks/useLayoutOptions";
import { useResolvedAppearance } from "@/hooks/useAppearance";
import { appearanceLayout, copyrightText } from "@/lib/appearance";
import { catalogueMenus } from "@/lib/menuCatalogue";

const linkClass = "text-primary-foreground/70 hover:text-primary-foreground transition-colors";

const Footer = () => {
  const { data: categories = [] } = useCategories();
  const BRAND = useBrand();
  const { data: siteSettings } = useSiteSettings();
  const location = useLocation();
  const appearance = useResolvedAppearance("footer");
  // ?previewFooter=<id> lets the newsroom preview a design before saving it.
  const layout = resolveFooterLayout(appearance ? appearanceLayout("footer", appearance.preset) : new URLSearchParams(location.search.replace(/^\?+/, "")).get("previewFooter") || siteSettings?.[FOOTER_LAYOUT_KEY]);
  const year = new Date().getFullYear();
  const legacyOpts = useLayoutOptions(location.search);
  const opts = appearance?.options ?? legacyOpts;

  const socials = !opts.footerSocial ? null : (
    <div className="flex flex-wrap items-center justify-center gap-2">
      {BRAND.socials.map((s) => { const Icon = ICONS[s.name] ?? Globe; return (
        <a key={s.name} href={s.url} target="_blank" rel="noopener noreferrer" aria-label={s.name}
          className="grid h-9 w-9 place-items-center rounded-full border border-primary-foreground/15 text-primary-foreground/70 transition-all hover:-translate-y-0.5 hover:border-primary-foreground/35 hover:text-primary-foreground">
          <Icon className="w-4 h-4" />
        </a>
      ); })}
    </div>
  );
  const defaultQuick = DEFAULT_FOOTER_LINKS.map((l) => ({ to: l.url, label: l.label }));
  // Footer menu from Settings → Menus; standard links until the admin saves one.
  const previewMenus = usePreviewMenus(location.search);
  const menu = catalogueMenus(previewMenus ?? siteSettings?.[MENUS_KEY], undefined, appearance?.menuId).footer.filter((m) => m.enabled !== false && isSafeMenuUrl(m.url));
  const quick = menu.length ? menu.map((m) => ({ to: m.url, label: m.label })) : defaultQuick;
  const FLink = ({ to, label, className = linkClass }: { to: string; label: string; className?: string | undefined }) =>
    isInternal(to) ? <Link to={to} className={className}>{label}</Link> : <a href={to} target="_blank" rel="noopener noreferrer" className={className}>{label}</a>;
  const copyright = <span>{copyrightText((opts.footerCopyright.trim() || legacyOpts.footerCopyright.trim()),year,BRAND.name) || `© ${year} ${BRAND.name}। सर्वाधिकार सुरक्षित।`}</span>;
  const contactList = !opts.footerContact ? null : (
    <ul className="space-y-3 text-sm text-primary-foreground/70">
      <li className="flex items-start gap-2.5"><Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary-light" /><a href={BRAND.phoneHref} className={linkClass}>{BRAND.phone}</a></li>
      {BRAND.email && <li className="flex items-start gap-2.5"><Mail className="mt-0.5 h-4 w-4 shrink-0 text-primary-light" /><a href={`mailto:${BRAND.email}`} className={linkClass}>{BRAND.email}</a></li>}
      {BRAND.address && <li className="flex items-start gap-2.5"><MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-light" /><span>{BRAND.address}</span></li>}
      <li className="flex items-start gap-2.5"><Globe className="mt-0.5 h-4 w-4 shrink-0 text-primary-light" /><a href={BRAND.website} className={linkClass}>{BRAND.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}</a></li>
    </ul>
  );
  const heading = (t: string) => <h3 className="mb-4 border-b border-primary-foreground/15 pb-2 text-sm font-bold text-primary-foreground">{t}</h3>;

  if (layout === "newsletter") {
    return (
      <footer id="site-footer" data-layout={layout} className="ok-ink-band mt-14 border-t-4 border-primary-light">
        <div className="container mx-auto grid grid-cols-2 gap-x-6 gap-y-9 px-4 py-10 md:grid-cols-3 lg:grid-cols-5 lg:gap-10 lg:py-14">
          <div className="col-span-2 md:col-span-3 lg:col-span-1"><Link to="/" aria-label={`${BRAND.name} — होमपेज`}><BrandLogo compact footer /></Link><div className="mt-4 [&>div]:justify-start">{socials}</div></div>
          <div hidden={!opts.footerCategories}>{heading("श्रेणीहरू")}<ul className="space-y-2.5 text-sm">{categories.slice(0, 7).map((c) => <li key={c.id}><Link to={`/category/${c.slug}`} className={linkClass}>{c.name_np}</Link></li>)}</ul></div>
          <div hidden={!opts.footerLinks}>{heading("लिंकहरू")}<ul className="space-y-2.5 text-sm">{quick.map((l) => <li key={l.to + l.label}><FLink {...l} /></li>)}</ul></div>
          <div className="col-span-2 md:col-span-1">{opts.footerContact && heading("सम्पर्क")}{contactList}</div>
          <div className="col-span-2 md:col-span-3 lg:col-span-1 rounded-xl border border-primary-foreground/15 bg-primary-foreground/5 p-5">
            <Bell className="h-6 w-6 text-primary-light" />
            <p className="mt-3 font-bold text-primary-foreground">समाचार सूचना पाउनुहोस्</p>
            <p className="mt-1 text-sm text-primary-foreground/70">मनपर्ने विषय सेभ गरी नयाँ समाचार आउँदा सूचना पाउनुहोस्।</p>
            <Link to="/search#saved" className="mt-4 inline-flex rounded-lg bg-primary-foreground px-4 py-2 text-sm font-bold text-primary hover:bg-primary-foreground/90">सुरु गर्नुहोस्</Link>
          </div>
        </div>
        <div className="border-t border-primary-foreground/10 py-4 text-center text-xs text-primary-foreground/50">{copyright}</div>
      </footer>
    );
  }

  if (layout === "brand") {
    return (
      <footer id="site-footer" data-layout={layout} className="ok-ink-band mt-14 border-t-4 border-primary-light">
        <div className="container mx-auto grid gap-10 px-4 py-12 lg:grid-cols-[1.6fr_1fr_1fr] lg:py-16">
          <div>
            <Link to="/" aria-label={`${BRAND.name} — होमपेज`} className="inline-block [&_img]:max-h-24"><BrandLogo footer /></Link>
            <div className="mt-6 [&>div]:justify-start">{socials}</div>
            <div className="mt-6">{contactList}</div>
          </div>
          <div className="grid grid-cols-2 gap-6 lg:col-span-2">
            <div hidden={!opts.footerCategories}>{heading("श्रेणीहरू")}<ul className="space-y-2.5 text-sm">{categories.slice(0, 9).map((c) => <li key={c.id}><Link to={`/category/${c.slug}`} className={linkClass}>{c.name_np}</Link></li>)}</ul></div>
            <div hidden={!opts.footerLinks}>{heading("लिंकहरू")}<ul className="space-y-2.5 text-sm">{quick.map((l) => <li key={l.to + l.label}><FLink {...l} /></li>)}</ul></div>
          </div>
        </div>
        <div className="border-t border-primary-foreground/10 py-4 text-center text-xs text-primary-foreground/50">{copyright}</div>
      </footer>
    );
  }

  if (layout === "rich") {
    return (
      <footer id="site-footer" data-layout={layout} className="ok-ink-band mt-14 border-t-4 border-primary-light">
        <div className="border-b border-primary-foreground/10">
          <div className="container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-6 md:flex-row">
            <Link to="/" aria-label={`${BRAND.name} — होमपेज`} className="[&_img]:max-h-14"><BrandLogo compact footer /></Link>
            {socials}
          </div>
        </div>
        <div className="container mx-auto px-4 py-10">
          <div hidden={!opts.footerCategories}>
            {heading("सबै श्रेणी")}
            <ul className="mb-10 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-3 lg:grid-cols-6">{categories.map((c) => <li key={c.id}><Link to={`/category/${c.slug}`} className={linkClass}>{c.name_np}</Link></li>)}</ul>
          </div>
          <div className="grid gap-8 md:grid-cols-2">
            <div hidden={!opts.footerLinks}>{heading("लिंकहरू")}<nav hidden={!opts.footerLinks} aria-label="फुटर लिंक" className="flex flex-wrap gap-x-5 gap-y-2 text-sm">{quick.map((l) => <FLink key={l.to + l.label} {...l} />)}</nav></div>
            <div>{opts.footerContact && heading("सम्पर्क")}{contactList}</div>
          </div>
        </div>
        <div className="border-t border-primary-foreground/10 py-4 text-center text-xs text-primary-foreground/50">{copyright}</div>
      </footer>
    );
  }

  if (layout === "centered") {
    return (
      <footer id="site-footer" data-layout={layout} className="ok-ink-band mt-14 border-t-4 border-primary-light">
        <div className="container mx-auto flex flex-col items-center gap-6 px-4 py-12 text-center">
          <Link to="/" aria-label={`${BRAND.name} — होमपेज`}><BrandLogo compact footer /></Link>
          {socials}
          <nav hidden={!opts.footerLinks} aria-label="फुटर लिंक" className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm">
            {quick.map((l) => <FLink key={l.to + l.label} {...l} />)}
          </nav>
          <nav hidden={!opts.footerCategories} aria-label="श्रेणीहरू" className="flex flex-wrap justify-center gap-2 text-xs">
            {categories.slice(0, 10).map((c) => <Link key={c.id} to={`/category/${c.slug}`} className="rounded-full border border-primary-foreground/15 px-3 py-1 text-primary-foreground/70 hover:border-primary-foreground/40 hover:text-primary-foreground">{c.name_np}</Link>)}
          </nav>
          <p className="text-xs text-primary-foreground/50">{copyright}{opts.footerContact && <> · <a href={BRAND.phoneHref} className="hover:text-primary-foreground">{BRAND.phone}</a></>}</p>
        </div>
      </footer>
    );
  }

  if (layout === "compact") {
    return (
      <footer id="site-footer" data-layout={layout} className="ok-ink-band mt-14 border-t-4 border-primary-light">
        <div className="container mx-auto flex flex-col items-center justify-between gap-5 px-4 py-6 lg:flex-row">
          <Link to="/" aria-label={`${BRAND.name} — होमपेज`} className="[&_img]:max-h-12"><BrandLogo compact footer /></Link>
          <nav hidden={!opts.footerLinks} aria-label="फुटर लिंक" className="flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-sm">
            {quick.map((l) => <FLink key={l.to + l.label} {...l} />)}
          </nav>
          {socials}
        </div>
        {(opts.footerCategories || opts.footerContact) && (
          <div className="container mx-auto flex flex-col items-center gap-3 px-4 pb-5 text-xs lg:flex-row lg:justify-between">
            <nav hidden={!opts.footerCategories} aria-label="श्रेणीहरू" className="flex flex-wrap justify-center gap-x-4 gap-y-1.5">
              {categories.slice(0, 8).map((c) => <Link key={c.id} to={`/category/${c.slug}`} className={linkClass}>{c.name_np}</Link>)}
            </nav>
            {opts.footerContact && <p className="flex flex-wrap justify-center gap-x-4 gap-y-1 text-primary-foreground/70"><a href={BRAND.phoneHref} className="hover:text-primary-foreground">{BRAND.phone}</a><a href={`mailto:${BRAND.email}`} className="hover:text-primary-foreground">{BRAND.email}</a></p>}
          </div>
        )}
        <div className="border-t border-primary-foreground/10 py-3 text-center text-xs text-primary-foreground/50">{copyright}</div>
      </footer>
    );
  }

  return (
    <footer id="site-footer" data-layout={layout} className="ok-ink-band mt-14 border-t-4 border-primary-light">
      <div className="container mx-auto grid grid-cols-2 gap-x-6 gap-y-9 px-4 py-10 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1.15fr] lg:gap-12 lg:py-14">
        {/* 1 — brand (full width on phones so the two link lists sit side by side) */}
        <div className="col-span-2 sm:col-span-1">
          <Link to="/" aria-label={`${BRAND.name} — होमपेज`}><BrandLogo compact footer /></Link>
          <div className="mt-4 flex items-center gap-2" hidden={!opts.footerSocial}>
            {BRAND.socials.map((s) => { const Icon = ICONS[s.name] ?? Globe; return (
              <a
                key={s.name}
                href={s.url}
                target="_blank" rel="noopener noreferrer"
                aria-label={s.name}
                 className="grid h-9 w-9 place-items-center rounded-full border border-primary-foreground/15 text-primary-foreground/70 transition-colors hover:border-primary-foreground/35 hover:text-primary-foreground"
              >
                <Icon className="w-4 h-4" />
              </a>
            ); })}
          </div>
        </div>

        {/* 2 — categories */}
        <div hidden={!opts.footerCategories}>
           <h3 className="mb-4 border-b border-primary-foreground/15 pb-2 text-sm font-bold text-primary-foreground">श्रेणीहरू</h3>
          <ul className="space-y-2.5 text-sm">
            {categories.slice(0, 8).map((cat) => (
              <li key={cat.id}>
                <Link to={`/category/${cat.slug}`} className={linkClass}>
                  {cat.name_np}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* 3 — quick links */}
        <div hidden={!opts.footerLinks}>
           <h3 className="mb-4 border-b border-primary-foreground/15 pb-2 text-sm font-bold text-primary-foreground">लिंकहरू</h3>
          <ul className="space-y-2.5 text-sm">
            {quick.map((l) => <li key={l.to + l.label}><FLink {...l} /></li>)}
          </ul>
        </div>

        {/* 4 — contact + newsletter */}
        <div className="col-span-2 sm:col-span-1">
           {opts.footerContact && <>
           <h3 className="mb-4 border-b border-primary-foreground/15 pb-2 text-sm font-bold text-primary-foreground">सम्पर्क</h3>
          <ul className="space-y-3 text-sm text-primary-foreground/70">
            <li className="flex items-start gap-2.5">
               <Globe className="w-4 h-4 mt-0.5 text-primary-light shrink-0" /> <a href={BRAND.website} className={linkClass}>{BRAND.website.replace(/^https?:\/\//, "").replace(/\/$/, "")}</a>
            </li>
            <li className="flex items-start gap-2.5">
               <Phone className="w-4 h-4 mt-0.5 text-primary-light shrink-0" /> <a href={BRAND.phoneHref} className={linkClass}>{BRAND.phone}</a>
            </li>
            {BRAND.email && (
              <li className="flex items-start gap-2.5">
                <Mail className="w-4 h-4 mt-0.5 text-primary-light shrink-0" /> <a href={`mailto:${BRAND.email}`} className={linkClass}>{BRAND.email}</a>
              </li>
            )}
            {BRAND.address && (
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 mt-0.5 text-primary-light shrink-0" /> <span>{BRAND.address}</span>
              </li>
            )}
          </ul>
           </>}

          <Link to="/search#saved" className="mt-5 inline-block text-sm font-semibold text-primary-foreground hover:underline">समाचार सूचना</Link>
        </div>
      </div>

      <div className="border-t border-primary-foreground/10">
         <div className="container mx-auto flex flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-primary-foreground/50 sm:flex-row sm:text-left">
          {copyright}
          <span className="flex flex-wrap items-center justify-center gap-x-4 gap-y-1">
            <Link to="/privacy" className="hover:text-primary-foreground">गोपनीयता नीति</Link>
            <Link to="/terms" className="hover:text-primary-foreground">नियम तथा सर्त</Link>
            <span>{BRAND.fullName}</span>
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
