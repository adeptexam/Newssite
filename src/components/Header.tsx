import { Search, Menu, LayoutDashboard, LogIn, LogOut, ChevronDown, ArrowUpRight, UserRound, CalendarDays, House, X, ArrowRight, ChevronRight, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "@/lib/router-compat";
import * as DialogPrimitive from "@radix-ui/react-dialog";
import SearchAlertBell from "./SearchAlertBell";
import { Button } from "@/components/ui/button";
import { Dialog, DialogOverlay, DialogPortal, DialogTitle } from "@/components/ui/dialog";
import { useCategoryTree } from "@/hooks/useNews";
import { useAuth } from "@/hooks/useAuth";
import BrandLogo from "./BrandLogo";
import { BRAND } from "@/lib/brand";
import { useSiteSettings } from "@/hooks/useSettings";
import { HEADER_LAYOUT_KEY, resolveHeaderLayout } from "@/lib/siteLayouts";
import { useLayoutOptions } from "@/hooks/useLayoutOptions";
import { useStickyMenu } from "@/hooks/useStickyMenu";
import { MENUS_KEY, isInternal, isSafeMenuUrl, parseMenus, usePreviewMenus } from "@/lib/menus";
import { useResolvedAppearance } from "@/hooks/useAppearance";
import { appearanceLayout } from "@/lib/appearance";
import { catalogueMenus } from "@/lib/menuCatalogue";

type NavItem = { id: string; label: string; url: string; mega: boolean; children: { id: string; label: string; url: string }[] };

const Header = () => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [openGroup, setOpenGroup] = useState<string | null>(null);
  const [query, setQuery] = useState("");
  const categoryRail = useRef<HTMLDivElement>(null);
  const { data: categories = [] } = useCategoryTree();
  const { user, canAccessNewsroom: isStaff, signOut } = useAuth();
  const { sticky: browserSticky } = useStickyMenu();
  const appearance = useResolvedAppearance("header");
  const sticky = appearance?.sticky ?? browserSticky;
  const { data: siteSettings } = useSiteSettings();
  const navigate = useNavigate();
  const location = useLocation();
  // ?previewHeader=<id> lets the newsroom preview a design before saving it.
  const layout = resolveHeaderLayout(appearance ? appearanceLayout("header", appearance.preset) : new URLSearchParams(location.search.replace(/^\?+/, "")).get("previewHeader") || siteSettings?.[HEADER_LAYOUT_KEY]);
  const previewMenus = usePreviewMenus(location.search);
  const legacyOpts = useLayoutOptions(location.search);
  const opts = appearance?.options ?? legacyOpts;
  const menuRaw = previewMenus ?? siteSettings?.[MENUS_KEY];
  const customMenu = catalogueMenus(menuRaw, appearance?.menuId).primary.filter((m) => m.enabled !== false && isSafeMenuUrl(m.url));
  const mobileMenu = catalogueMenus(menuRaw, appearance?.mobileMenuId).primary.filter((m) => m.enabled !== false && isSafeMenuUrl(m.url));
  // Admin menu wins; with no menu saved the header falls back to the category tree.
  const navItems: NavItem[] = customMenu.length
    ? customMenu.map((m) => ({ ...m, mega: !!m.mega, children: m.children.filter((c) => c.enabled !== false && isSafeMenuUrl(c.url)) }))
    : categories.slice(0, 7).map((c) => ({ id: c.id, label: c.name_np, url: `/category/${c.slug}`, mega: true, children: c.children.map((x) => ({ id: x.id, label: x.name_np, url: `/category/${x.slug}` })) }));
  const railItems: NavItem[] = customMenu.length ? navItems : categories.map((c) => ({ id: c.id, label: c.name_np, url: `/category/${c.slug}`, mega: false, children: [] }));
  const drawerItems = mobileMenu.length ? mobileMenu.map(m => ({...m, mega:!!m.mega, children:m.children.filter(c=>c.enabled!==false&&isSafeMenuUrl(c.url))})) : navItems;
  const ItemLink = ({ url, className, children }: { url: string; className: string | ((s: { isActive: boolean }) => string); children: React.ReactNode }) =>
    isInternal(url)
      ? <NavLink to={url} className={className}>{children}</NavLink>
      : <a href={url} target="_blank" rel="noopener noreferrer" className={typeof className === "function" ? className({ isActive: false }) : className}>{children}</a>;

  useEffect(() => {
    setMenuOpen(false);
    setSearchOpen(false);
    setOpenGroup(null);
  }, [location.pathname, location.search]);

  useEffect(() => {
    const openSearch = (event: KeyboardEvent) => {
      const target = event.target;
      if (target instanceof HTMLElement && (target.closest("input, textarea, select") || target.isContentEditable)) return;
      if (document.querySelector("[data-hide-search]")) return;
      if (event.key === "/" && !event.ctrlKey && !event.metaKey && !event.altKey) {
        event.preventDefault();
        setMenuOpen(false);
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", openSearch);
    return () => window.removeEventListener("keydown", openSearch);
  }, []);

  const today = new Date();
  const dateParts = new Intl.DateTimeFormat("en-US", { weekday: "long", year: "numeric", month: "numeric", day: "numeric", timeZone: "Asia/Kathmandu" }).formatToParts(today);
  const part = (type: string) => dateParts.find((value) => value.type === type)?.value ?? "";
  const weekdays: Record<string, string> = { Sunday: "आइतबार", Monday: "सोमबार", Tuesday: "मंगलबार", Wednesday: "बुधबार", Thursday: "बिहीबार", Friday: "शुक्रबार", Saturday: "शनिबार" };
  const months = ["जनवरी", "फेब्रुअरी", "मार्च", "अप्रिल", "मे", "जुन", "जुलाई", "अगस्ट", "सेप्टेम्बर", "अक्टोबर", "नोभेम्बर", "डिसेम्बर"];
  const nepaliDate = `${weekdays[part("weekday")] ?? ""}, ${part("day")} ${months[Number(part("month")) - 1]} ${part("year")}`.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)] ?? digit);

  const submitSearch = (event: React.FormEvent) => {
    event.preventDefault();
    const q = query.trim();
    if (!q) return;
    setSearchOpen(false);
    setMenuOpen(false);
    navigate(`/search?q=${encodeURIComponent(q)}`);
  };

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `relative inline-flex h-12 shrink-0 items-center whitespace-nowrap border-b-[3px] px-3 pt-[3px] font-noto text-[19px] font-semibold leading-normal tracking-normal text-nav-paper transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-nav-brand-light sm:h-14 sm:px-3.5 ${isActive ? "border-nav-brand-light bg-nav-deep/40" : "border-transparent hover:border-nav-brand-light hover:bg-nav-deep/30"}`;

  const accountLink = !opts.headerAccount ? null : (
    <Link
      to={user ? "/profile" : "/auth"}
      aria-label={user ? "मेरो खाता" : "लगइन"}
      className="group inline-flex h-8 items-center gap-1.5 rounded-full border border-nav-border bg-card px-2.5 text-xs font-semibold text-nav-ink shadow-xs transition-all hover:-translate-y-px hover:border-nav-brand hover:text-nav-brand hover:shadow-md sm:h-9 sm:px-3.5 sm:text-[13px]"
    >
      <span className="grid h-5 w-5 place-items-center rounded-full bg-nav-brand text-nav-canvas transition-transform group-hover:scale-110 sm:h-6 sm:w-6">
        {user ? <UserRound className="h-3 w-3 sm:h-3.5 sm:w-3.5" /> : <LogIn className="h-3 w-3 sm:h-3.5 sm:w-3.5" />}
      </span>
      <span className="hidden sm:inline">{user ? "मेरो खाता" : "लगइन"}</span>
    </Link>
  );

  const datePill = !opts.headerDate ? null : (
    <div className="inline-flex min-w-0 items-center gap-2 rounded-full bg-nav-muted/70 py-1 pl-1 pr-3 text-nav-ink">
      <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full bg-card text-nav-brand shadow-xs"><CalendarDays className="h-3.5 w-3.5" /></span>
      <span className="truncate font-noto text-[11px] font-semibold sm:text-[13px]">{nepaliDate}</span>
    </div>
  );

  return (
    <header className="contents" data-layout={layout} data-hide-search={opts.headerSearch ? undefined : ""}>
      {/* Utility bar — date and account controls (hidden in split/compact, which show them inline) */}
      {layout === "classic" && (
        <div className="border-b border-nav-border bg-nav-canvas text-nav-ink">
          <div className="container mx-auto flex min-h-10 items-center justify-between gap-2 px-3 py-1 sm:min-h-12 sm:px-4">
            {datePill}
            <div className="flex shrink-0 items-center gap-1.5">
              <span className="hidden lg:inline-flex">{opts.headerAlerts && <SearchAlertBell />}</span>
              {isStaff && opts.headerDashboard && (
                <Button asChild variant="ghost" size="sm" className="hidden h-8 rounded-full text-nav-ink hover:bg-nav-muted sm:inline-flex">
                  <Link to="/admin"><LayoutDashboard /> ड्यासबोर्ड</Link>
                </Button>
              )}
              {accountLink}
            </div>
          </div>
        </div>
      )}

      {/* Masthead */}
      {layout === "classic" && (
        <div className="border-b border-nav-border bg-nav-canvas">
          <div className="container mx-auto grid grid-cols-[40px_minmax(0,1fr)_40px] items-center gap-1 px-3 py-1 sm:px-4 sm:pb-6 sm:pt-5">
            <div className="min-w-0">
              <Button type="button" variant="ghost" size="icon" onClick={() => setMenuOpen(true)} aria-label="मास्टहेड श्रेणी मेनु" className="h-10 w-10 text-nav-brand hover:bg-nav-muted md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
            </div>
            <Link to="/" className="group flex min-w-0 flex-col items-center justify-center text-center text-nav-ink" aria-label={`${BRAND.name} — होमपेज`}>
              <BrandLogo />
            </Link>
            <div className="flex justify-end lg:hidden">
              <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(true)} className="h-10 w-10 text-nav-brand hover:bg-nav-muted" aria-label="खोज्नुहोस्">
                <Search className="h-5 w-5" />
              </Button>
            </div>
          </div>
        </div>
      )}

      {layout === "split" && (
        <div className="border-b border-nav-border bg-nav-canvas text-nav-ink">
          <div className="container mx-auto flex items-center justify-between gap-3 px-3 py-2 sm:px-4 sm:py-3">
            <div className="flex min-w-0 items-center gap-1">
              <Button type="button" variant="ghost" size="icon" onClick={() => setMenuOpen(true)} aria-label="मास्टहेड श्रेणी मेनु" className="h-10 w-10 text-nav-brand hover:bg-nav-muted md:hidden">
                <Menu className="h-5 w-5" />
              </Button>
              <Link to="/" aria-label={`${BRAND.name} — होमपेज`} className="[&_img]:max-h-14 sm:[&_img]:max-h-20"><BrandLogo /></Link>
            </div>
            <div className="flex shrink-0 flex-col items-end gap-2">
              <div className="hidden sm:block">{datePill}</div>
              <div className="flex items-center gap-1.5">
                <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(true)} className="h-9 w-9 rounded-full text-nav-brand hover:bg-nav-muted lg:hidden" aria-label="खोज्नुहोस्"><Search className="h-4 w-4" /></Button>
                <span className="hidden lg:inline-flex">{opts.headerAlerts && <SearchAlertBell />}</span>
                {isStaff && opts.headerDashboard && (
                  <Button asChild variant="ghost" size="sm" className="hidden h-8 rounded-full text-nav-ink hover:bg-nav-muted sm:inline-flex">
                    <Link to="/admin"><LayoutDashboard /> ड्यासबोर्ड</Link>
                  </Button>
                )}
                {accountLink}
              </div>
            </div>
          </div>
        </div>
      )}

      {layout === "portal" && (
        <div className="border-b border-nav-border bg-nav-canvas text-nav-ink">
          <div className="container mx-auto flex items-center gap-3 px-3 py-2 sm:px-4 sm:py-3">
            <Button type="button" variant="ghost" size="icon" onClick={() => setMenuOpen(true)} aria-label="मास्टहेड श्रेणी मेनु" className="h-10 w-10 shrink-0 text-nav-brand hover:bg-nav-muted md:hidden"><Menu className="h-5 w-5" /></Button>
            <Link to="/" aria-label={`${BRAND.name} — होमपेज`} className="shrink-0 [&_img]:max-h-12 sm:[&_img]:max-h-16"><BrandLogo compact /></Link>
            <form onSubmit={submitSearch} className="ok-header-search relative mx-auto hidden w-full max-w-xl md:block" role="search">
              <Search className="absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-nav-brand" />
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="समाचार, विषय वा लेखक खोज्नुहोस्…" aria-label="समाचार खोज्नुहोस्" className="h-11 w-full rounded-full border border-nav-border bg-card pl-11 pr-4 text-sm text-nav-ink outline-hidden focus:ring-2 focus:ring-nav-brand/25" />
            </form>
            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <div className="hidden xl:block">{datePill}</div>
              <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(true)} className="h-9 w-9 rounded-full text-nav-brand hover:bg-nav-muted md:hidden" aria-label="खोज्नुहोस्"><Search className="h-4 w-4" /></Button>
              <span className="hidden lg:inline-flex">{opts.headerAlerts && <SearchAlertBell />}</span>
              {isStaff && opts.headerDashboard && <Button asChild variant="ghost" size="sm" className="hidden h-8 rounded-full text-nav-ink hover:bg-nav-muted lg:inline-flex"><Link to="/admin"><LayoutDashboard /> ड्यासबोर्ड</Link></Button>}
              {accountLink}
            </div>
          </div>
        </div>
      )}

      {layout === "live" && (
        <div className="border-b border-nav-deep bg-nav-deep text-nav-paper">
          <div className="container mx-auto flex items-center gap-3 px-3 py-2 sm:px-4">
            <Button type="button" variant="ghost" size="icon" onClick={() => setMenuOpen(true)} aria-label="मास्टहेड श्रेणी मेनु" className="h-10 w-10 shrink-0 text-nav-paper hover:bg-nav-paper/15 md:hidden"><Menu className="h-5 w-5" /></Button>
            <Link to="/" aria-label={`${BRAND.name} — होमपेज`} className="shrink-0 rounded-md bg-nav-canvas px-1.5 py-1 [&_img]:max-h-10 sm:[&_img]:max-h-12"><BrandLogo compact /></Link>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-live px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-nav-paper"><span className="h-1.5 w-1.5 rounded-full bg-nav-paper pulse-live" />Live</span>
            {opts.headerDate && <span className="hidden truncate font-noto text-sm text-nav-paper/80 md:inline">{nepaliDate}</span>}
            <div className="ml-auto flex shrink-0 items-center gap-1.5">
              <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(true)} className="h-9 w-9 rounded-full text-nav-paper hover:bg-nav-paper/15 lg:hidden" aria-label="खोज्नुहोस्"><Search className="h-4 w-4" /></Button>
              {opts.headerAlerts && <span className="hidden rounded-full bg-nav-canvas lg:inline-flex"><SearchAlertBell /></span>}
              {isStaff && opts.headerDashboard && <Button asChild variant="ghost" size="sm" className="hidden h-8 rounded-full text-nav-paper hover:bg-nav-paper/15 hover:text-nav-paper sm:inline-flex"><Link to="/admin"><LayoutDashboard /> ड्यासबोर्ड</Link></Button>}
              {accountLink}
            </div>
          </div>
        </div>
      )}

      {layout === "hero" && (
        <div className="relative border-b border-nav-deep bg-nav-band text-nav-paper">
          <div className="container mx-auto flex items-center justify-between px-3 pt-2 sm:px-4">
            <Button type="button" variant="ghost" size="icon" onClick={() => setMenuOpen(true)} aria-label="मास्टहेड श्रेणी मेनु" className="h-10 w-10 text-nav-paper hover:bg-nav-paper/15 md:hidden"><Menu className="h-5 w-5" /></Button>
            <span className="hidden font-noto text-xs text-nav-paper/80 md:inline">{opts.headerDate && nepaliDate}</span>
            <div className="flex items-center gap-1.5">
              <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(true)} className="h-9 w-9 rounded-full text-nav-paper hover:bg-nav-paper/15 lg:hidden" aria-label="खोज्नुहोस्"><Search className="h-4 w-4" /></Button>
              {opts.headerAlerts && <span className="hidden rounded-full bg-nav-canvas lg:inline-flex"><SearchAlertBell /></span>}
              {isStaff && opts.headerDashboard && <Button asChild variant="ghost" size="sm" className="hidden h-8 rounded-full text-nav-paper hover:bg-nav-paper/15 hover:text-nav-paper sm:inline-flex"><Link to="/admin"><LayoutDashboard /> ड्यासबोर्ड</Link></Button>}
              {accountLink}
            </div>
          </div>
          <div className="flex flex-col items-center px-4 pb-5 pt-1 sm:pb-8">
            <Link to="/" aria-label={`${BRAND.name} — होमपेज`} className="rounded-xl bg-nav-canvas px-3 py-2 shadow-md [&_img]:max-h-14 sm:[&_img]:max-h-20"><BrandLogo /></Link>
            {opts.headerDate && <span className="mt-2 font-noto text-xs text-nav-paper/80 md:hidden">{nepaliDate}</span>}
          </div>
        </div>
      )}

      {layout === "compact" && (
        <div className="border-b border-nav-border bg-nav-canvas text-nav-ink md:hidden">
          <div className="flex items-center justify-between gap-2 px-3 py-1.5">
            <Button type="button" variant="ghost" size="icon" onClick={() => setMenuOpen(true)} aria-label="मास्टहेड श्रेणी मेनु" className="h-10 w-10 text-nav-brand hover:bg-nav-muted"><Menu className="h-5 w-5" /></Button>
            <Link to="/" aria-label={`${BRAND.name} — होमपेज`} className="[&_img]:max-h-11"><BrandLogo compact /></Link>
            <div className="flex items-center gap-1">
              <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(true)} className="h-9 w-9 text-nav-brand hover:bg-nav-muted" aria-label="खोज्नुहोस्"><Search className="h-4 w-4" /></Button>
              {accountLink}
            </div>
          </div>
        </div>
      )}


      {/* Category navigation — classic newspaper rule above the band */}
      <nav aria-label="मुख्य नेभिगेसन" className={`z-40 hidden border-b border-nav-deep/50 border-t-2 border-t-nav-deep bg-nav-band md:block ${sticky ? "sticky top-0 shadow-xs" : "relative"}`} onMouseLeave={() => setOpenGroup(null)} onKeyDown={(event) => { if (event.key === "Escape") setOpenGroup(null); }}>
        <div className="container relative mx-auto flex items-center px-2 sm:px-4">
          {layout === "compact" ? (
            <Link to="/" aria-label={`${BRAND.name} — होमपेज`} className="mr-2 shrink-0 rounded-md bg-nav-canvas px-1.5 py-1 shadow-xs [&_img]:max-h-9"><BrandLogo compact /></Link>
          ) : (
            <NavLink to="/" end className={navLinkClass}><House className="h-5 w-5" /><span className="sr-only">होमपेज</span></NavLink>
          )}
          <div className="hidden min-w-0 flex-1 items-center xl:flex">
            {navItems.map((cat) => (
              <div key={cat.id} className={`flex items-center ${cat.mega ? "" : "relative"}`} onMouseEnter={() => setOpenGroup(cat.id)} onBlur={(event) => { if (!event.currentTarget.contains(event.relatedTarget as Node | null)) setOpenGroup(null); }}>
                <ItemLink url={cat.url} className={navLinkClass}>{cat.label}</ItemLink>
                {cat.children.length > 0 && (
                  <Button type="button" variant="ghost" size="icon" aria-label={`${cat.label} उपमेनु`} aria-controls={`nav-group-${cat.id}`} aria-expanded={openGroup === cat.id} onClick={() => setOpenGroup(openGroup === cat.id ? null : cat.id)} className="-ml-2 mr-1 h-8 w-6 rounded-none text-nav-paper/70 hover:bg-nav-paper/15 hover:text-nav-paper">
                    <ChevronDown className={`h-4 w-4 transition-transform ${openGroup === cat.id ? "rotate-180" : ""}`} />
                  </Button>
                )}
                {cat.children.length > 0 && openGroup === cat.id && (cat.mega ? (
                  <div id={`nav-group-${cat.id}`} className="absolute inset-x-4 top-full z-50 grid grid-cols-[240px_1fr] border border-nav-border border-t-2 border-t-nav-brand bg-card text-nav-ink shadow-mega">
                    <div className="border-r border-nav-border bg-nav-muted/50 p-6">
                      <p className="mb-1 font-noto text-2xl font-bold">{cat.label}</p>
                      <p className="mb-4 text-sm font-semibold text-nav-ink/60">{cat.children.length} विकल्प</p>
                      <ItemLink url={cat.url} className="inline-flex items-center gap-2 font-noto text-xl font-semibold text-nav-brand hover:text-nav-ink">सबै हेर्नुहोस् <ArrowUpRight className="h-4 w-4" /></ItemLink>
                    </div>
                    <div className="grid grid-cols-3 content-start gap-1.5 p-5">
                      {cat.children.map((sub) => (
                        <ItemLink key={sub.id} url={sub.url} className="flex items-center justify-between gap-3 rounded-sm px-3 py-3 font-noto text-xl font-semibold leading-normal hover:bg-nav-muted hover:text-nav-brand">
                          {sub.label}<ArrowUpRight className="h-4 w-4 shrink-0 text-nav-brand" />
                        </ItemLink>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div id={`nav-group-${cat.id}`} className="absolute left-0 top-full z-50 min-w-56 border border-nav-border border-t-2 border-t-nav-brand bg-card py-2 text-nav-ink shadow-mega">
                    {cat.children.map((sub) => <ItemLink key={sub.id} url={sub.url} className="block px-4 py-2.5 font-noto text-xl font-semibold leading-normal hover:bg-nav-muted hover:text-nav-brand">{sub.label}</ItemLink>)}
                  </div>
                ))}
              </div>
            ))}
          </div>
          <div ref={categoryRail} className="flex min-w-0 flex-1 items-center overflow-x-auto scrollbar-hide xl:hidden">
            {railItems.map((cat) => <ItemLink key={cat.id} url={cat.url} className={navLinkClass}>{cat.label}</ItemLink>)}
          </div>
          <div className="ml-auto flex shrink-0 items-center border-l border-nav-paper/25 pl-1 sm:pl-3">
            <Button type="button" variant="ghost" size="icon" aria-label="थप श्रेणी देखाउनुहोस्" onClick={() => categoryRail.current?.scrollBy({ left: 180, behavior: "smooth" })} className="h-12 w-8 text-nav-paper hover:bg-nav-paper/15 xl:hidden">
              <ChevronRight className="h-4 w-4" />
            </Button>
            <Button type="button" variant="ghost" onClick={() => { setOpenGroup(null); setMenuOpen(true); }} aria-label="सबै श्रेणी मेनु" aria-expanded={menuOpen} className="h-12 w-11 gap-2 rounded-none bg-nav-paper/15 p-0 text-nav-paper hover:bg-nav-paper hover:text-nav-deep sm:h-10 sm:w-auto sm:rounded-sm sm:px-3">
              <Menu /><span className="hidden font-noto text-xl font-semibold leading-normal sm:inline">सबै श्रेणी</span>
            </Button>
            <Button type="button" variant="ghost" size="icon" onClick={() => setSearchOpen(true)} aria-label="खोज्नुहोस्" className="hidden text-nav-paper hover:bg-nav-paper/15 lg:inline-flex"><Search /></Button>
            {layout === "compact" && (
              <span className="ml-2 inline-flex items-center gap-1.5">
                {opts.headerDate && <span className="hidden whitespace-nowrap font-noto text-xs text-nav-paper/80 2xl:inline">{nepaliDate}</span>}
                {opts.headerAlerts && <span className="hidden rounded-full bg-nav-canvas lg:inline-flex"><SearchAlertBell /></span>}
                {isStaff && opts.headerDashboard && <Button asChild variant="ghost" size="icon" title="ड्यासबोर्ड" className="h-9 w-9 rounded-full text-nav-paper hover:bg-nav-paper/15 hover:text-nav-paper"><Link to="/admin" aria-label="ड्यासबोर्ड"><LayoutDashboard /></Link></Button>}
                {accountLink}
              </span>
            )}
          </div>
        </div>
      </nav>

      {/* All-category drawer */}
      <Dialog open={menuOpen} onOpenChange={setMenuOpen}>
        <DialogPortal>
          <DialogOverlay className="bg-nav-ink/35 backdrop-blur-sm" />
          <DialogPrimitive.Content aria-describedby={undefined} className="fixed inset-y-0 right-0 z-50 flex h-dvh w-[min(94vw,440px)] flex-col border-l border-nav-border bg-nav-canvas text-nav-ink shadow-mega outline-hidden data-[state=open]:animate-slide-in-right lg:w-[min(90vw,960px)]">
            {/* Royal-blue band with logo on a light chip so it always stays readable */}
            <div className="shrink-0 bg-nav-band text-nav-paper">
              <div className="flex items-center justify-between px-4 pb-3 pt-4">
                <div className="flex items-center gap-3">
                  <DialogTitle className="rounded-md bg-nav-canvas px-2.5 py-1.5 text-nav-ink shadow-xs"><BrandLogo compact /></DialogTitle>
                  <span className="inline-flex items-center gap-1 rounded-full bg-nav-paper/15 px-2.5 py-1 text-xs font-semibold text-nav-paper"><Sparkles className="h-3.5 w-3.5 animate-sparkle" aria-hidden="true" />सबै श्रेणी</span>
                </div>
                <DialogPrimitive.Close asChild>
                  <Button variant="ghost" size="icon" aria-label="बन्द गर्नुहोस्" className="rounded-full text-nav-paper transition-transform hover:rotate-90 hover:bg-nav-paper/20 hover:text-nav-paper"><X /></Button>
                </DialogPrimitive.Close>
              </div>
              {opts.headerSearch && <form onSubmit={submitSearch} className="px-4 pb-4">
                <div className="relative">
                  <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-nav-brand" />
                  <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="समाचार खोज्नुहोस्…" aria-label="मेनुमा समाचार खोज्नुहोस्" className="h-11 w-full rounded-full border-0 bg-nav-canvas pl-10 pr-12 text-sm text-nav-ink shadow-xs outline-hidden placeholder:text-nav-ink/50 focus:ring-2 focus:ring-nav-brand-light" />
                  <Button type="submit" size="icon" aria-label="खोजी गर्नुहोस्" className="group absolute right-1 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full bg-nav-brand text-nav-canvas hover:bg-nav-ink"><ArrowRight className="transition-transform group-hover:translate-x-0.5" /></Button>
                </div>
              </form>}
            </div>
            <div className="flex-1 overflow-y-auto overscroll-contain p-4 lg:p-6">
              <div className="mb-3 flex flex-wrap gap-2 border-b border-nav-border pb-4 lg:mb-4">
                <Link to="/" className="inline-flex h-11 items-center gap-2 rounded-full bg-nav-muted px-4 text-base font-semibold text-nav-brand transition-colors hover:bg-nav-brand hover:text-nav-canvas"><House className="h-4 w-4" /> होमपेज</Link>
                <Link to="/latest" className="group inline-flex h-11 items-center gap-2 rounded-full bg-nav-muted px-4 text-base font-semibold text-nav-brand transition-colors hover:bg-nav-brand hover:text-nav-canvas"><Sparkles className="h-4 w-4 animate-sparkle" aria-hidden="true" /> नवीनतम <ArrowUpRight className="h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" /></Link>
              </div>
              <nav aria-label="सबै समाचार श्रेणी" className="grid gap-x-8 gap-y-1 lg:grid-cols-3">
                {drawerItems.map((cat) => (
                  <div key={cat.id} className={`rounded-lg transition-colors ${openGroup === cat.id ? "bg-nav-muted/70" : ""} lg:bg-transparent lg:py-2`}>
                    <div className="flex items-center">
                      <ItemLink url={cat.url} className="group flex min-h-12 flex-1 items-center gap-3 rounded-lg px-3 py-2 font-noto text-xl font-semibold leading-normal tracking-normal text-nav-ink transition-colors hover:bg-nav-muted hover:text-nav-brand lg:text-[19px]">
                        <span className="h-5 w-1 shrink-0 rounded-full bg-nav-brand/30 transition-colors group-hover:bg-nav-brand" aria-hidden="true" />
                        <span className="flex-1">{cat.label}</span>
                        {cat.children.length === 0 && <ArrowRight className="h-4 w-4 shrink-0 text-nav-brand/50 transition-transform group-hover:translate-x-1 group-hover:text-nav-brand lg:hidden" />}
                      </ItemLink>
                      {cat.children.length > 0 && (
                        <Button type="button" variant="ghost" size="icon" onClick={() => setOpenGroup(openGroup === cat.id ? null : cat.id)} aria-label={`${cat.label} उपश्रेणी`} aria-controls={`drawer-group-${cat.id}`} aria-expanded={openGroup === cat.id} className={`h-10 w-10 rounded-full lg:hidden ${openGroup === cat.id ? "bg-nav-brand text-nav-canvas hover:bg-nav-brand hover:text-nav-canvas" : "text-nav-brand hover:bg-nav-muted"}`}>
                          <ChevronDown className={`h-4 w-4 transition-transform duration-300 ${openGroup === cat.id ? "rotate-180" : ""}`} />
                        </Button>
                      )}
                    </div>
                    {cat.children.length > 0 && (
                      <div id={`drawer-group-${cat.id}`} className={`${openGroup === cat.id ? "flex animate-fade-in" : "hidden"} flex-wrap gap-2 px-3 pb-3 pt-1 lg:flex`}>
                        {cat.children.map((sub) => (
                          <ItemLink key={sub.id} url={sub.url} className="inline-flex min-h-10 items-center rounded-full border border-nav-border bg-card px-4 font-noto text-base leading-normal tracking-normal text-nav-ink/80 transition-all hover:-translate-y-0.5 hover:border-nav-brand hover:bg-nav-brand hover:text-nav-canvas">{sub.label}</ItemLink>
                        ))}
                      </div>
                    )}
                  </div>
                ))}
              </nav>
            </div>
            <div className="flex shrink-0 flex-wrap items-center gap-2 border-t border-nav-border bg-nav-muted/60 p-4">
              {opts.headerAlerts && <SearchAlertBell />}
              {isStaff && opts.headerDashboard && <Button asChild variant="outline" className="rounded-full border-nav-border bg-nav-canvas text-nav-ink hover:bg-nav-canvas hover:text-nav-brand"><Link to="/admin"><LayoutDashboard /> ड्यासबोर्ड</Link></Button>}
              {opts.headerAccount && <Button asChild className="rounded-full bg-nav-brand text-nav-canvas hover:bg-nav-ink"><Link to={user ? "/profile" : "/auth"}>{user ? <UserRound /> : <LogIn />}{user ? "मेरो खाता" : "लगइन / दर्ता"}</Link></Button>}
              {user && <Button type="button" variant="ghost" onClick={() => { signOut(); setMenuOpen(false); }} className="rounded-full text-nav-ink hover:bg-nav-canvas hover:text-destructive"><LogOut /> लगआउट</Button>}
            </div>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>

      {/* Search dialog */}
      <Dialog open={searchOpen} onOpenChange={setSearchOpen}>
        <DialogPortal>
          <DialogOverlay className="bg-nav-ink/35 backdrop-blur-sm" />
          <DialogPrimitive.Content aria-describedby={undefined} className="fixed left-1/2 top-[15%] z-50 w-[calc(100%-32px)] max-w-2xl -translate-x-1/2 rounded-md border border-nav-border bg-nav-canvas p-5 text-nav-ink shadow-mega outline-hidden sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <DialogTitle className="font-body text-xl font-bold text-nav-ink">समाचार खोज्नुहोस्</DialogTitle>
              <DialogPrimitive.Close asChild>
                <Button variant="ghost" size="icon" aria-label="बन्द गर्नुहोस्" className="text-nav-ink hover:bg-nav-muted"><X /></Button>
              </DialogPrimitive.Close>
            </div>
            <form onSubmit={submitSearch} className="flex gap-2">
              <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="समाचार, विषय वा लेखक…" aria-label="समाचार खोज्नुहोस्" className="h-12 min-w-0 flex-1 rounded-md border border-nav-border bg-card px-4 text-base text-nav-ink outline-hidden focus:ring-2 focus:ring-nav-brand/25" />
              <Button type="submit" size="icon" aria-label="खोजी गर्नुहोस्" className="h-12 w-12 shrink-0 bg-nav-brand text-nav-canvas hover:bg-nav-ink"><Search /></Button>
            </form>
            <Link to="/search" className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-nav-brand">विस्तृत खोज <ArrowUpRight className="h-4 w-4" /></Link>
          </DialogPrimitive.Content>
        </DialogPortal>
      </Dialog>
    </header>
  );
};
export default Header;
