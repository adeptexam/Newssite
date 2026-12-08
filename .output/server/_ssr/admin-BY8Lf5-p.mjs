import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { a as useLocation$1, i as Outlet$1, n as NavLink, o as useNavigate$1, t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { Dn as ChartColumn, Dt as LoaderCircle, Gt as History, H as Settings, It as LayoutDashboard, Lt as KeyRound, Pt as LayoutTemplate, Vt as Images, Wn as ArrowLeftRight, Xt as Globe, Zt as FolderTree, bt as Megaphone, gt as MessageSquare, l as Users, nn as FileText, r as X, rn as FileStack, wt as LogOut, yn as CirclePlus, yt as Menu } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-B4q0NYSV.mjs";
import { t as AdminContentSkeleton } from "./Skeletons-B3gX9oKz.mjs";
import { t as BrandLogo } from "./BrandLogo-Cw56Vbti.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-BY8Lf5-p.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var groups = [
	{
		label: "Overview",
		items: [{
			to: "/admin",
			label: "Dashboard",
			icon: LayoutDashboard,
			end: true,
			staffOnly: true
		}, {
			to: "/admin/analytics",
			label: "Analytics",
			icon: ChartColumn,
			perm: "analytics.view"
		}]
	},
	{
		label: "Content",
		items: [
			{
				to: "/admin/posts",
				label: "All Posts",
				icon: FileText
			},
			{
				to: "/admin/old-drafts",
				label: "Old Drafts",
				icon: FileStack,
				adminOnly: true
			},
			{
				to: "/admin/categories",
				label: "Categories",
				icon: FolderTree,
				perm: "categories.manage"
			},
			{
				to: "/admin/comments",
				label: "Comments",
				icon: MessageSquare,
				perm: "comments.moderate"
			},
			{
				to: "/admin/media",
				label: "Media Library",
				icon: Images
			},
			{
				to: "/admin/web-stories",
				label: "Web Stories",
				icon: Images,
				perm: "posts.publish"
			}
		]
	},
	{
		label: "Monetization",
		items: [{
			to: "/admin/ads",
			label: "Ads",
			icon: Megaphone,
			adminOnly: true
		}]
	},
	{
		label: "Administration",
		items: [
			{
				to: "/admin/users",
				label: "Users",
				icon: Users,
				adminOnly: true
			},
			{
				to: "/admin/roles",
				label: "Roles & Permissions",
				icon: KeyRound,
				adminOnly: true
			},
			{
				to: "/admin/homepage",
				label: "Homepage Sections",
				icon: LayoutTemplate,
				perm: "settings.manage"
			},
			{
				to: "/admin/pages",
				label: "Pages",
				icon: FileStack,
				perm: "settings.manage"
			},
			{
				to: "/admin/settings",
				label: "Settings",
				icon: Settings,
				perm: "settings.manage"
			},
			{
				to: "/admin/import-export",
				label: "Import & Export",
				icon: ArrowLeftRight,
				adminOnly: true
			},
			{
				to: "/admin/audit",
				label: "Activity Log",
				icon: History,
				adminOnly: true
			}
		]
	}
];
var TITLES = {
	"/admin": "Dashboard",
	"/admin/analytics": "Analytics",
	"/admin/posts": "Posts",
	"/admin/posts/new": "Add New Post",
	"/admin/old-drafts": "Old Drafts",
	"/admin/categories": "Categories",
	"/admin/comments": "Comments",
	"/admin/comments/history": "Comment History",
	"/admin/web-stories": "Web Stories",
	"/admin/import-export": "Import & Export",
	"/admin/ads": "Ads Management",
	"/admin/earnings": "Ad Earnings",
	"/admin/users": "Users",
	"/admin/roles": "Roles & Permissions",
	"/admin/settings": "Settings",
	"/admin/media": "Media Library",
	"/admin/homepage": "Homepage Sections",
	"/admin/pages": "Pages",
	"/admin/audit": "Activity Log"
};
var AdminLayout = () => {
	const { user, loading, isStaff, isAdmin, isSuperadmin, roleLabel, canAccessNewsroom, can, signOut } = useAuth();
	const [open, setOpen] = (0, import_react.useState)(false);
	const navigate = useNavigate$1();
	const { pathname } = useLocation$1();
	const redirectTo = loading ? null : !user ? "/auth" : !isStaff && pathname === "/admin" ? "/admin/posts" : null;
	const redirected = (0, import_react.useRef)(null);
	(0, import_react.useEffect)(() => {
		if (!redirectTo || redirected.current === redirectTo) return;
		redirected.current = redirectTo;
		navigate(redirectTo, { replace: true });
	}, [redirectTo, navigate]);
	if (loading || redirectTo) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen grid place-items-center bg-background",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-6 h-6 animate-spin text-accent" })
	});
	if (!user) return null;
	if (!canAccessNewsroom) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "min-h-screen grid place-items-center bg-background p-6",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "ok-surface p-10 text-center max-w-md",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-extrabold text-foreground",
					children: "Access Denied"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-2 text-muted-foreground",
					children: "This dashboard is available to authorized newsroom users only."
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
					to: "/",
					className: "mt-6 inline-block px-5 py-2.5 rounded-lg bg-accent text-accent-foreground font-semibold",
					children: "Homepage"
				})
			]
		})
	});
	const linkClass = ({ isActive }) => `flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm font-medium transition-colors ${isActive ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-xs" : "text-sidebar-foreground/70 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"}`;
	const title = TITLES[pathname] ?? (pathname.startsWith("/admin/posts/") ? "Edit Post" : "Newsroom");
	const SidebarInner = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex flex-col h-full",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
				to: "/",
				className: "flex items-center gap-2.5 px-2 py-1 mb-6",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "text-sidebar-foreground",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BrandLogo, { compact: true })
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "flex-1 space-y-5 overflow-y-auto",
				children: groups.map((group) => {
					const items = group.items.filter((i) => {
						if ("adminOnly" in i && i.adminOnly && !isAdmin) return false;
						if ("staffOnly" in i && i.staffOnly && !isStaff) return false;
						if ("perm" in i && i.perm && !can(i.perm)) return false;
						return true;
					});
					if (!items.length) return null;
					return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "px-3.5 text-[10px] font-bold uppercase tracking-widest text-sidebar-foreground/40",
							children: group.label
						}), items.map((item) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(NavLink, {
							to: item.to,
							end: "end" in item ? Boolean(item.end) : void 0,
							className: linkClass,
							onClick: () => setOpen(false),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(item.icon, { className: "w-4 h-4 shrink-0" }), item.label]
						}, item.to))]
					}, group.label);
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-1 pt-4 mt-4 border-t border-sidebar-border",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
						to: "/",
						className: "flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "w-4 h-4" }), " Visit Site"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: async () => {
							await signOut();
							navigate("/auth", { replace: true });
						},
						className: "w-full flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-sm text-sidebar-foreground/70 hover:bg-sidebar-accent transition-colors",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LogOut, { className: "w-4 h-4" }), " Log Out"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center gap-2.5 mt-3 px-3 py-2.5 rounded-lg bg-sidebar-accent/40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "grid place-items-center w-8 h-8 rounded-full bg-accent text-accent-foreground text-xs font-bold shrink-0",
							children: (user.email ?? "?").slice(0, 1).toUpperCase()
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[11px] text-sidebar-foreground/80 truncate",
								children: user.email
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-[10px] uppercase tracking-wider text-sidebar-foreground/40",
								children: roleLabel
							})]
						})]
					})
				]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-h-screen bg-secondary/40 flex w-full",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: "hidden lg:flex w-64 shrink-0 bg-sidebar p-4 flex-col sticky top-0 h-screen",
				children: SidebarInner
			}),
			open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:hidden fixed inset-0 z-50 flex",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-72 max-w-[80vw] bg-sidebar p-4 overflow-y-auto",
					children: SidebarInner
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: "ghost",
					className: "h-full flex-1 rounded-none bg-foreground/50",
					onClick: () => setOpen(false),
					"aria-label": "Close menu"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex-1 min-w-0 flex flex-col",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "sticky top-0 z-30 flex items-center gap-3 border-b border-border bg-card/95 backdrop-blur px-4 sm:px-6 py-3",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "ghost",
							onClick: () => setOpen((v) => !v),
							className: "lg:hidden p-2 -ml-2 rounded-lg text-foreground hover:bg-secondary",
							"aria-label": "Menu",
							children: open ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-5 h-5" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Menu, { className: "w-5 h-5" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-w-0 flex-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[11px] uppercase tracking-widest text-muted-foreground",
								children: [roleLabel, " · Newsroom"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-base font-bold text-foreground truncate",
								children: title
							})]
						}),
						can("posts.create") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							size: "sm",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
								to: "/admin/posts/new",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlus, { className: "h-4 w-4" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "hidden sm:inline",
									children: "New Post"
								})]
							})
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							asChild: true,
							variant: "outline",
							size: "icon",
							title: "Visit site",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
								to: "/",
								target: "_blank",
								"aria-label": "Visit site",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Globe, { className: "h-4 w-4" })
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("main", {
					className: "flex-1 w-full p-4 sm:p-6 lg:p-8 overflow-x-clip",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: `mx-auto w-full ${pathname.startsWith("/admin/posts/") ? "max-w-none" : "max-w-[1600px]"}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Suspense, {
							fallback: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminContentSkeleton, {}),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Outlet$1, {})
						})
					})
				})]
			})
		]
	});
};
var SplitComponent = () => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdminLayout, {});
//#endregion
export { SplitComponent as component };
