import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { d as DialogContent, u as DialogClose, z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { d as useSlotAds } from "./usePromoSlots-CsODWja2.mjs";
import { C as usePreviewMenus, _ as parseLayoutOptions, b as resolveFooterLayout, c as PREVIEW_OPTIONS_STORAGE, f as copyrightText, h as isSafeMenuUrl, m as isInternal, n as DEFAULT_FOOTER_LINKS, u as appearanceLayout, x as resolveHeaderLayout } from "./appearance-CuBENiB0.mjs";
import { a as useSiteSettings, n as catalogueMenus } from "./useSettings-CJ7-iXKS.mjs";
import { a as useLocation$1, n as NavLink, o as useNavigate$1, t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { Bn as ArrowUpRight, Cn as ChevronRight, Ct as Mail, Fn as Bell, Hn as ArrowRight, I as Sparkles, It as LayoutDashboard, S as TrendingUp, St as MapPin, Tn as ChevronDown, Tt as LogIn, W as Search, Wt as House, Xt as Globe, Z as Radio, d as UserRound, dt as Music2, in as Facebook, it as Phone, jn as CalendarDays, n as Youtube, r as X, wt as LogOut, y as Twitter, yt as Menu, zt as Instagram } from "../_libs/lucide-react.mjs";
import { t as BRAND } from "./brand-BQ5g5CjJ.mjs";
import { _ as usePublishedPosts, c as toNepaliDigits, m as useCategoryTree, p as useCategories, y as useTrendingPosts } from "./useNews-DE_Yl6cp.mjs";
import { t as NewsCard } from "./NewsCard-jJ76qvPz.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-aZMc60ul.mjs";
import { r as PageSkeleton } from "./Skeletons-B3gX9oKz.mjs";
import { r as useBrand } from "./useBrand-C9SiOrni.mjs";
import { c as DialogTitle, o as DialogOverlay, s as DialogPortal, t as Dialog } from "./dialog-B02hUz8C.mjs";
import { n as AppearanceProvider, r as useResolvedAppearance } from "./useAppearance-ADHNlZdQ.mjs";
import { t as BrandLogo } from "./BrandLogo-DaeGpmOB.mjs";
import { t as useStickyMenu } from "./useStickyMenu-BuDzOdnN.mjs";
import { n as sanitizeHtml } from "./RichTextEditor-DNKXsu1m.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/SiteLayout-BcYVXOrM.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
/** The seven provinces with the place names commonly used in Nepali news copy. */
var PROVINCES = [
	{
		id: "koshi",
		name: "कोशी",
		keywords: [
			"कोशी",
			"विराटनगर",
			"झापा",
			"मोरङ",
			"सुनसरी",
			"इलाम",
			"धरान",
			"इटहरी",
			"धनकुटा",
			"ताप्लेजुङ",
			"भोजपुर",
			"ओखलढुंगा",
			"उदयपुर",
			"खोटाङ",
			"सोलुखुम्बु",
			"संखुवासभा",
			"तेह्रथुम",
			"पाँचथर"
		]
	},
	{
		id: "madhesh",
		name: "मधेश",
		keywords: [
			"मधेश",
			"जनकपुर",
			"धनुषा",
			"महोत्तरी",
			"सर्लाही",
			"सिरहा",
			"सप्तरी",
			"बारा",
			"पर्सा",
			"रौतहट",
			"वीरगञ्ज",
			"बिरगंज",
			"कलैया",
			"मलंगवा",
			"गौर",
			"राजविराज"
		]
	},
	{
		id: "bagmati",
		name: "बागमती",
		keywords: [
			"बागमती",
			"काठमाडौं",
			"काठमाण्डौ",
			"ललितपुर",
			"भक्तपुर",
			"चितवन",
			"भरतपुर",
			"हेटौंडा",
			"मकवानपुर",
			"धादिङ",
			"नुवाकोट",
			"काभ्रे",
			"सिन्धुली",
			"रामेछाप",
			"दोलखा",
			"रसुवा",
			"सिन्धुपाल्चोक"
		]
	},
	{
		id: "gandaki",
		name: "गण्डकी",
		keywords: [
			"गण्डकी",
			"पोखरा",
			"कास्की",
			"लमजुङ",
			"गोरखा",
			"तनहुँ",
			"स्याङ्जा",
			"पर्वत",
			"बागलुङ",
			"म्याग्दी",
			"मुस्ताङ",
			"मनाङ",
			"नवलपुर"
		]
	},
	{
		id: "lumbini",
		name: "लुम्बिनी",
		keywords: [
			"लुम्बिनी",
			"बुटवल",
			"भैरहवा",
			"रुपन्देही",
			"कपिलवस्तु",
			"दाङ",
			"घोराही",
			"नेपालगन्ज",
			"बाँके",
			"बर्दिया",
			"प्युठान",
			"रोल्पा",
			"अर्घाखाँची",
			"गुल्मी",
			"पाल्पा",
			"रुकुम"
		]
	},
	{
		id: "karnali",
		name: "कर्णाली",
		keywords: [
			"कर्णाली",
			"सुर्खेत",
			"वीरेन्द्रनगर",
			"जुम्ला",
			"हुम्ला",
			"मुगु",
			"डोल्पा",
			"कालिकोट",
			"जाजरकोट",
			"दैलेख",
			"सल्यान"
		]
	},
	{
		id: "sudurpashchim",
		name: "सुदूरपश्चिम",
		keywords: [
			"सुदूरपश्चिम",
			"धनगढी",
			"कैलाली",
			"कञ्चनपुर",
			"महेन्द्रनगर",
			"डोटी",
			"डडेल्धुरा",
			"बैतडी",
			"दार्चुला",
			"अछाम",
			"बझाङ",
			"बाजुरा"
		]
	}
];
var matches = (post, keywords) => {
	const haystack = `${post.title} ${post.excerpt ?? ""} ${post.content ?? ""}`;
	return keywords.some((k) => haystack.includes(k));
};
var ProvinceNews = () => {
	const { data: posts = [] } = usePublishedPosts();
	const [active, setActive] = (0, import_react.useState)(PROVINCES[0]?.id ?? "");
	const buckets = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		PROVINCES.forEach((p) => map.set(p.id, posts.filter((post) => matches(post, p.keywords)).slice(0, 8)));
		return map;
	}, [posts]);
	const available = PROVINCES.filter((p) => (buckets.get(p.id) ?? []).length > 0);
	if (available.length === 0) return null;
	const current = available.some((p) => p.id === active) ? active : available[0].id;
	const items = buckets.get(current) ?? [];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "bg-secondary/50 border-y border-border py-10",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto px-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "ok-section-title text-foreground inline-flex items-center gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-5 h-5 text-accent" }), " ७ प्रदेश"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
						to: "/latest",
						className: "inline-flex items-center gap-1.5 text-sm font-semibold text-accent hover:gap-2.5 transition-all",
						children: ["सबै हेर्नुहोस् ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "w-4 h-4" })]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-4 -mx-4 px-4 overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-center gap-2 min-w-max pb-1",
						children: available.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							type: "button",
							onClick: () => setActive(p.id),
							className: `px-4 py-2 rounded-full text-sm font-semibold border transition-colors ${p.id === current ? "bg-accent text-accent-foreground border-accent" : "bg-card border-border text-muted-foreground hover:text-accent hover:border-accent"}`,
							children: p.name
						}, p.id))
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 grid grid-cols-2 lg:grid-cols-4 gap-x-4 gap-y-7",
					children: items.map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
						post,
						variant: "vertical"
					}, post.id))
				})
			]
		})
	});
};
var haystack = (p) => `${p.title} ${p.excerpt ?? ""} ${p.content ?? ""} ${p.categories?.name_np ?? ""} ${p.source_name ?? ""}`;
var provinceOf = (p) => {
	const h = haystack(p);
	return PROVINCES.find((pr) => pr.keywords.some((k) => h.includes(k)));
};
function matchPost(p, params) {
	const q = (params.get("q") ?? "").trim().toLowerCase();
	const cat = params.get("cat") ?? "";
	const prov = PROVINCES.find((x) => x.id === params.get("prov"));
	const src = params.get("src") ?? "";
	const from = params.get("from");
	const to = params.get("to");
	if (q && !haystack(p).toLowerCase().includes(q)) return false;
	if (cat && p.categories?.slug !== cat) return false;
	if (prov && !prov.keywords.some((k) => haystack(p).includes(k))) return false;
	if (src && p.source_name !== src) return false;
	if (params.get("breaking") === "1" && !p.is_breaking) return false;
	const t = new Date(p.published_at ?? p.created_at).getTime();
	if (from && t < (/* @__PURE__ */ new Date(`${from}T00:00:00`)).getTime()) return false;
	if (to && t > (/* @__PURE__ */ new Date(`${to}T23:59:59`)).getTime()) return false;
	return true;
}
/** Human-readable summary of a filter combination. */
function describeParams(params) {
	const parts = [];
	const q = params.get("q");
	if (q) parts.push(`“${q}”`);
	const prov = PROVINCES.find((x) => x.id === params.get("prov"));
	if (params.get("cat")) parts.push(params.get("cat"));
	if (prov) parts.push(prov.name);
	if (params.get("src")) parts.push(params.get("src"));
	if (params.get("breaking") === "1") parts.push("ब्रेकिङ");
	if (params.get("from") || params.get("to")) parts.push(`${params.get("from") ?? "…"} – ${params.get("to") ?? "…"}`);
	return parts.join(" · ") || "सबै समाचार";
}
var KEY = ["saved-searches"];
function useSavedSearches() {
	const { user } = useAuth();
	const qc = useQueryClient();
	const { data: posts = [] } = usePublishedPosts(300);
	const list = useQuery({
		queryKey: [...KEY, user?.id],
		enabled: !!user,
		refetchInterval: 6e4,
		queryFn: async () => {
			const { data, error } = await supabase.from("saved_searches").select("*").order("created_at", { ascending: false });
			if (error) throw error;
			return data;
		}
	});
	const invalidate = () => qc.invalidateQueries({ queryKey: KEY });
	const save = useMutation({
		mutationFn: async ({ name, params }) => {
			const { error } = await supabase.from("saved_searches").insert({
				user_id: user.id,
				name,
				params
			});
			if (error) throw error;
		},
		onSuccess: invalidate
	});
	const update = useMutation({
		mutationFn: async ({ id, ...patch }) => {
			const { error } = await supabase.from("saved_searches").update(patch).eq("id", id);
			if (error) throw error;
		},
		onSuccess: invalidate
	});
	const remove = useMutation({
		mutationFn: async (id) => {
			const { error } = await supabase.from("saved_searches").delete().eq("id", id);
			if (error) throw error;
		},
		onSuccess: invalidate
	});
	const withAlerts = (0, import_react.useMemo)(() => (list.data ?? []).map((s) => {
		const p = new URLSearchParams(s.params);
		const since = new Date(s.last_seen_at).getTime();
		const fresh = s.alerts_enabled ? posts.filter((post) => new Date(post.published_at ?? post.created_at).getTime() > since && matchPost(post, p)) : [];
		return {
			...s,
			fresh
		};
	}), [list.data, posts]);
	const totalNew = withAlerts.reduce((n, s) => n + s.fresh.length, 0);
	const markSeen = (id) => update.mutate({
		id,
		last_seen_at: (/* @__PURE__ */ new Date()).toISOString()
	});
	return {
		user,
		searches: withAlerts,
		totalNew,
		save,
		update,
		remove,
		markSeen,
		isLoading: list.isLoading
	};
}
var SearchAlertBell = () => {
	const { user, totalNew } = useSavedSearches();
	if (!user) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
		to: "/search#saved",
		className: "relative grid h-10 w-10 place-items-center rounded-md text-nav-ink transition-colors hover:bg-nav-muted hover:text-nav-brand",
		"aria-label": "सेभ गरिएका खोजका सूचना",
		title: "सेभ गरिएका खोजका सूचना",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-5 h-5" }), totalNew > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-destructive text-destructive-foreground text-[10px] font-bold flex items-center justify-center",
			children: toNepaliDigits(totalNew > 99 ? "99+" : totalNew)
		})]
	});
};
/** Saved header/footer element switches; inside a design preview, unsaved switches win. */
function useLayoutOptions(search) {
	const { data: settings } = useSiteSettings();
	const [preview, setPreview] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		const q = new URLSearchParams(search.replace(/^\?+/, ""));
		if (!q.get("previewHeader") && !q.get("previewFooter")) {
			setPreview(null);
			return;
		}
		try {
			setPreview(window.sessionStorage.getItem(PREVIEW_OPTIONS_STORAGE));
		} catch {
			setPreview(null);
		}
	}, [search]);
	return parseLayoutOptions(preview ?? settings?.["layout_options"]);
}
var Header = () => {
	const [menuOpen, setMenuOpen] = (0, import_react.useState)(false);
	const [searchOpen, setSearchOpen] = (0, import_react.useState)(false);
	const [openGroup, setOpenGroup] = (0, import_react.useState)(null);
	const [query, setQuery] = (0, import_react.useState)("");
	const categoryRail = (0, import_react.useRef)(null);
	const { data: categories = [] } = useCategoryTree();
	const { user, canAccessNewsroom: isStaff, signOut } = useAuth();
	const { sticky: browserSticky } = useStickyMenu();
	const appearance = useResolvedAppearance("header");
	const sticky = appearance?.sticky ?? browserSticky;
	const { data: siteSettings } = useSiteSettings();
	const navigate = useNavigate$1();
	const location = useLocation$1();
	const layout = resolveHeaderLayout(appearance ? appearanceLayout("header", appearance.preset) : new URLSearchParams(location.search.replace(/^\?+/, "")).get("previewHeader") || siteSettings?.["header_layout"]);
	const previewMenus = usePreviewMenus(location.search);
	const legacyOpts = useLayoutOptions(location.search);
	const opts = appearance?.options ?? legacyOpts;
	const menuRaw = previewMenus ?? siteSettings?.["site_menus"];
	const customMenu = catalogueMenus(menuRaw, appearance?.menuId).primary.filter((m) => m.enabled !== false && isSafeMenuUrl(m.url));
	const mobileMenu = catalogueMenus(menuRaw, appearance?.mobileMenuId).primary.filter((m) => m.enabled !== false && isSafeMenuUrl(m.url));
	const navItems = customMenu.length ? customMenu.map((m) => ({
		...m,
		mega: !!m.mega,
		children: m.children.filter((c) => c.enabled !== false && isSafeMenuUrl(c.url))
	})) : categories.slice(0, 7).map((c) => ({
		id: c.id,
		label: c.name_np,
		url: `/category/${c.slug}`,
		mega: true,
		children: c.children.map((x) => ({
			id: x.id,
			label: x.name_np,
			url: `/category/${x.slug}`
		}))
	}));
	const railItems = customMenu.length ? navItems : categories.map((c) => ({
		id: c.id,
		label: c.name_np,
		url: `/category/${c.slug}`,
		mega: false,
		children: []
	}));
	const drawerItems = mobileMenu.length ? mobileMenu.map((m) => ({
		...m,
		mega: !!m.mega,
		children: m.children.filter((c) => c.enabled !== false && isSafeMenuUrl(c.url))
	})) : navItems;
	const ItemLink = ({ url, className, children }) => isInternal(url) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NavLink, {
		to: url,
		className,
		children
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		href: url,
		target: "_blank",
		rel: "noopener noreferrer",
		className: typeof className === "function" ? className({ isActive: false }) : className,
		children
	});
	(0, import_react.useEffect)(() => {
		setMenuOpen(false);
		setSearchOpen(false);
		setOpenGroup(null);
	}, [location.pathname, location.search]);
	(0, import_react.useEffect)(() => {
		const openSearch = (event) => {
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
	const today = /* @__PURE__ */ new Date();
	const dateParts = new Intl.DateTimeFormat("en-US", {
		weekday: "long",
		year: "numeric",
		month: "numeric",
		day: "numeric",
		timeZone: "Asia/Kathmandu"
	}).formatToParts(today);
	const part = (type) => dateParts.find((value) => value.type === type)?.value ?? "";
	const nepaliDate = `${{
		Sunday: "आइतबार",
		Monday: "सोमबार",
		Tuesday: "मंगलबार",
		Wednesday: "बुधबार",
		Thursday: "बिहीबार",
		Friday: "शुक्रबार",
		Saturday: "शनिबार"
	}[part("weekday")] ?? ""}, ${part("day")} ${[
		"जनवरी",
		"फेब्रुअरी",
		"मार्च",
		"अप्रिल",
		"मे",
		"जुन",
		"जुलाई",
		"अगस्ट",
		"सेप्टेम्बर",
		"अक्टोबर",
		"नोभेम्बर",
		"डिसेम्बर"
	][Number(part("month")) - 1]} ${part("year")}`.replace(/\d/g, (digit) => "०१२३४५६७८९"[Number(digit)] ?? digit);
	const submitSearch = (event) => {
		event.preventDefault();
		const q = query.trim();
		if (!q) return;
		setSearchOpen(false);
		setMenuOpen(false);
		navigate(`/search?q=${encodeURIComponent(q)}`);
	};
	const navLinkClass = ({ isActive }) => `relative inline-flex h-12 shrink-0 items-center whitespace-nowrap border-b-[3px] px-3 pt-[3px] font-noto text-[19px] font-semibold leading-normal tracking-normal text-nav-paper transition-colors focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-nav-brand-light sm:h-14 sm:px-3.5 ${isActive ? "border-nav-brand-light bg-nav-deep/40" : "border-transparent hover:border-nav-brand-light hover:bg-nav-deep/30"}`;
	const accountLink = !opts.headerAccount ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
		to: user ? "/profile" : "/auth",
		"aria-label": user ? "मेरो खाता" : "लगइन",
		className: "group inline-flex h-8 items-center gap-1.5 rounded-full border border-nav-border bg-card px-2.5 text-xs font-semibold text-nav-ink shadow-xs transition-all hover:-translate-y-px hover:border-nav-brand hover:text-nav-brand hover:shadow-md sm:h-9 sm:px-3.5 sm:text-[13px]",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "grid h-5 w-5 place-items-center rounded-full bg-nav-brand text-nav-canvas transition-transform group-hover:scale-110 sm:h-6 sm:w-6",
			children: user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, { className: "h-3 w-3 sm:h-3.5 sm:w-3.5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, { className: "h-3 w-3 sm:h-3.5 sm:w-3.5" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "hidden sm:inline",
			children: user ? "मेरो खाता" : "लगइन"
		})]
	});
	const datePill = !opts.headerDate ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "inline-flex min-w-0 items-center gap-2 rounded-full bg-nav-muted/70 py-1 pl-1 pr-3 text-nav-ink",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "grid h-6 w-6 shrink-0 place-items-center rounded-full bg-card text-nav-brand shadow-xs",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarDays, { className: "h-3.5 w-3.5" })
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "truncate font-noto text-[11px] font-semibold sm:text-[13px]",
			children: nepaliDate
		})]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
		className: "contents",
		"data-layout": layout,
		"data-hide-search": opts.headerSearch ? void 0 : "",
		children: [
			layout === "classic" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-b border-nav-border bg-nav-canvas text-nav-ink",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "container mx-auto flex min-h-10 items-center justify-between gap-2 px-3 py-1 sm:min-h-12 sm:px-4",
					children: [datePill, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex shrink-0 items-center gap-1.5",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "hidden lg:inline-flex",
								children: opts.headerAlerts && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchAlertBell, {})
							}),
							isStaff && opts.headerDashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								asChild: true,
								variant: "ghost",
								size: "sm",
								className: "hidden h-8 rounded-full text-nav-ink hover:bg-nav-muted sm:inline-flex",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
									to: "/admin",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, {}), " ड्यासबोर्ड"]
								})
							}),
							accountLink
						]
					})]
				})
			}),
			layout === "classic" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-b border-nav-border bg-nav-canvas",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "container mx-auto grid grid-cols-[40px_minmax(0,1fr)_40px] items-center gap-1 px-3 py-1 sm:px-4 sm:pb-6 sm:pt-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "min-w-0",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "ghost",
								size: "icon",
								onClick: () => setMenuOpen(true),
								"aria-label": "मास्टहेड श्रेणी मेनु",
								className: "h-10 w-10 text-nav-brand hover:bg-nav-muted md:hidden",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" })
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: "/",
							className: "group flex min-w-0 flex-col items-center justify-center text-center text-nav-ink",
							"aria-label": `${BRAND.name} — होमपेज`,
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, {})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex justify-end lg:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "ghost",
								size: "icon",
								onClick: () => setSearchOpen(true),
								className: "h-10 w-10 text-nav-brand hover:bg-nav-muted",
								"aria-label": "खोज्नुहोस्",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-5 w-5" })
							})
						})
					]
				})
			}),
			layout === "split" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-b border-nav-border bg-nav-canvas text-nav-ink",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "container mx-auto flex items-center justify-between gap-3 px-3 py-2 sm:px-4 sm:py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-w-0 items-center gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							size: "icon",
							onClick: () => setMenuOpen(true),
							"aria-label": "मास्टहेड श्रेणी मेनु",
							className: "h-10 w-10 text-nav-brand hover:bg-nav-muted md:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: "/",
							"aria-label": `${BRAND.name} — होमपेज`,
							className: "[&_img]:max-h-14 sm:[&_img]:max-h-20",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, {})
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex shrink-0 flex-col items-end gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "hidden sm:block",
							children: datePill
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "ghost",
									size: "icon",
									onClick: () => setSearchOpen(true),
									className: "h-9 w-9 rounded-full text-nav-brand hover:bg-nav-muted lg:hidden",
									"aria-label": "खोज्नुहोस्",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden lg:inline-flex",
									children: opts.headerAlerts && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchAlertBell, {})
								}),
								isStaff && opts.headerDashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "ghost",
									size: "sm",
									className: "hidden h-8 rounded-full text-nav-ink hover:bg-nav-muted sm:inline-flex",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
										to: "/admin",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, {}), " ड्यासबोर्ड"]
									})
								}),
								accountLink
							]
						})]
					})]
				})
			}),
			layout === "portal" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-b border-nav-border bg-nav-canvas text-nav-ink",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "container mx-auto flex items-center gap-3 px-3 py-2 sm:px-4 sm:py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							size: "icon",
							onClick: () => setMenuOpen(true),
							"aria-label": "मास्टहेड श्रेणी मेनु",
							className: "h-10 w-10 shrink-0 text-nav-brand hover:bg-nav-muted md:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: "/",
							"aria-label": `${BRAND.name} — होमपेज`,
							className: "shrink-0 [&_img]:max-h-12 sm:[&_img]:max-h-16",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, { compact: true })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: submitSearch,
							className: "ok-header-search relative mx-auto hidden w-full max-w-xl md:block",
							role: "search",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-nav-brand" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: query,
								onChange: (event) => setQuery(event.target.value),
								placeholder: "समाचार, विषय वा लेखक खोज्नुहोस्…",
								"aria-label": "समाचार खोज्नुहोस्",
								className: "h-11 w-full rounded-full border border-nav-border bg-card pl-11 pr-4 text-sm text-nav-ink outline-hidden focus:ring-2 focus:ring-nav-brand/25"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex shrink-0 items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "hidden xl:block",
									children: datePill
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "ghost",
									size: "icon",
									onClick: () => setSearchOpen(true),
									className: "h-9 w-9 rounded-full text-nav-brand hover:bg-nav-muted md:hidden",
									"aria-label": "खोज्नुहोस्",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden lg:inline-flex",
									children: opts.headerAlerts && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchAlertBell, {})
								}),
								isStaff && opts.headerDashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "ghost",
									size: "sm",
									className: "hidden h-8 rounded-full text-nav-ink hover:bg-nav-muted lg:inline-flex",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
										to: "/admin",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, {}), " ड्यासबोर्ड"]
									})
								}),
								accountLink
							]
						})
					]
				})
			}),
			layout === "live" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-b border-nav-deep bg-nav-deep text-nav-paper",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "container mx-auto flex items-center gap-3 px-3 py-2 sm:px-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							size: "icon",
							onClick: () => setMenuOpen(true),
							"aria-label": "मास्टहेड श्रेणी मेनु",
							className: "h-10 w-10 shrink-0 text-nav-paper hover:bg-nav-paper/15 md:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: "/",
							"aria-label": `${BRAND.name} — होमपेज`,
							className: "shrink-0 rounded-md bg-nav-canvas px-1.5 py-1 [&_img]:max-h-10 sm:[&_img]:max-h-12",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, { compact: true })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "inline-flex items-center gap-1.5 rounded-full bg-live px-2.5 py-1 text-[11px] font-bold uppercase tracking-wider text-nav-paper",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-1.5 w-1.5 rounded-full bg-nav-paper pulse-live" }), "Live"]
						}),
						opts.headerDate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden truncate font-noto text-sm text-nav-paper/80 md:inline",
							children: nepaliDate
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex shrink-0 items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "ghost",
									size: "icon",
									onClick: () => setSearchOpen(true),
									className: "h-9 w-9 rounded-full text-nav-paper hover:bg-nav-paper/15 lg:hidden",
									"aria-label": "खोज्नुहोस्",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" })
								}),
								opts.headerAlerts && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden rounded-full bg-nav-canvas lg:inline-flex",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchAlertBell, {})
								}),
								isStaff && opts.headerDashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "ghost",
									size: "sm",
									className: "hidden h-8 rounded-full text-nav-paper hover:bg-nav-paper/15 hover:text-nav-paper sm:inline-flex",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
										to: "/admin",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, {}), " ड्यासबोर्ड"]
									})
								}),
								accountLink
							]
						})
					]
				})
			}),
			layout === "hero" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "relative border-b border-nav-deep bg-nav-band text-nav-paper",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "container mx-auto flex items-center justify-between px-3 pt-2 sm:px-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							size: "icon",
							onClick: () => setMenuOpen(true),
							"aria-label": "मास्टहेड श्रेणी मेनु",
							className: "h-10 w-10 text-nav-paper hover:bg-nav-paper/15 md:hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "hidden font-noto text-xs text-nav-paper/80 md:inline",
							children: opts.headerDate && nepaliDate
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "ghost",
									size: "icon",
									onClick: () => setSearchOpen(true),
									className: "h-9 w-9 rounded-full text-nav-paper hover:bg-nav-paper/15 lg:hidden",
									"aria-label": "खोज्नुहोस्",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" })
								}),
								opts.headerAlerts && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden rounded-full bg-nav-canvas lg:inline-flex",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchAlertBell, {})
								}),
								isStaff && opts.headerDashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "ghost",
									size: "sm",
									className: "hidden h-8 rounded-full text-nav-paper hover:bg-nav-paper/15 hover:text-nav-paper sm:inline-flex",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
										to: "/admin",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, {}), " ड्यासबोर्ड"]
									})
								}),
								accountLink
							]
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-center px-4 pb-5 pt-1 sm:pb-8",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: "/",
						"aria-label": `${BRAND.name} — होमपेज`,
						className: "rounded-xl bg-nav-canvas px-3 py-2 shadow-md [&_img]:max-h-14 sm:[&_img]:max-h-20",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, {})
					}), opts.headerDate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mt-2 font-noto text-xs text-nav-paper/80 md:hidden",
						children: nepaliDate
					})]
				})]
			}),
			layout === "compact" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-b border-nav-border bg-nav-canvas text-nav-ink md:hidden",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between gap-2 px-3 py-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "ghost",
							size: "icon",
							onClick: () => setMenuOpen(true),
							"aria-label": "मास्टहेड श्रेणी मेनु",
							className: "h-10 w-10 text-nav-brand hover:bg-nav-muted",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "h-5 w-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: "/",
							"aria-label": `${BRAND.name} — होमपेज`,
							className: "[&_img]:max-h-11",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, { compact: true })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								variant: "ghost",
								size: "icon",
								onClick: () => setSearchOpen(true),
								className: "h-9 w-9 text-nav-brand hover:bg-nav-muted",
								"aria-label": "खोज्नुहोस्",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4" })
							}), accountLink]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				"aria-label": "मुख्य नेभिगेसन",
				className: `z-40 hidden border-b border-nav-deep/50 border-t-2 border-t-nav-deep bg-nav-band md:block ${sticky ? "sticky top-0 shadow-xs" : "relative"}`,
				onMouseLeave: () => setOpenGroup(null),
				onKeyDown: (event) => {
					if (event.key === "Escape") setOpenGroup(null);
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "container relative mx-auto flex items-center px-2 sm:px-4",
					children: [
						layout === "compact" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: "/",
							"aria-label": `${BRAND.name} — होमपेज`,
							className: "mr-2 shrink-0 rounded-md bg-nav-canvas px-1.5 py-1 shadow-xs [&_img]:max-h-9",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, { compact: true })
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NavLink, {
							to: "/",
							end: true,
							className: navLinkClass,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-5 w-5" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "sr-only",
								children: "होमपेज"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "hidden min-w-0 flex-1 items-center xl:flex",
							children: navItems.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: `flex items-center ${cat.mega ? "" : "relative"}`,
								onMouseEnter: () => setOpenGroup(cat.id),
								onBlur: (event) => {
									if (!event.currentTarget.contains(event.relatedTarget)) setOpenGroup(null);
								},
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemLink, {
										url: cat.url,
										className: navLinkClass,
										children: cat.label
									}),
									cat.children.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "ghost",
										size: "icon",
										"aria-label": `${cat.label} उपमेनु`,
										"aria-controls": `nav-group-${cat.id}`,
										"aria-expanded": openGroup === cat.id,
										onClick: () => setOpenGroup(openGroup === cat.id ? null : cat.id),
										className: "-ml-2 mr-1 h-8 w-6 rounded-none text-nav-paper/70 hover:bg-nav-paper/15 hover:text-nav-paper",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: `h-4 w-4 transition-transform ${openGroup === cat.id ? "rotate-180" : ""}` })
									}),
									cat.children.length > 0 && openGroup === cat.id && (cat.mega ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										id: `nav-group-${cat.id}`,
										className: "absolute inset-x-4 top-full z-50 grid grid-cols-[240px_1fr] border border-nav-border border-t-2 border-t-nav-brand bg-card text-nav-ink shadow-mega",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "border-r border-nav-border bg-nav-muted/50 p-6",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mb-1 font-noto text-2xl font-bold",
													children: cat.label
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
													className: "mb-4 text-sm font-semibold text-nav-ink/60",
													children: [cat.children.length, " विकल्प"]
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ItemLink, {
													url: cat.url,
													className: "inline-flex items-center gap-2 font-noto text-xl font-semibold text-nav-brand hover:text-nav-ink",
													children: ["सबै हेर्नुहोस् ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4" })]
												})
											]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid grid-cols-3 content-start gap-1.5 p-5",
											children: cat.children.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ItemLink, {
												url: sub.url,
												className: "flex items-center justify-between gap-3 rounded-sm px-3 py-3 font-noto text-xl font-semibold leading-normal hover:bg-nav-muted hover:text-nav-brand",
												children: [sub.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4 shrink-0 text-nav-brand" })]
											}, sub.id))
										})]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										id: `nav-group-${cat.id}`,
										className: "absolute left-0 top-full z-50 min-w-56 border border-nav-border border-t-2 border-t-nav-brand bg-card py-2 text-nav-ink shadow-mega",
										children: cat.children.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemLink, {
											url: sub.url,
											className: "block px-4 py-2.5 font-noto text-xl font-semibold leading-normal hover:bg-nav-muted hover:text-nav-brand",
											children: sub.label
										}, sub.id))
									}))
								]
							}, cat.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							ref: categoryRail,
							className: "flex min-w-0 flex-1 items-center overflow-x-auto scrollbar-hide xl:hidden",
							children: railItems.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemLink, {
								url: cat.url,
								className: navLinkClass,
								children: cat.label
							}, cat.id))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "ml-auto flex shrink-0 items-center border-l border-nav-paper/25 pl-1 sm:pl-3",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "ghost",
									size: "icon",
									"aria-label": "थप श्रेणी देखाउनुहोस्",
									onClick: () => categoryRail.current?.scrollBy({
										left: 180,
										behavior: "smooth"
									}),
									className: "h-12 w-8 text-nav-paper hover:bg-nav-paper/15 xl:hidden",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "ghost",
									onClick: () => {
										setOpenGroup(null);
										setMenuOpen(true);
									},
									"aria-label": "सबै श्रेणी मेनु",
									"aria-expanded": menuOpen,
									className: "h-12 w-11 gap-2 rounded-none bg-nav-paper/15 p-0 text-nav-paper hover:bg-nav-paper hover:text-nav-deep sm:h-10 sm:w-auto sm:rounded-sm sm:px-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, {}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden font-noto text-xl font-semibold leading-normal sm:inline",
										children: "सबै श्रेणी"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									type: "button",
									variant: "ghost",
									size: "icon",
									onClick: () => setSearchOpen(true),
									"aria-label": "खोज्नुहोस्",
									className: "hidden text-nav-paper hover:bg-nav-paper/15 lg:inline-flex",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {})
								}),
								layout === "compact" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "ml-2 inline-flex items-center gap-1.5",
									children: [
										opts.headerDate && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "hidden whitespace-nowrap font-noto text-xs text-nav-paper/80 2xl:inline",
											children: nepaliDate
										}),
										opts.headerAlerts && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "hidden rounded-full bg-nav-canvas lg:inline-flex",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchAlertBell, {})
										}),
										isStaff && opts.headerDashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											asChild: true,
											variant: "ghost",
											size: "icon",
											title: "ड्यासबोर्ड",
											className: "h-9 w-9 rounded-full text-nav-paper hover:bg-nav-paper/15 hover:text-nav-paper",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
												to: "/admin",
												"aria-label": "ड्यासबोर्ड",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, {})
											})
										}),
										accountLink
									]
								})
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: menuOpen,
				onOpenChange: setMenuOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "bg-nav-ink/35 backdrop-blur-sm" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					"aria-describedby": void 0,
					className: "fixed inset-y-0 right-0 z-50 flex h-dvh w-[min(94vw,440px)] flex-col border-l border-nav-border bg-nav-canvas text-nav-ink shadow-mega outline-hidden data-[state=open]:animate-slide-in-right lg:w-[min(90vw,960px)]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "shrink-0 bg-nav-band text-nav-paper",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center justify-between px-4 pb-3 pt-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
										className: "rounded-md bg-nav-canvas px-2.5 py-1.5 text-nav-ink shadow-xs",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, { compact: true })
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "inline-flex items-center gap-1 rounded-full bg-nav-paper/15 px-2.5 py-1 text-xs font-semibold text-nav-paper",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
											className: "h-3.5 w-3.5 animate-sparkle",
											"aria-hidden": "true"
										}), "सबै श्रेणी"]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
									asChild: true,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "ghost",
										size: "icon",
										"aria-label": "बन्द गर्नुहोस्",
										className: "rounded-full text-nav-paper transition-transform hover:rotate-90 hover:bg-nav-paper/20 hover:text-nav-paper",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {})
									})
								})]
							}), opts.headerSearch && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("form", {
								onSubmit: submitSearch,
								className: "px-4 pb-4",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-nav-brand" }),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											value: query,
											onChange: (event) => setQuery(event.target.value),
											placeholder: "समाचार खोज्नुहोस्…",
											"aria-label": "मेनुमा समाचार खोज्नुहोस्",
											className: "h-11 w-full rounded-full border-0 bg-nav-canvas pl-10 pr-12 text-sm text-nav-ink shadow-xs outline-hidden placeholder:text-nav-ink/50 focus:ring-2 focus:ring-nav-brand-light"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "submit",
											size: "icon",
											"aria-label": "खोजी गर्नुहोस्",
											className: "group absolute right-1 top-1/2 h-9 w-9 -translate-y-1/2 rounded-full bg-nav-brand text-nav-canvas hover:bg-nav-ink",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "transition-transform group-hover:translate-x-0.5" })
										})
									]
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 overflow-y-auto overscroll-contain p-4 lg:p-6",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mb-3 flex flex-wrap gap-2 border-b border-nav-border pb-4 lg:mb-4",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
									to: "/",
									className: "inline-flex h-11 items-center gap-2 rounded-full bg-nav-muted px-4 text-base font-semibold text-nav-brand transition-colors hover:bg-nav-brand hover:text-nav-canvas",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-4 w-4" }), " होमपेज"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
									to: "/latest",
									className: "group inline-flex h-11 items-center gap-2 rounded-full bg-nav-muted px-4 text-base font-semibold text-nav-brand transition-colors hover:bg-nav-brand hover:text-nav-canvas",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sparkles, {
											className: "h-4 w-4 animate-sparkle",
											"aria-hidden": "true"
										}),
										" नवीनतम ",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" })
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
								"aria-label": "सबै समाचार श्रेणी",
								className: "grid gap-x-8 gap-y-1 lg:grid-cols-3",
								children: drawerItems.map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: `rounded-lg transition-colors ${openGroup === cat.id ? "bg-nav-muted/70" : ""} lg:bg-transparent lg:py-2`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ItemLink, {
											url: cat.url,
											className: "group flex min-h-12 flex-1 items-center gap-3 rounded-lg px-3 py-2 font-noto text-xl font-semibold leading-normal tracking-normal text-nav-ink transition-colors hover:bg-nav-muted hover:text-nav-brand lg:text-[19px]",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "h-5 w-1 shrink-0 rounded-full bg-nav-brand/30 transition-colors group-hover:bg-nav-brand",
													"aria-hidden": "true"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "flex-1",
													children: cat.label
												}),
												cat.children.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowRight, { className: "h-4 w-4 shrink-0 text-nav-brand/50 transition-transform group-hover:translate-x-1 group-hover:text-nav-brand lg:hidden" })
											]
										}), cat.children.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											type: "button",
											variant: "ghost",
											size: "icon",
											onClick: () => setOpenGroup(openGroup === cat.id ? null : cat.id),
											"aria-label": `${cat.label} उपश्रेणी`,
											"aria-controls": `drawer-group-${cat.id}`,
											"aria-expanded": openGroup === cat.id,
											className: `h-10 w-10 rounded-full lg:hidden ${openGroup === cat.id ? "bg-nav-brand text-nav-canvas hover:bg-nav-brand hover:text-nav-canvas" : "text-nav-brand hover:bg-nav-muted"}`,
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: `h-4 w-4 transition-transform duration-300 ${openGroup === cat.id ? "rotate-180" : ""}` })
										})]
									}), cat.children.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
										id: `drawer-group-${cat.id}`,
										className: `${openGroup === cat.id ? "flex animate-fade-in" : "hidden"} flex-wrap gap-2 px-3 pb-3 pt-1 lg:flex`,
										children: cat.children.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ItemLink, {
											url: sub.url,
											className: "inline-flex min-h-10 items-center rounded-full border border-nav-border bg-card px-4 font-noto text-base leading-normal tracking-normal text-nav-ink/80 transition-all hover:-translate-y-0.5 hover:border-nav-brand hover:bg-nav-brand hover:text-nav-canvas",
											children: sub.label
										}, sub.id))
									})]
								}, cat.id))
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex shrink-0 flex-wrap items-center gap-2 border-t border-nav-border bg-nav-muted/60 p-4",
							children: [
								opts.headerAlerts && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SearchAlertBell, {}),
								isStaff && opts.headerDashboard && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									className: "rounded-full border-nav-border bg-nav-canvas text-nav-ink hover:bg-nav-canvas hover:text-nav-brand",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
										to: "/admin",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutDashboard, {}), " ड्यासबोर्ड"]
									})
								}),
								opts.headerAccount && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									className: "rounded-full bg-nav-brand text-nav-canvas hover:bg-nav-ink",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
										to: user ? "/profile" : "/auth",
										children: [user ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(UserRound, {}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogIn, {}), user ? "मेरो खाता" : "लगइन / दर्ता"]
									})
								}),
								user && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									variant: "ghost",
									onClick: () => {
										signOut();
										setMenuOpen(false);
									},
									className: "rounded-full text-nav-ink hover:bg-nav-canvas hover:text-destructive",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, {}), " लगआउट"]
								})
							]
						})
					]
				})] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: searchOpen,
				onOpenChange: setSearchOpen,
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogPortal, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogOverlay, { className: "bg-nav-ink/35 backdrop-blur-sm" }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					"aria-describedby": void 0,
					className: "fixed left-1/2 top-[15%] z-50 w-[calc(100%-32px)] max-w-2xl -translate-x-1/2 rounded-md border border-nav-border bg-nav-canvas p-5 text-nav-ink shadow-mega outline-hidden sm:p-8",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mb-6 flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, {
								className: "font-body text-xl font-bold text-nav-ink",
								children: "समाचार खोज्नुहोस्"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogClose, {
								asChild: true,
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "ghost",
									size: "icon",
									"aria-label": "बन्द गर्नुहोस्",
									className: "text-nav-ink hover:bg-nav-muted",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, {})
								})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: submitSearch,
							className: "flex gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: query,
								onChange: (event) => setQuery(event.target.value),
								placeholder: "समाचार, विषय वा लेखक…",
								"aria-label": "समाचार खोज्नुहोस्",
								className: "h-12 min-w-0 flex-1 rounded-md border border-nav-border bg-card px-4 text-base text-nav-ink outline-hidden focus:ring-2 focus:ring-nav-brand/25"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "submit",
								size: "icon",
								"aria-label": "खोजी गर्नुहोस्",
								className: "h-12 w-12 shrink-0 bg-nav-brand text-nav-canvas hover:bg-nav-ink",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, {})
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
							to: "/search",
							className: "mt-5 inline-flex items-center gap-2 text-sm font-semibold text-nav-brand",
							children: ["विस्तृत खोज ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "h-4 w-4" })]
						})
					]
				})] })
			})
		]
	});
};
var ICONS = {
	Facebook,
	X: Twitter,
	YouTube: Youtube,
	Instagram,
	TikTok: Music2
};
var linkClass = "text-primary-foreground/70 hover:text-primary-foreground transition-colors";
var Footer = () => {
	const { data: categories = [] } = useCategories();
	const BRAND = useBrand();
	const { data: siteSettings } = useSiteSettings();
	const location = useLocation$1();
	const appearance = useResolvedAppearance("footer");
	const layout = resolveFooterLayout(appearance ? appearanceLayout("footer", appearance.preset) : new URLSearchParams(location.search.replace(/^\?+/, "")).get("previewFooter") || siteSettings?.["footer_layout"]);
	const year = (/* @__PURE__ */ new Date()).getFullYear();
	const legacyOpts = useLayoutOptions(location.search);
	const opts = appearance?.options ?? legacyOpts;
	const socials = !opts.footerSocial ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex flex-wrap items-center justify-center gap-2",
		children: BRAND.socials.map((s) => {
			const Icon = ICONS[s.name] ?? Globe;
			return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
				href: s.url,
				target: "_blank",
				rel: "noopener noreferrer",
				"aria-label": s.name,
				className: "grid h-9 w-9 place-items-center rounded-full border border-primary-foreground/15 text-primary-foreground/70 transition-all hover:-translate-y-0.5 hover:border-primary-foreground/35 hover:text-primary-foreground",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" })
			}, s.name);
		})
	});
	const defaultQuick = DEFAULT_FOOTER_LINKS.map((l) => ({
		to: l.url,
		label: l.label
	}));
	const previewMenus = usePreviewMenus(location.search);
	const menu = catalogueMenus(previewMenus ?? siteSettings?.["site_menus"], void 0, appearance?.menuId).footer.filter((m) => m.enabled !== false && isSafeMenuUrl(m.url));
	const quick = menu.length ? menu.map((m) => ({
		to: m.url,
		label: m.label
	})) : defaultQuick;
	const FLink = ({ to, label, className = linkClass }) => isInternal(to) ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
		to,
		className,
		children: label
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
		href: to,
		target: "_blank",
		rel: "noopener noreferrer",
		className,
		children: label
	});
	const copyright = /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: copyrightText(opts.footerCopyright.trim() || legacyOpts.footerCopyright.trim(), year, BRAND.name) || `© ${year} ${BRAND.name}। सर्वाधिकार सुरक्षित।` });
	const contactList = !opts.footerContact ? null : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
		className: "space-y-3 text-sm text-primary-foreground/70",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-start gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "mt-0.5 h-4 w-4 shrink-0 text-primary-light" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: BRAND.phoneHref,
					className: linkClass,
					children: BRAND.phone
				})]
			}),
			BRAND.email && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-start gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "mt-0.5 h-4 w-4 shrink-0 text-primary-light" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: `mailto:${BRAND.email}`,
					className: linkClass,
					children: BRAND.email
				})]
			}),
			BRAND.address && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-start gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "mt-0.5 h-4 w-4 shrink-0 text-primary-light" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: BRAND.address })]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "flex items-start gap-2.5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "mt-0.5 h-4 w-4 shrink-0 text-primary-light" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
					href: BRAND.website,
					className: linkClass,
					children: BRAND.website.replace(/^https?:\/\//, "").replace(/\/$/, "")
				})]
			})
		]
	});
	const heading = (t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
		className: "mb-4 border-b border-primary-foreground/15 pb-2 text-sm font-bold text-primary-foreground",
		children: t
	});
	if (layout === "newsletter") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		id: "site-footer",
		"data-layout": layout,
		className: "ok-ink-band mt-14 border-t-4 border-primary-light",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto grid grid-cols-2 gap-x-6 gap-y-9 px-4 py-10 md:grid-cols-3 lg:grid-cols-5 lg:gap-10 lg:py-14",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "col-span-2 md:col-span-3 lg:col-span-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: "/",
						"aria-label": `${BRAND.name} — होमपेज`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, {
							compact: true,
							footer: true
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 [&>div]:justify-start",
						children: socials
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					hidden: !opts.footerCategories,
					children: [heading("श्रेणीहरू"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2.5 text-sm",
						children: categories.slice(0, 7).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: `/category/${c.slug}`,
							className: linkClass,
							children: c.name_np
						}) }, c.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					hidden: !opts.footerLinks,
					children: [heading("लिंकहरू"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2.5 text-sm",
						children: quick.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FLink, { ...l }) }, l.to + l.label))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "col-span-2 md:col-span-1",
					children: [opts.footerContact && heading("सम्पर्क"), contactList]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "col-span-2 md:col-span-3 lg:col-span-1 rounded-xl border border-primary-foreground/15 bg-primary-foreground/5 p-5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "h-6 w-6 text-primary-light" }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-3 font-bold text-primary-foreground",
							children: "समाचार सूचना पाउनुहोस्"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mt-1 text-sm text-primary-foreground/70",
							children: "मनपर्ने विषय सेभ गरी नयाँ समाचार आउँदा सूचना पाउनुहोस्।"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: "/search#saved",
							className: "mt-4 inline-flex rounded-lg bg-primary-foreground px-4 py-2 text-sm font-bold text-primary hover:bg-primary-foreground/90",
							children: "सुरु गर्नुहोस्"
						})
					]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border-t border-primary-foreground/10 py-4 text-center text-xs text-primary-foreground/50",
			children: copyright
		})]
	});
	if (layout === "brand") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		id: "site-footer",
		"data-layout": layout,
		className: "ok-ink-band mt-14 border-t-4 border-primary-light",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto grid gap-10 px-4 py-12 lg:grid-cols-[1.6fr_1fr_1fr] lg:py-16",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
					to: "/",
					"aria-label": `${BRAND.name} — होमपेज`,
					className: "inline-block [&_img]:max-h-24",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, { footer: true })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6 [&>div]:justify-start",
					children: socials
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "mt-6",
					children: contactList
				})
			] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-2 gap-6 lg:col-span-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					hidden: !opts.footerCategories,
					children: [heading("श्रेणीहरू"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2.5 text-sm",
						children: categories.slice(0, 9).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: `/category/${c.slug}`,
							className: linkClass,
							children: c.name_np
						}) }, c.id))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					hidden: !opts.footerLinks,
					children: [heading("लिंकहरू"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2.5 text-sm",
						children: quick.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FLink, { ...l }) }, l.to + l.label))
					})]
				})]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border-t border-primary-foreground/10 py-4 text-center text-xs text-primary-foreground/50",
			children: copyright
		})]
	});
	if (layout === "rich") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		id: "site-footer",
		"data-layout": layout,
		className: "ok-ink-band mt-14 border-t-4 border-primary-light",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-b border-primary-foreground/10",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "container mx-auto flex flex-col items-center justify-between gap-4 px-4 py-6 md:flex-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: "/",
						"aria-label": `${BRAND.name} — होमपेज`,
						className: "[&_img]:max-h-14",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, {
							compact: true,
							footer: true
						})
					}), socials]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container mx-auto px-4 py-10",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					hidden: !opts.footerCategories,
					children: [heading("सबै श्रेणी"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "mb-10 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm sm:grid-cols-3 lg:grid-cols-6",
						children: categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: `/category/${c.slug}`,
							className: linkClass,
							children: c.name_np
						}) }, c.id))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-8 md:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						hidden: !opts.footerLinks,
						children: [heading("लिंकहरू"), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
							hidden: !opts.footerLinks,
							"aria-label": "फुटर लिंक",
							className: "flex flex-wrap gap-x-5 gap-y-2 text-sm",
							children: quick.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FLink, { ...l }, l.to + l.label))
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [opts.footerContact && heading("सम्पर्क"), contactList] })]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-t border-primary-foreground/10 py-4 text-center text-xs text-primary-foreground/50",
				children: copyright
			})
		]
	});
	if (layout === "centered") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("footer", {
		id: "site-footer",
		"data-layout": layout,
		className: "ok-ink-band mt-14 border-t-4 border-primary-light",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto flex flex-col items-center gap-6 px-4 py-12 text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
					to: "/",
					"aria-label": `${BRAND.name} — होमपेज`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, {
						compact: true,
						footer: true
					})
				}),
				socials,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					hidden: !opts.footerLinks,
					"aria-label": "फुटर लिंक",
					className: "flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm",
					children: quick.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FLink, { ...l }, l.to + l.label))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					hidden: !opts.footerCategories,
					"aria-label": "श्रेणीहरू",
					className: "flex flex-wrap justify-center gap-2 text-xs",
					children: categories.slice(0, 10).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: `/category/${c.slug}`,
						className: "rounded-full border border-primary-foreground/15 px-3 py-1 text-primary-foreground/70 hover:border-primary-foreground/40 hover:text-primary-foreground",
						children: c.name_np
					}, c.id))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "text-xs text-primary-foreground/50",
					children: [copyright, opts.footerContact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" · ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: BRAND.phoneHref,
						className: "hover:text-primary-foreground",
						children: BRAND.phone
					})] })]
				})
			]
		})
	});
	if (layout === "compact") return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		id: "site-footer",
		"data-layout": layout,
		className: "ok-ink-band mt-14 border-t-4 border-primary-light",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container mx-auto flex flex-col items-center justify-between gap-5 px-4 py-6 lg:flex-row",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: "/",
						"aria-label": `${BRAND.name} — होमपेज`,
						className: "[&_img]:max-h-12",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, {
							compact: true,
							footer: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						hidden: !opts.footerLinks,
						"aria-label": "फुटर लिंक",
						className: "flex flex-wrap justify-center gap-x-4 gap-y-1.5 text-sm",
						children: quick.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FLink, { ...l }, l.to + l.label))
					}),
					socials
				]
			}),
			(opts.footerCategories || opts.footerContact) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container mx-auto flex flex-col items-center gap-3 px-4 pb-5 text-xs lg:flex-row lg:justify-between",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					hidden: !opts.footerCategories,
					"aria-label": "श्रेणीहरू",
					className: "flex flex-wrap justify-center gap-x-4 gap-y-1.5",
					children: categories.slice(0, 8).map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: `/category/${c.slug}`,
						className: linkClass,
						children: c.name_np
					}, c.id))
				}), opts.footerContact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
					className: "flex flex-wrap justify-center gap-x-4 gap-y-1 text-primary-foreground/70",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: BRAND.phoneHref,
						className: "hover:text-primary-foreground",
						children: BRAND.phone
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
						href: `mailto:${BRAND.email}`,
						className: "hover:text-primary-foreground",
						children: BRAND.email
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "border-t border-primary-foreground/10 py-3 text-center text-xs text-primary-foreground/50",
				children: copyright
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("footer", {
		id: "site-footer",
		"data-layout": layout,
		className: "ok-ink-band mt-14 border-t-4 border-primary-light",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto grid grid-cols-2 gap-x-6 gap-y-9 px-4 py-10 lg:grid-cols-[1.35fr_0.8fr_0.8fr_1.15fr] lg:gap-12 lg:py-14",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "col-span-2 sm:col-span-1",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: "/",
						"aria-label": `${BRAND.name} — होमपेज`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, {
							compact: true,
							footer: true
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-4 flex items-center gap-2",
						hidden: !opts.footerSocial,
						children: BRAND.socials.map((s) => {
							const Icon = ICONS[s.name] ?? Globe;
							return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
								href: s.url,
								target: "_blank",
								rel: "noopener noreferrer",
								"aria-label": s.name,
								className: "grid h-9 w-9 place-items-center rounded-full border border-primary-foreground/15 text-primary-foreground/70 transition-colors hover:border-primary-foreground/35 hover:text-primary-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4" })
							}, s.name);
						})
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					hidden: !opts.footerCategories,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mb-4 border-b border-primary-foreground/15 pb-2 text-sm font-bold text-primary-foreground",
						children: "श्रेणीहरू"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2.5 text-sm",
						children: categories.slice(0, 8).map((cat) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: `/category/${cat.slug}`,
							className: linkClass,
							children: cat.name_np
						}) }, cat.id))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					hidden: !opts.footerLinks,
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mb-4 border-b border-primary-foreground/15 pb-2 text-sm font-bold text-primary-foreground",
						children: "लिंकहरू"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
						className: "space-y-2.5 text-sm",
						children: quick.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FLink, { ...l }) }, l.to + l.label))
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "col-span-2 sm:col-span-1",
					children: [opts.footerContact && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
						className: "mb-4 border-b border-primary-foreground/15 pb-2 text-sm font-bold text-primary-foreground",
						children: "सम्पर्क"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-3 text-sm text-primary-foreground/70",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-start gap-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-4 h-4 mt-0.5 text-primary-light shrink-0" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: BRAND.website,
										className: linkClass,
										children: BRAND.website.replace(/^https?:\/\//, "").replace(/\/$/, "")
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-start gap-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Phone, { className: "w-4 h-4 mt-0.5 text-primary-light shrink-0" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: BRAND.phoneHref,
										className: linkClass,
										children: BRAND.phone
									})
								]
							}),
							BRAND.email && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-start gap-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Mail, { className: "w-4 h-4 mt-0.5 text-primary-light shrink-0" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
										href: `mailto:${BRAND.email}`,
										className: linkClass,
										children: BRAND.email
									})
								]
							}),
							BRAND.address && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-start gap-2.5",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-4 h-4 mt-0.5 text-primary-light shrink-0" }),
									" ",
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: BRAND.address })
								]
							})
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: "/search#saved",
						className: "mt-5 inline-block text-sm font-semibold text-primary-foreground hover:underline",
						children: "समाचार सूचना"
					})]
				})
			]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			className: "border-t border-primary-foreground/10",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "container mx-auto flex flex-col items-center justify-between gap-2 px-4 py-5 text-center text-xs text-primary-foreground/50 sm:flex-row sm:text-left",
				children: [copyright, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex flex-wrap items-center justify-center gap-x-4 gap-y-1",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: "/privacy",
							className: "hover:text-primary-foreground",
							children: "गोपनीयता नीति"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
							to: "/terms",
							className: "hover:text-primary-foreground",
							children: "नियम तथा सर्त"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: BRAND.fullName })
					]
				})]
			})
		})]
	});
};
var HotTopics = () => {
	const { data: posts = [] } = useTrendingPosts(15, 8);
	if (!posts.length) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "border-b border-nav-border bg-nav-canvas",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto flex min-h-10 items-center px-4 sm:min-h-12",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "mr-2 inline-flex shrink-0 items-center gap-1.5 border-r border-nav-border pr-3 text-xs font-bold text-nav-brand",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "h-4 w-4 text-nav-brand" }), "Trending Now"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex min-w-0 flex-1 items-center gap-3 overflow-x-auto py-1 scrollbar-hide sm:py-2",
				children: posts.map((post, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
					to: `/post/${post.slug}`,
					title: post.title,
					className: "group inline-flex max-w-[260px] shrink-0 items-center gap-2 border-r border-nav-border pr-3 text-sm font-medium text-nav-ink/80 transition-colors last:border-0 hover:text-nav-brand",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid h-6 min-w-6 place-items-center rounded-sm bg-nav-muted px-1 text-xs font-bold text-nav-brand transition-colors group-hover:bg-nav-brand group-hover:text-nav-paper",
						children: toNepaliDigits(i + 1)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "truncate",
						children: post.title
					})]
				}, post.id))
			})]
		})
	});
};
var BreakingNewsTicker = ({ posts, loading = false }) => {
	if (loading) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		"aria-hidden": "true",
		className: "min-h-[37px] border-b border-nav-border bg-nav-canvas sm:min-h-[49px]"
	});
	if (!posts.length) return null;
	const items = [...posts, ...posts];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "border-b border-nav-border bg-nav-canvas text-nav-ink",
		role: "region",
		"aria-label": "ब्रेकिङ न्युज",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto flex min-h-9 items-stretch overflow-hidden px-3 sm:min-h-12 sm:px-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "relative inline-flex shrink-0 items-center gap-1.5 pr-2.5 text-xs font-bold sm:gap-2 sm:pr-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "grid h-5 w-5 place-items-center rounded-sm bg-nav-accent text-nav-paper sm:h-7 sm:w-7",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Radio, {
							className: "h-3 w-3 pulse-live sm:h-3.5 sm:w-3.5",
							"aria-hidden": true
						})
					}),
					"Latest News",
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute inset-y-2 right-0 w-px bg-nav-border" })
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "relative flex min-w-0 flex-1 items-center overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex w-max animate-breaking-ticker gap-6 whitespace-nowrap px-3.5 sm:gap-10 sm:px-5",
					children: items.map((post, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: `/post/${post.slug}`,
						tabIndex: i >= posts.length ? -1 : void 0,
						"aria-hidden": i >= posts.length ? true : void 0,
						className: "max-w-[68vw] truncate py-1.5 text-[13px] font-semibold text-nav-ink/80 underline-offset-4 hover:text-nav-brand hover:underline focus-visible:underline sm:max-w-none sm:py-0 sm:text-sm",
						children: post.title
					}, `${post.id}-${i}`))
				})
			})]
		})
	});
};
function AppearanceFrame({ kind, children }) {
	const config = useResolvedAppearance(kind);
	const brand = useBrand();
	const ref = (0, import_react.useRef)(null);
	const [hidden, setHidden] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		if (!config || !ref.current) return;
		const el = ref.current;
		const set = (name, v) => el.style.setProperty(name, v);
		for (const device of [
			"desktop",
			"tablet",
			"mobile"
		]) {
			const d = config[device];
			set(`--appearance-${device}-logo-width`, `${d.logoWidth}px`);
			set(`--appearance-${device}-logo-height`, `${d.logoHeight}px`);
			set(`--appearance-${device}-spacing`, `${d.spacing}px`);
		}
		set("--appearance-width", config.fullWidth ? "100%" : `${config.maxWidth}px`);
		set("--appearance-radius", `${config.radius}px`);
		set("--appearance-columns", String(config.columns));
		set("--appearance-image", config.backgroundImage && isSafeMenuUrl(config.backgroundImage) ? `url(${JSON.stringify(config.backgroundImage)})` : "none");
	}, [config]);
	(0, import_react.useEffect)(() => {
		if (!config?.hideOnScroll || kind !== "header") return;
		let y = window.scrollY;
		const scroll = () => {
			setHidden(window.scrollY > y && window.scrollY > 180);
			y = window.scrollY;
		};
		window.addEventListener("scroll", scroll, { passive: true });
		return () => window.removeEventListener("scroll", scroll);
	}, [config?.hideOnScroll, kind]);
	if (!config) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children });
	const social = config.social && kind === "header" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
		className: "flex flex-wrap justify-center gap-4",
		"aria-label": "सामाजिक सञ्जाल",
		children: brand.socials.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
			href: s.url,
			target: "_blank",
			rel: "noopener noreferrer",
			children: s.name
		}, s.name))
	}) : null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		ref,
		"data-appearance-kind": kind,
		"data-tone": config.tone,
		"data-treatment": config.treatment,
		"data-transparent": config.transparent,
		"data-sticky": config.sticky,
		"data-border": config.border,
		"data-shadow": config.shadow,
		"data-hidden": hidden,
		"data-dropdown": config.dropdown,
		"data-animation": config.animation,
		"data-align": config.desktop.alignment,
		"data-tablet-align": config.tablet.alignment,
		"data-mobile-align": config.mobile.alignment,
		className: `appearance-frame ${config.customClass}`,
		children: [
			kind === "header" && config.announcement && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "appearance-announcement px-4 py-2 text-center text-sm",
				children: config.announcement
			}),
			children,
			(social || config.ctaLabel && config.ctaUrl) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "appearance-actions flex flex-wrap items-center justify-center gap-4 px-4 py-2",
				children: [social, config.ctaLabel && config.ctaUrl && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					asChild: true,
					size: "sm",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: config.ctaUrl,
						children: config.ctaLabel
					})
				})]
			}),
			kind === "footer" && (config.description || config.html) && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "appearance-content mx-auto max-w-5xl px-4 py-6",
				children: [config.description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: config.description }), config.html && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { dangerouslySetInnerHTML: { __html: sanitizeHtml(config.html) } })]
			})
		]
	});
}
var FloatingAds = (0, import_react.lazy)(() => import("./FloatingAds-qx37n9-I.mjs").catch(() => ({ default: () => null })));
var SiteLayout = ({ children, content }) => {
	const { data: posts = [], isLoading } = usePublishedPosts();
	const breaking = posts.filter((p) => p.is_breaking).slice(0, 6);
	const ads = useSlotAds("header");
	const settings = useSiteSettings();
	const [waited, setWaited] = (0, import_react.useState)(false);
	(0, import_react.useEffect)(() => {
		const t = window.setTimeout(() => setWaited(true), 4e3);
		return () => window.clearTimeout(t);
	}, []);
	if ((ads.isLoading || settings.isLoading) && !waited) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageSkeleton, {});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppearanceProvider, {
		content,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-h-screen flex flex-col bg-background",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppearanceFrame, {
					kind: "header",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Header, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(HotTopics, {}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BreakingNewsTicker, {
					posts: breaking,
					loading: isLoading
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "min-h-[100svh] flex-1",
					children
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppearanceFrame, {
					kind: "footer",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Footer, {})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
					fallback: null,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FloatingAds, {})
				})
			]
		})
	});
};
//#endregion
export { matchPost as a, describeParams as i, ProvinceNews as n, provinceOf as o, SiteLayout as r, useSavedSearches as s, PROVINCES as t };
