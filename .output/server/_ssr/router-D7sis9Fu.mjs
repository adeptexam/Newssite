import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { r as QueryClientProvider } from "../_libs/tanstack__react-query.mjs";
import { t as QueryClient } from "../_libs/tanstack__query-core.mjs";
import { a as useSiteSettings } from "./useSettings-DCYc_62u.mjs";
import { C as useRouter, Gt as redirect, _ as lazyRouteComponent, b as Link, d as Scripts, f as HeadContent, g as Outlet, h as createRouter, v as createFileRoute, y as createRootRouteWithContext } from "../_libs/@tanstack/react-router+[...].mjs";
import { a as useLocation$1 } from "./router-compat-C4G70BxG.mjs";
import { Wt as House, Y as RefreshCw, r as X } from "../_libs/lucide-react.mjs";
import { t as cva } from "../_libs/class-variance-authority+clsx.mjs";
import { r as cn } from "./button-WzBdf3Qo.mjs";
import { n as AuthProvider } from "./useAuth-B4q0NYSV.mjs";
import { t as ConfirmHost } from "./ConfirmDialog-D3bylMCP.mjs";
import { t as CustomFontLoader } from "./customFonts-DQKasImg.mjs";
import { t as Toaster } from "../_libs/sonner.mjs";
import { n as OfflineBanner, r as PageSkeleton } from "./Skeletons-B3gX9oKz.mjs";
import { r as useBrand } from "./useBrand-gppoHEeU.mjs";
import { t as Route$42 } from "../_slug-Dikhuokj.mjs";
import { t as NotFound } from "./NotFound-Bgt-qON0.mjs";
import { n as useToast } from "./use-toast-CSP3DBnY.mjs";
import { a as ToastProvider$1, i as ToastDescription$1, n as ToastAction$1, o as ToastTitle$1, r as ToastClose$1, s as ToastViewport$1, t as Toast$1 } from "../_libs/@radix-ui/react-toast+[...].mjs";
import { t as z } from "../_libs/next-themes.mjs";
import { n as TooltipProvider$1, t as TooltipContent$1 } from "../_libs/radix-ui__react-tooltip.mjs";
import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/router-D7sis9Fu.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var styles_default = "/assets/styles-D8fJulgr.css";
var ToastProvider = ToastProvider$1;
var ToastViewport = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastViewport$1, {
	ref,
	className: cn("fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]", className),
	...props
}));
ToastViewport.displayName = ToastViewport$1.displayName;
var toastVariants = cva("group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full", {
	variants: { variant: {
		default: "border bg-background text-foreground",
		destructive: "destructive group border-destructive bg-destructive text-destructive-foreground"
	} },
	defaultVariants: { variant: "default" }
});
var Toast = import_react.forwardRef(({ className, variant, ...props }, ref) => {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toast$1, {
		ref,
		className: cn(toastVariants({ variant }), className),
		...props
	});
});
Toast.displayName = Toast$1.displayName;
var ToastAction = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastAction$1, {
	ref,
	className: cn("inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors hover:bg-secondary focus:outline-hidden focus:ring-2 focus:ring-ring focus:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 group-[.destructive]:border-muted/40 group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive group-[.destructive]:hover:text-destructive-foreground group-[.destructive]:focus:ring-destructive", className),
	...props
}));
ToastAction.displayName = ToastAction$1.displayName;
var ToastClose = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastClose$1, {
	ref,
	className: cn("absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity hover:text-foreground focus:opacity-100 focus:outline-hidden focus:ring-2 group-hover:opacity-100 group-[.destructive]:text-red-300 group-[.destructive]:hover:text-red-50 group-[.destructive]:focus:ring-red-400 group-[.destructive]:focus:ring-offset-red-600", className),
	"toast-close": "",
	...props,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
}));
ToastClose.displayName = ToastClose$1.displayName;
var ToastTitle = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastTitle$1, {
	ref,
	className: cn("text-sm font-semibold", className),
	...props
}));
ToastTitle.displayName = ToastTitle$1.displayName;
var ToastDescription = import_react.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastDescription$1, {
	ref,
	className: cn("text-sm opacity-90", className),
	...props
}));
ToastDescription.displayName = ToastDescription$1.displayName;
function Toaster$2() {
	const { toasts } = useToast();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(ToastProvider, { children: [toasts.map(function({ id, title, description, action, ...props }) {
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Toast, {
			...props,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid gap-1",
					children: [title && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastTitle, { children: title }), description && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastDescription, { children: description })]
				}),
				action,
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastClose, {})
			]
		}, id);
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ToastViewport, {})] });
}
var Toaster$1 = ({ ...props }) => {
	const { theme = "system" } = z();
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster, {
		theme,
		className: "toaster group",
		toastOptions: { classNames: {
			toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
			description: "group-[.toast]:text-muted-foreground",
			actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
			cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
		} },
		...props
	});
};
var TooltipProvider = TooltipProvider$1;
var TooltipContent = import_react.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TooltipContent$1, {
	ref,
	sideOffset,
	className: cn("z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2", className),
	...props
}));
TooltipContent.displayName = TooltipContent$1.displayName;
var CHUNK_RELOAD_KEY = "ok:chunk-reload";
var isChunkError = (e) => /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk/i.test(String(e?.message ?? e ?? ""));
/** Reload at most once per session window; returns false when the one reload was already used. */
function reloadOnce() {
	try {
		const last = Number(sessionStorage.getItem("ok:chunk-reload") || 0);
		if (last && Date.now() - last < 3e4) return false;
		sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
	} catch {}
	window.location.reload();
	return true;
}
/** Catches page-load failures (stale code after an update, offline) and shows a retry screen instead of a blank page. */
var ChunkErrorBoundary = class extends import_react.Component {
	state = { error: null };
	static getDerivedStateFromError(error) {
		return { error };
	}
	componentDidCatch(error) {
		if (isChunkError(error)) reloadOnce();
	}
	retry = () => {
		try {
			sessionStorage.removeItem(CHUNK_RELOAD_KEY);
		} catch {}
		window.location.reload();
	};
	render() {
		if (!this.state.error) return this.props.children;
		const chunk = isChunkError(this.state.error);
		const admin = window.location.pathname.startsWith("/admin");
		return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
			role: "alert",
			className: "flex min-h-[100svh] items-center justify-center bg-background p-6",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "w-full max-w-md rounded-lg border border-border bg-card p-8 text-center shadow-xs",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-6 w-6" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-bold text-foreground",
						children: admin ? "This page couldn't load" : "पेज खुल्न सकेन"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-2 text-sm leading-relaxed text-muted-foreground",
						children: admin ? chunk ? "The site was updated or your connection dropped. Retry to load the latest version — you'll stay on this page." : "Something went wrong while showing this page. Retry, or go back to the dashboard." : chunk ? "साइट अपडेट भएको वा इन्टरनेट अवरुद्ध भएको हुन सक्छ। फेरि प्रयास गर्दा यही पेज खुल्छ।" : "पेज देखाउँदा समस्या आयो। फेरि प्रयास गर्नुहोस्।"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-6 flex flex-wrap justify-center gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: this.retry,
							className: "inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" }),
								" ",
								admin ? "Retry" : "फेरि प्रयास गर्नुहोस्"
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
							href: admin ? "/admin" : "/",
							className: "inline-flex items-center gap-2 rounded-md border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(House, { className: "h-4 w-4" }),
								" ",
								admin ? "Dashboard" : "गृहपृष्ठ"
							]
						})]
					})
				]
			})
		});
	}
};
/** Finds or creates one tag in <head> so settings can update it live. */
function headTag(selector, create) {
	let el = document.head.querySelector(selector);
	if (!el) {
		el = create();
		document.head.appendChild(el);
	}
	return el;
}
var meta = (attr, key) => headTag(`meta[${attr}="${key}"]`, () => {
	const m = document.createElement("meta");
	m.setAttribute(attr, key);
	return m;
});
/** Applies brand details, favicon, share image and Google services from settings. */
var BrandMetadata = () => {
	const { pathname } = useLocation$1();
	const brand = useBrand();
	const { data: s = {} } = useSiteSettings();
	const gscVerification = s["gsc_verification"];
	const gaEnabled = s["ga_enabled"];
	const gaId = s["ga_id"];
	(0, import_react.useEffect)(() => {
		if (pathname.startsWith("/post/")) return;
		const section = pathname.startsWith("/admin") ? "न्यूजरूम" : pathname === "/auth" ? "पाठक खाता" : pathname === "/search" ? "समाचार खोज" : pathname === "/latest" ? "ताजा अपडेट" : "नेपाली समाचार र अपडेट";
		document.title = `${brand.name} — ${section}`;
		meta("name", "description").setAttribute("content", brand.description);
		meta("property", "og:title").setAttribute("content", document.title);
		meta("property", "og:description").setAttribute("content", brand.description);
		meta("property", "og:type").setAttribute("content", "website");
	}, [
		pathname,
		brand.name,
		brand.description
	]);
	(0, import_react.useEffect)(() => {
		headTag("link[rel=\"icon\"]", () => Object.assign(document.createElement("link"), { rel: "icon" })).setAttribute("href", brand.favicon);
		if (!pathname.startsWith("/post/")) meta("property", "og:image").setAttribute("content", brand.ogImage);
	}, [
		brand.favicon,
		brand.ogImage,
		pathname
	]);
	(0, import_react.useEffect)(() => {
		const code = gscVerification?.trim();
		const existing = document.head.querySelector("meta[name=\"google-site-verification\"]");
		if (!code) return void existing?.remove();
		meta("name", "google-site-verification").setAttribute("content", code.replace(/.*content=["']?([^"'\s>]+).*/i, "$1"));
	}, [gscVerification]);
	(0, import_react.useEffect)(() => {
		const id = gaId?.trim();
		if (gaEnabled !== "true" || !/^G-[A-Z0-9]+$/i.test(id ?? "") || document.getElementById("ga4-src")) return;
		const src = document.createElement("script");
		src.id = "ga4-src";
		src.async = true;
		src.src = `https://www.googletagmanager.com/gtag/js?id=${id}`;
		document.head.appendChild(src);
		const w = window;
		w.dataLayer = w.dataLayer || [];
		w.gtag = function gtag() {
			w.dataLayer.push(arguments);
		};
		w.gtag("js", /* @__PURE__ */ new Date());
		w.gtag("config", id);
	}, [gaEnabled, gaId]);
	(0, import_react.useEffect)(() => {
		const w = window;
		if (gaEnabled === "true" && w.gtag) w.gtag("event", "page_view", { page_path: pathname });
	}, [pathname, gaEnabled]);
	return null;
};
function reportLovableError(error, context = {}) {
	if (typeof window === "undefined") return;
	window.__lovableEvents?.captureException?.(error, {
		source: "react_error_boundary",
		route: window.location.pathname,
		...context
	}, {
		mechanism: "react_error_boundary",
		handled: false,
		severity: "error"
	});
	const stack = error instanceof Error ? error.stack : void 0;
	window.__lovableReportRuntimeError?.({
		message: describeThrown(error),
		...stack !== void 0 && { stack },
		filename: window.location.pathname
	});
}
var MAX_SERIALIZED_LENGTH = 2e3;
function describeThrown(error) {
	if (error instanceof Response) return `Response ${error.status}${error.url ? ` at ${error.url}` : ""}`;
	if (error instanceof Error) return error.message;
	if (typeof error === "string") return error;
	const { message } = error ?? {};
	if (typeof message === "string" && message.length > 0) return message;
	try {
		return JSON.stringify(error)?.slice(0, MAX_SERIALIZED_LENGTH) ?? String(error);
	} catch {
		return String(error);
	}
}
var TITLE = "RONB Update — नेपाली समाचार र अपडेट";
var DESCRIPTION = "RONB Update — Routine of Nepal Banda Update। नेपाल र विश्वका ताजा समाचार, राजनीति, अर्थतन्त्र, समाज, प्रविधि र खेलकुदका अपडेट।";
var Route$41 = createRootRouteWithContext()({
	head: () => ({
		meta: [
			{ charSet: "utf-8" },
			{
				name: "viewport",
				content: "width=device-width, initial-scale=1"
			},
			{ title: TITLE },
			{
				name: "description",
				content: DESCRIPTION
			},
			{
				name: "author",
				content: "RONB Update"
			},
			{
				property: "og:title",
				content: TITLE
			},
			{
				property: "og:description",
				content: DESCRIPTION
			},
			{
				property: "og:site_name",
				content: "RONB Update"
			},
			{
				property: "og:type",
				content: "website"
			},
			{
				name: "twitter:card",
				content: "summary_large_image"
			}
		],
		links: [
			{
				rel: "stylesheet",
				href: styles_default
			},
			{
				rel: "icon",
				href: "/favicon.png",
				type: "image/png"
			},
			{
				rel: "alternate",
				type: "application/rss+xml",
				title: "RONB Update RSS",
				href: "/rss.xml"
			}
		]
	}),
	shellComponent: RootShell,
	component: RootComponent,
	notFoundComponent: NotFound,
	errorComponent: RootError
});
function RootShell({ children }) {
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("html", {
		lang: "ne",
		suppressHydrationWarning: true,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("head", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(HeadContent, {}) }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("body", { children: [children, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Scripts, {})] })]
	});
}
function RootComponent() {
	const { queryClient } = Route$41.useRouteContext();
	(0, import_react.useEffect)(() => {
		const onPreload = (e) => {
			e.preventDefault();
			reloadOnce();
		};
		const onRejection = (e) => {
			if (isChunkError(e.reason)) reloadOnce();
		};
		window.addEventListener("vite:preloadError", onPreload);
		window.addEventListener("unhandledrejection", onRejection);
		const t = window.setTimeout(() => {
			if (!document.querySelector("[role=\"alert\"] h1")) sessionStorage.removeItem(CHUNK_RELOAD_KEY);
		}, 1e4);
		return () => {
			window.removeEventListener("vite:preloadError", onPreload);
			window.removeEventListener("unhandledrejection", onRejection);
			window.clearTimeout(t);
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(QueryClientProvider, {
		client: queryClient,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(TooltipProvider, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$2, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Toaster$1, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ConfirmHost, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(OfflineBanner, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandMetadata, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CustomFontLoader, {}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AuthProvider, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChunkErrorBoundary, { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
				fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(PageSkeleton, {}),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet, {})
			}) }) })
		] })
	});
}
function RootError({ error, reset }) {
	const router = useRouter();
	(0, import_react.useEffect)(() => {
		console.error(error);
		reportLovableError(error, { boundary: "tanstack_root_error_component" });
	}, [error]);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "flex min-h-screen items-center justify-center bg-background px-4 text-foreground",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "max-w-md text-center",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-bold",
					children: "This page didn't load"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-sm text-muted-foreground",
					children: "पृष्ठ खुल्न सकेन। फेरि प्रयास गर्नुहोस्।"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-6 flex justify-center gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						className: "rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground",
						onClick: () => {
							router.invalidate();
							reset();
						},
						children: "Try again"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link, {
						to: "/",
						className: "rounded-md border border-border px-4 py-2 text-sm font-semibold",
						children: "Go home"
					})]
				})
			]
		})
	});
}
var $$splitComponentImporter$33 = () => import("./routes-C-bYf3Pi.mjs");
var Route$40 = createFileRoute("/")({
	head: () => ({ meta: [
		{ title: "RONB Update — नेपाली समाचार र अपडेट" },
		{
			name: "description",
			content: "नेपाल र विश्वका ताजा समाचार, राजनीति, समाज र खेलकुदका अपडेट।"
		},
		{
			property: "og:title",
			content: "RONB Update — नेपाली समाचार र अपडेट"
		},
		{
			property: "og:description",
			content: "नेपाल र विश्वका ताजा समाचार, राजनीति, समाज र खेलकुदका अपडेट।"
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary_large_image"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$33, "component")
});
var $$splitComponentImporter$32 = () => import("./about-DPMFtUrT.mjs");
var Route$39 = createFileRoute("/about")({ component: lazyRouteComponent($$splitComponentImporter$32, "component") });
var $$splitComponentImporter$31 = () => import("./admin-BY8Lf5-p.mjs");
var Route$38 = createFileRoute("/admin")({ component: lazyRouteComponent($$splitComponentImporter$31, "component") });
var $$splitComponentImporter$30 = () => import("./advertise-DfaYDkLX.mjs");
var Route$37 = createFileRoute("/advertise")({ component: lazyRouteComponent($$splitComponentImporter$30, "component") });
var $$splitComponentImporter$29 = () => import("./auth-BymLqbgg.mjs");
var Route$36 = createFileRoute("/auth")({ component: lazyRouteComponent($$splitComponentImporter$29, "component") });
var $$splitComponentImporter$28 = () => import("./contact-CS_9T8Rm.mjs");
var Route$35 = createFileRoute("/contact")({ component: lazyRouteComponent($$splitComponentImporter$28, "component") });
var $$splitComponentImporter$27 = () => import("./latest-ouIVZEDg.mjs");
var Route$34 = createFileRoute("/latest")({ component: lazyRouteComponent($$splitComponentImporter$27, "component") });
var Route$33 = createFileRoute("/login")({ beforeLoad: () => {
	throw redirect({
		to: "/auth",
		statusCode: 301
	});
} });
/** Same-address copy of the live Google News sitemap so search engines and readers never see the backend address. */
var Route$32 = createFileRoute("/news-sitemap.xml")({ server: { handlers: { GET: async () => {
	const base = processModule.env["SUPABASE_URL"] ?? processModule.env["VITE_SUPABASE_URL"];
	const res = await fetch(`${base}/functions/v1/feeds?type=news`);
	if (!res.ok) return new Response("Feed unavailable", { status: 502 });
	return new Response(await res.text(), { headers: {
		"Content-Type": "application/xml; charset=utf-8",
		"Cache-Control": "public, max-age=600"
	} });
} } } });
var $$splitComponentImporter$26 = () => import("./privacy-Bre16kIz.mjs");
var Route$31 = createFileRoute("/privacy")({ component: lazyRouteComponent($$splitComponentImporter$26, "component") });
var $$splitComponentImporter$25 = () => import("./profile-CdlfjNhC.mjs");
var Route$30 = createFileRoute("/profile")({ component: lazyRouteComponent($$splitComponentImporter$25, "component") });
var $$splitComponentImporter$24 = () => import("./reset-password-CZ9v3PFv.mjs");
var Route$29 = createFileRoute("/reset-password")({ component: lazyRouteComponent($$splitComponentImporter$24, "component") });
/** Same-address copy of the live RSS feed so search engines and readers never see the backend address. */
var Route$28 = createFileRoute("/rss.xml")({ server: { handlers: { GET: async () => {
	const base = processModule.env["SUPABASE_URL"] ?? processModule.env["VITE_SUPABASE_URL"];
	const res = await fetch(`${base}/functions/v1/feeds?type=rss`);
	if (!res.ok) return new Response("Feed unavailable", { status: 502 });
	return new Response(await res.text(), { headers: {
		"Content-Type": "application/rss+xml; charset=utf-8",
		"Cache-Control": "public, max-age=600"
	} });
} } } });
var $$splitComponentImporter$23 = () => import("./search-ShRureh8.mjs");
var Route$27 = createFileRoute("/search")({
	head: () => ({ meta: [
		{ title: "समाचार खोज | RONB Update" },
		{
			name: "description",
			content: "RONB Update का समाचार श्रेणी, प्रदेश र मितिअनुसार खोज्नुहोस्।"
		},
		{
			property: "og:title",
			content: "समाचार खोज | RONB Update"
		},
		{
			property: "og:description",
			content: "RONB Update का समाचार श्रेणी, प्रदेश र मितिअनुसार खोज्नुहोस्।"
		},
		{
			property: "og:type",
			content: "website"
		},
		{
			name: "twitter:card",
			content: "summary"
		}
	] }),
	component: lazyRouteComponent($$splitComponentImporter$23, "component")
});
/** Same-address copy of the live story sitemap so search engines and readers never see the backend address. */
var Route$26 = createFileRoute("/sitemap-posts.xml")({ server: { handlers: { GET: async () => {
	const base = processModule.env["SUPABASE_URL"] ?? processModule.env["VITE_SUPABASE_URL"];
	const res = await fetch(`${base}/functions/v1/feeds?type=sitemap`);
	if (!res.ok) return new Response("Feed unavailable", { status: 502 });
	return new Response(await res.text(), { headers: {
		"Content-Type": "application/xml; charset=utf-8",
		"Cache-Control": "public, max-age=600"
	} });
} } } });
var $$splitComponentImporter$22 = () => import("./terms-Cyys_cwT.mjs");
var Route$25 = createFileRoute("/terms")({ component: lazyRouteComponent($$splitComponentImporter$22, "component") });
var $$splitComponentImporter$21 = () => import("./admin-DGPPJ8Yf.mjs");
var Route$24 = createFileRoute("/admin/")({ component: lazyRouteComponent($$splitComponentImporter$21, "component") });
var $$splitComponentImporter$20 = () => import("./ads-CJ_Nr728.mjs");
var Route$23 = createFileRoute("/admin/ads")({ component: lazyRouteComponent($$splitComponentImporter$20, "component") });
var $$splitComponentImporter$19 = () => import("./analytics-DG2fIWKr.mjs");
var Route$22 = createFileRoute("/admin/analytics")({ component: lazyRouteComponent($$splitComponentImporter$19, "component") });
var $$splitComponentImporter$18 = () => import("./audit-C9yo1wsv.mjs");
var Route$21 = createFileRoute("/admin/audit")({ component: lazyRouteComponent($$splitComponentImporter$18, "component") });
var $$splitComponentImporter$17 = () => import("./categories-hgYWNwZ_.mjs");
var Route$20 = createFileRoute("/admin/categories")({ component: lazyRouteComponent($$splitComponentImporter$17, "component") });
var Route$19 = createFileRoute("/admin/earnings")({ beforeLoad: () => {
	throw redirect({
		to: "/admin/settings",
		replace: true
	});
} });
var $$splitComponentImporter$16 = () => import("./homepage-DvQzfRn4.mjs");
var Route$18 = createFileRoute("/admin/homepage")({ component: lazyRouteComponent($$splitComponentImporter$16, "component") });
var $$splitComponentImporter$15 = () => import("./import-export-8lPmqpG0.mjs");
var Route$17 = createFileRoute("/admin/import-export")({ component: lazyRouteComponent($$splitComponentImporter$15, "component") });
var $$splitComponentImporter$14 = () => import("./media-C9jXUBJz.mjs");
var Route$16 = createFileRoute("/admin/media")({ component: lazyRouteComponent($$splitComponentImporter$14, "component") });
var $$splitComponentImporter$13 = () => import("./old-drafts-BzfLdU46.mjs");
var Route$15 = createFileRoute("/admin/old-drafts")({ component: lazyRouteComponent($$splitComponentImporter$13, "component") });
var $$splitComponentImporter$12 = () => import("./pages-IifkI0WS.mjs");
var Route$14 = createFileRoute("/admin/pages")({ component: lazyRouteComponent($$splitComponentImporter$12, "component") });
var $$splitComponentImporter$11 = () => import("./roles-o0ZrOEs_.mjs");
var Route$13 = createFileRoute("/admin/roles")({ component: lazyRouteComponent($$splitComponentImporter$11, "component") });
var $$splitComponentImporter$10 = () => import("./settings-CKj0FxRq.mjs");
var Route$12 = createFileRoute("/admin/settings")({ component: lazyRouteComponent($$splitComponentImporter$10, "component") });
var $$splitComponentImporter$9 = () => import("./users-Dv6F93p_.mjs");
var Route$11 = createFileRoute("/admin/users")({ component: lazyRouteComponent($$splitComponentImporter$9, "component") });
var $$splitComponentImporter$8 = () => import("./web-stories-sHQPbZRi.mjs");
var Route$10 = createFileRoute("/admin/web-stories")({ component: lazyRouteComponent($$splitComponentImporter$8, "component") });
var $$splitComponentImporter$7 = () => import("../_id-C-DHzOrW.mjs");
var Route$9 = createFileRoute("/author/$id")({ component: lazyRouteComponent($$splitComponentImporter$7, "component") });
var $$splitComponentImporter$6 = () => import("../_slug-ukou7OVs.mjs");
var Route$8 = createFileRoute("/category/$slug")({ component: lazyRouteComponent($$splitComponentImporter$6, "component") });
var $$splitComponentImporter$5 = () => import("../_slug-DOC_iM9g.mjs");
var Route$7 = createFileRoute("/post/$slug")({ component: lazyRouteComponent($$splitComponentImporter$5, "component") });
var $$splitComponentImporter$4 = () => import("./comments-6mI5hztX.mjs");
var Route$6 = createFileRoute("/admin/comments/")({ component: lazyRouteComponent($$splitComponentImporter$4, "component") });
var $$splitComponentImporter$3 = () => import("./history-BwKKMp1K.mjs");
var Route$5 = createFileRoute("/admin/comments/history")({ component: lazyRouteComponent($$splitComponentImporter$3, "component") });
var $$splitComponentImporter$2 = () => import("./posts-Ca8HGOZY.mjs");
var Route$4 = createFileRoute("/admin/posts/")({ component: lazyRouteComponent($$splitComponentImporter$2, "component") });
var $$splitComponentImporter$1 = () => import("../_id-BIwbom3h.mjs");
var Route$3 = createFileRoute("/admin/posts/$id")({ component: lazyRouteComponent($$splitComponentImporter$1, "component") });
var $$splitComponentImporter = () => import("./new-Bw3M3Z1c.mjs");
var Route$2 = createFileRoute("/admin/posts/new")({ component: lazyRouteComponent($$splitComponentImporter, "component") });
/** Called every 30 minutes by the database scheduler. The caller must send the private job token. */
var Route$1 = createFileRoute("/api/public/import-news")({ server: { handlers: { POST: async ({ request }) => {
	const { supabaseAdmin } = await import("./client.server-KzwUIAkW.mjs");
	const token = request.headers.get("x-job-token") ?? "";
	const { data: row } = await supabaseAdmin.from("job_tokens").select("token").eq("name", "news_import").maybeSingle();
	if (!row?.token || token.length !== row.token.length || token !== row.token) return new Response("Forbidden", { status: 403 });
	const { importFeeds } = await import("./fetch-news.server-COL-N3aY.mjs");
	try {
		const result = await importFeeds(supabaseAdmin);
		return Response.json({
			inserted: result.inserted,
			skipped: result.skipped,
			sources: result.report.length
		});
	} catch (e) {
		console.error("scheduled import failed", e instanceof Error ? e.message : e);
		return Response.json({ error: "Import failed" }, { status: 500 });
	}
} } } });
/**
* Called by the database when a scheduled story publishes itself. Adds the missing summary and read-aloud audio
* to stories that published themselves on schedule. The caller must send the private job token.
*/
var Route = createFileRoute("/api/public/scheduled-extras")({ server: { handlers: { POST: async ({ request }) => {
	const { supabaseAdmin } = await import("./client.server-KzwUIAkW.mjs");
	const token = request.headers.get("x-job-token") ?? "";
	const { data: row } = await supabaseAdmin.from("job_tokens").select("token").eq("name", "scheduled_extras").maybeSingle();
	if (!row?.token || token.length !== row.token.length || token !== row.token) return new Response("Forbidden", { status: 403 });
	const key = processModule.env["LOVABLE_API_KEY"];
	if (!key) return Response.json({ error: "AI not configured" }, { status: 500 });
	const body = await request.json().catch(() => ({}));
	const postId = typeof body.post_id === "string" && /^[0-9a-f-]{36}$/i.test(body.post_id) ? body.post_id : null;
	const since = (/* @__PURE__ */ new Date(Date.now() - 1728e5)).toISOString();
	let query = supabaseAdmin.from("posts").select("id").eq("status", "published").eq("audio_status", "none").not("scheduled_at", "is", null).gte("published_at", since);
	if (postId) query = query.eq("id", postId);
	const { data: due } = await query.order("published_at", { ascending: true }).limit(1);
	const { generateArticleExtras } = await import("./article-audio.server-7lOr9TJQ.mjs");
	const done = [];
	for (const p of due ?? []) try {
		await generateArticleExtras(supabaseAdmin, key, p.id);
		done.push(p.id);
	} catch (e) {
		console.error("scheduled extras failed", e instanceof Error ? e.message : e);
		await supabaseAdmin.from("posts").update({ audio_status: "failed" }).eq("id", p.id);
	}
	return Response.json({ processed: done.length });
} } } });
var IndexRoute = Route$40.update({
	id: "/",
	path: "/",
	getParentRoute: () => Route$41
});
var AboutRoute = Route$39.update({
	id: "/about",
	path: "/about",
	getParentRoute: () => Route$41
});
var AdminRoute = Route$38.update({
	id: "/admin",
	path: "/admin",
	getParentRoute: () => Route$41
});
var AdvertiseRoute = Route$37.update({
	id: "/advertise",
	path: "/advertise",
	getParentRoute: () => Route$41
});
var AuthRoute = Route$36.update({
	id: "/auth",
	path: "/auth",
	getParentRoute: () => Route$41
});
var ContactRoute = Route$35.update({
	id: "/contact",
	path: "/contact",
	getParentRoute: () => Route$41
});
var LatestRoute = Route$34.update({
	id: "/latest",
	path: "/latest",
	getParentRoute: () => Route$41
});
var LoginRoute = Route$33.update({
	id: "/login",
	path: "/login",
	getParentRoute: () => Route$41
});
var NewsSitemapDotxmlRoute = Route$32.update({
	id: "/news-sitemap.xml",
	path: "/news-sitemap.xml",
	getParentRoute: () => Route$41
});
var PrivacyRoute = Route$31.update({
	id: "/privacy",
	path: "/privacy",
	getParentRoute: () => Route$41
});
var ProfileRoute = Route$30.update({
	id: "/profile",
	path: "/profile",
	getParentRoute: () => Route$41
});
var ResetPasswordRoute = Route$29.update({
	id: "/reset-password",
	path: "/reset-password",
	getParentRoute: () => Route$41
});
var RssDotxmlRoute = Route$28.update({
	id: "/rss.xml",
	path: "/rss.xml",
	getParentRoute: () => Route$41
});
var SearchRoute = Route$27.update({
	id: "/search",
	path: "/search",
	getParentRoute: () => Route$41
});
var SitemapPostsDotxmlRoute = Route$26.update({
	id: "/sitemap-posts.xml",
	path: "/sitemap-posts.xml",
	getParentRoute: () => Route$41
});
var TermsRoute = Route$25.update({
	id: "/terms",
	path: "/terms",
	getParentRoute: () => Route$41
});
var AdminIndexRoute = Route$24.update({
	id: "/",
	path: "/",
	getParentRoute: () => AdminRoute
});
var AdminAdsRoute = Route$23.update({
	id: "/ads",
	path: "/ads",
	getParentRoute: () => AdminRoute
});
var AdminAnalyticsRoute = Route$22.update({
	id: "/analytics",
	path: "/analytics",
	getParentRoute: () => AdminRoute
});
var AdminAuditRoute = Route$21.update({
	id: "/audit",
	path: "/audit",
	getParentRoute: () => AdminRoute
});
var AdminCategoriesRoute = Route$20.update({
	id: "/categories",
	path: "/categories",
	getParentRoute: () => AdminRoute
});
var AdminEarningsRoute = Route$19.update({
	id: "/earnings",
	path: "/earnings",
	getParentRoute: () => AdminRoute
});
var AdminHomepageRoute = Route$18.update({
	id: "/homepage",
	path: "/homepage",
	getParentRoute: () => AdminRoute
});
var AdminImportExportRoute = Route$17.update({
	id: "/import-export",
	path: "/import-export",
	getParentRoute: () => AdminRoute
});
var AdminMediaRoute = Route$16.update({
	id: "/media",
	path: "/media",
	getParentRoute: () => AdminRoute
});
var AdminOldDraftsRoute = Route$15.update({
	id: "/old-drafts",
	path: "/old-drafts",
	getParentRoute: () => AdminRoute
});
var AdminPagesRoute = Route$14.update({
	id: "/pages",
	path: "/pages",
	getParentRoute: () => AdminRoute
});
var AdminRolesRoute = Route$13.update({
	id: "/roles",
	path: "/roles",
	getParentRoute: () => AdminRoute
});
var AdminSettingsRoute = Route$12.update({
	id: "/settings",
	path: "/settings",
	getParentRoute: () => AdminRoute
});
var AdminUsersRoute = Route$11.update({
	id: "/users",
	path: "/users",
	getParentRoute: () => AdminRoute
});
var AdminWebStoriesRoute = Route$10.update({
	id: "/web-stories",
	path: "/web-stories",
	getParentRoute: () => AdminRoute
});
var AuthorIdRoute = Route$9.update({
	id: "/author/$id",
	path: "/author/$id",
	getParentRoute: () => Route$41
});
var CategorySlugRoute = Route$8.update({
	id: "/category/$slug",
	path: "/category/$slug",
	getParentRoute: () => Route$41
});
var PageSlugRoute = Route$42.update({
	id: "/page/$slug",
	path: "/page/$slug",
	getParentRoute: () => Route$41
});
var PostSlugRoute = Route$7.update({
	id: "/post/$slug",
	path: "/post/$slug",
	getParentRoute: () => Route$41
});
var AdminCommentsIndexRoute = Route$6.update({
	id: "/comments/",
	path: "/comments/",
	getParentRoute: () => AdminRoute
});
var AdminCommentsHistoryRoute = Route$5.update({
	id: "/comments/history",
	path: "/comments/history",
	getParentRoute: () => AdminRoute
});
var AdminPostsIndexRoute = Route$4.update({
	id: "/posts/",
	path: "/posts/",
	getParentRoute: () => AdminRoute
});
var AdminPostsIdRoute = Route$3.update({
	id: "/posts/$id",
	path: "/posts/$id",
	getParentRoute: () => AdminRoute
});
var AdminPostsNewRoute = Route$2.update({
	id: "/posts/new",
	path: "/posts/new",
	getParentRoute: () => AdminRoute
});
var ApiPublicImportNewsRoute = Route$1.update({
	id: "/api/public/import-news",
	path: "/api/public/import-news",
	getParentRoute: () => Route$41
});
var ApiPublicScheduledExtrasRoute = Route.update({
	id: "/api/public/scheduled-extras",
	path: "/api/public/scheduled-extras",
	getParentRoute: () => Route$41
});
var AdminRouteChildren = {
	AdminAdsRoute,
	AdminAnalyticsRoute,
	AdminAuditRoute,
	AdminCategoriesRoute,
	AdminEarningsRoute,
	AdminHomepageRoute,
	AdminImportExportRoute,
	AdminMediaRoute,
	AdminOldDraftsRoute,
	AdminPagesRoute,
	AdminRolesRoute,
	AdminSettingsRoute,
	AdminUsersRoute,
	AdminWebStoriesRoute,
	AdminIndexRoute,
	AdminCommentsHistoryRoute,
	AdminPostsIdRoute,
	AdminPostsNewRoute,
	AdminCommentsIndexRoute,
	AdminPostsIndexRoute
};
var rootRouteChildren = {
	IndexRoute,
	AboutRoute,
	AdminRoute: AdminRoute._addFileChildren(AdminRouteChildren),
	AdvertiseRoute,
	AuthRoute,
	ContactRoute,
	LatestRoute,
	LoginRoute,
	NewsSitemapDotxmlRoute,
	PrivacyRoute,
	ProfileRoute,
	ResetPasswordRoute,
	RssDotxmlRoute,
	SearchRoute,
	SitemapPostsDotxmlRoute,
	TermsRoute,
	AuthorIdRoute,
	CategorySlugRoute,
	PageSlugRoute,
	PostSlugRoute,
	ApiPublicImportNewsRoute,
	ApiPublicScheduledExtrasRoute
};
var routeTree = Route$41._addFileChildren(rootRouteChildren)._addFileTypes();
var getRouter = () => {
	const queryClient = new QueryClient({ defaultOptions: { queries: {
		staleTime: 6e4,
		refetchOnWindowFocus: false
	} } });
	return createRouter({
		routeTree,
		context: { queryClient },
		scrollRestoration: true,
		defaultPreloadStaleTime: 0
	});
};
//#endregion
export { getRouter };
