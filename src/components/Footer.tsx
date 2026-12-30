import { Link } from "@/lib/router-compat";
import { Facebook, Twitter, Youtube, Instagram, Phone, Globe, Mail, MapPin, Music2 } from "lucide-react";

const ICONS: Record<string, typeof Facebook> = { Facebook, X: Twitter, YouTube: Youtube, Instagram, TikTok: Music2 };
import { useCategories } from "@/hooks/useNews";
import { useBrand } from "@/hooks/useBrand";
import BrandLogo from "./BrandLogo";
import { useSiteSettings } from "@/hooks/useSettings";
import { copyrightText } from "@/lib/siteLayouts";
import { DEFAULT_FOOTER_LINKS, MENUS_KEY, isInternal, isSafeMenuUrl } from "@/lib/menus";
import { useLayoutOptions } from "@/hooks/useLayoutOptions";
import { catalogueMenus } from "@/lib/menuCatalogue";

const linkClass = "text-primary-foreground/70 hover:text-primary-foreground transition-colors";

const Footer = () => {
  const { data: categories = [] } = useCategories();
  const BRAND = useBrand();
  const { data: siteSettings } = useSiteSettings();
  const year = new Date().getFullYear();
  const opts = useLayoutOptions();

  const defaultQuick = DEFAULT_FOOTER_LINKS.map((l) => ({ to: l.url, label: l.label }));
  // Footer links from Settings → Header & Footer; standard links until the admin saves some.
  const menu = catalogueMenus(siteSettings?.[MENUS_KEY]).footer.filter((m) => m.enabled !== false && isSafeMenuUrl(m.url));
  const quick = menu.length ? menu.map((m) => ({ to: m.url, label: m.label, newTab: m.newTab })) : defaultQuick;
  const FLink = ({ to, label, newTab, className = linkClass }: { to: string; label: string; newTab?: boolean | undefined; className?: string | undefined }) => {
    const tab = newTab ?? !isInternal(to) ? { target: "_blank", rel: "noopener noreferrer" } : {};
    return isInternal(to) ? <Link to={to} className={className} {...tab}>{label}</Link> : <a href={to} className={className} {...tab}>{label}</a>;
  };
  const copyright = <span>{copyrightText(opts.footerCopyright.trim(), year, BRAND.name) || `© ${year} ${BRAND.name}। सर्वाधिकार सुरक्षित।`}</span>;

  return (
    <footer id="site-footer" className="ok-ink-band mt-14 border-t-4 border-primary-light">
      <div className="container mx-auto grid grid-cols-2 gap-x-6 gap-y-9 px-4 py-10 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1.15fr] lg:gap-12 lg:py-14">
        {/* 1 — brand (full width on phones so the two link lists sit side by side) */}
        <div className="col-span-2 sm:col-span-1">
          <Link to="/" aria-label={`${BRAND.name} — होमपेज`}><BrandLogo compact footer /></Link>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary-foreground/70">{BRAND.description}</p>
          <div className="mt-4 flex flex-wrap items-center gap-2" hidden={!opts.footerSocial}>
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
           <h3 className="mb-4 border-b border-primary-foreground/15 pb-2 text-sm font-bold text-primary-foreground">{opts.footerCategoriesTitle.trim() || "श्रेणीहरू"}</h3>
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
           <h3 className="mb-4 border-b border-primary-foreground/15 pb-2 text-sm font-bold text-primary-foreground">{opts.footerLinksTitle.trim() || "लिंकहरू"}</h3>
          <ul className="space-y-2.5 text-sm">
            {quick.map((l) => <li key={l.to + l.label}><FLink {...l} /></li>)}
          </ul>
        </div>

        {/* 4 — contact + newsletter */}
        <div className="col-span-2 sm:col-span-1">
           {opts.footerContact && <>
           <h3 className="mb-4 border-b border-primary-foreground/15 pb-2 text-sm font-bold text-primary-foreground">{opts.footerContactTitle.trim() || "सम्पर्क"}</h3>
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
            <a href="#site-top" className="hover:text-primary-foreground">माथि जानुहोस् ↑</a>
            <span>{BRAND.fullName}</span>
          </span>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
