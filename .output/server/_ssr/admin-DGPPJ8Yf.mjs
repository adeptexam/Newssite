import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { Bn as ArrowUpRight, Dn as ChartColumn, S as TrendingUp, Zt as FolderTree, an as Eye, bn as CircleCheck, gn as Clock, nn as FileText, ot as PencilLine, yn as CirclePlus } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-B4q0NYSV.mjs";
import { d as useAllCategories, l as totalViews, u as useAdminPosts } from "./useNews-PwtVzm2N.mjs";
import { n as adminNumber, r as adminTimeAgo, t as POST_STATUS_LABEL } from "./adminLanguage-C41suL37.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/admin-DGPPJ8Yf.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DAY = 864e5;
var AdminDashboard = () => {
	const { can, isAdmin, user } = useAuth();
	const { data: allPosts = [], isLoading } = useAdminPosts();
	const posts = isAdmin ? allPosts : allPosts.filter((p) => p.author_id === user?.id);
	const { data: categories = [] } = useAllCategories();
	const published = posts.filter((p) => p.status === "published");
	const drafts = posts.filter((p) => p.status === "draft");
	const scheduled = posts.filter((p) => p.status === "scheduled");
	const views = posts.reduce((sum, p) => sum + totalViews(p), 0);
	const last15 = (0, import_react.useMemo)(() => {
		const since = Date.now() - 15 * DAY;
		return published.filter((p) => p.published_at && new Date(p.published_at).getTime() >= since).sort((a, b) => totalViews(b) - totalViews(a));
	}, [published]);
	const chart = (0, import_react.useMemo)(() => {
		const days = Array.from({ length: 14 }, (_, i) => {
			const d = /* @__PURE__ */ new Date(Date.now() - (13 - i) * DAY);
			d.setHours(0, 0, 0, 0);
			return {
				ts: d.getTime(),
				label: d.getDate(),
				count: 0
			};
		});
		published.forEach((p) => {
			const t = new Date(p.published_at ?? p.created_at).getTime();
			const bucket = days.find((d) => t >= d.ts && t < d.ts + DAY);
			if (bucket) bucket.count += 1;
		});
		return days;
	}, [published]);
	const chartMax = Math.max(1, ...chart.map((d) => d.count));
	const byCategory = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		posts.forEach((p) => {
			const c = p.categories;
			const key = c?.id ?? "none";
			const row = map.get(key) ?? {
				name: c?.name_np ?? "Uncategorized",
				slug: c?.slug ?? "",
				count: 0,
				views: 0
			};
			row.count += 1;
			row.views += totalViews(p);
			map.set(key, row);
		});
		return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 8);
	}, [posts]);
	const catMax = Math.max(1, ...byCategory.map((c) => c.count));
	const stats = [
		{
			label: "Total Posts",
			value: posts.length,
			icon: FileText,
			to: "/admin/posts",
			hint: "All statuses"
		},
		{
			label: "Published",
			value: published.length,
			icon: CircleCheck,
			to: "/admin/posts",
			hint: "Live"
		},
		{
			label: "Draft",
			value: drafts.length,
			icon: PencilLine,
			to: "/admin/posts",
			hint: "Unpublished"
		},
		{
			label: "Scheduled",
			value: scheduled.length,
			icon: Clock,
			to: "/admin/posts",
			hint: "Upcoming"
		},
		{
			label: "Total Views",
			value: views,
			icon: Eye,
			to: "/admin/posts",
			hint: "Manual + recorded"
		},
		{
			label: "Categories",
			value: categories.length,
			icon: FolderTree,
			to: "/admin/categories",
			hint: "Including subcategories"
		}
	];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-end justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight",
					children: "Dashboard"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mt-1.5",
					children: "Newsroom overview, performance and recent activity."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center gap-2",
					children: [can("posts.create") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
							to: "/admin/posts/new",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlus, { className: "h-4 w-4" }), "Add New Post"]
						})
					}), can("analytics.view") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						asChild: true,
						variant: "outline",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
							to: "/admin/analytics",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "h-4 w-4" }), "Analytics"]
						})
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4",
				children: stats.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
					to: s.to,
					className: "ok-surface p-4 sm:p-5 group hover:border-accent/50 hover:shadow-md transition-all",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-start justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "grid place-items-center w-9 h-9 rounded-lg bg-accent/10 text-nav-brand",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(s.icon, { className: "w-4 h-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUpRight, { className: "w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" })]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "mt-3 text-2xl sm:text-3xl font-extrabold text-foreground leading-none",
							children: isLoading ? "…" : adminNumber(s.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-xs font-semibold text-foreground mt-2",
							children: s.label
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "text-[11px] text-muted-foreground",
							children: s.hint
						})
					]
				}, s.label))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "ok-surface p-5 xl:col-span-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between mb-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "font-bold text-foreground flex items-center gap-2",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-4 h-4 text-nav-brand" }), " Publishing — Last 14 Days"]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "text-xs text-muted-foreground",
							children: [adminNumber(chart.reduce((a, b) => a + b.count, 0)), " Posts"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex items-end gap-1.5 sm:gap-2",
						children: chart.map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex-1 flex flex-col items-center gap-2 min-w-0",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "w-full h-32 flex items-end",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "w-full rounded-t-md bg-accent/80 hover:bg-accent transition-all",
									style: { height: `${Math.max(4, d.count / chartMax * 100)}%` },
									title: `${d.count}`
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-[10px] text-muted-foreground",
								children: adminNumber(d.label)
							})]
						}, d.ts))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "ok-surface p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "font-bold text-foreground flex items-center gap-2 mb-5",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(TrendingUp, { className: "w-4 h-4 text-nav-brand" }), " Trending — Last 15 Days"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ol", {
						className: "space-y-3.5",
						children: [last15.slice(0, 6).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
							className: "flex items-start gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "shrink-0 w-6 h-6 rounded-md bg-secondary grid place-items-center text-xs font-extrabold text-foreground",
								children: adminNumber(i + 1)
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
								to: `/admin/posts/${p.id}`,
								className: "min-w-0 flex-1 group",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-sm font-medium text-foreground group-hover:text-nav-brand transition-colors line-clamp-2",
									children: p.title
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "block text-[11px] text-muted-foreground mt-0.5",
									children: [
										adminNumber(totalViews(p)),
										" views · ",
										adminTimeAgo(p.published_at)
									]
								})]
							})]
						}, p.id)), !last15.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-sm text-muted-foreground",
							children: "No posts published in the last 15 days."
						})]
					})]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "ok-surface p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
						className: "font-bold text-foreground mb-5",
						children: "By Category"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("ul", {
						className: "space-y-3",
						children: [byCategory.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between text-xs mb-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-foreground truncate",
								children: c.name
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-muted-foreground shrink-0 ml-2",
								children: adminNumber(c.count)
							})]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-1.5 rounded-full bg-secondary overflow-hidden",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "h-full rounded-full bg-accent",
								style: { width: `${c.count / catMax * 100}%` }
							})
						})] }, c.name)), !byCategory.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", {
							className: "text-sm text-muted-foreground",
							children: "No data available."
						})]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
					className: "ok-surface overflow-hidden xl:col-span-2",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "px-5 py-4 border-b border-border flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-bold text-foreground",
								children: "Recent Activity"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
								to: "/admin/posts",
								className: "text-xs font-semibold text-nav-brand hover:underline",
								children: "View All"
							})]
						}),
						isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-5 text-sm text-muted-foreground",
							children: "Loading…"
						}),
						!isLoading && !posts.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "p-10 text-center text-sm text-muted-foreground",
							children: "No posts yet."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "divide-y divide-border",
							children: posts.slice(0, 8).map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center gap-3 px-5 py-3.5 hover:bg-secondary/50 transition-colors",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `shrink-0 px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider ${post.status === "published" ? "bg-accent/10 text-nav-brand" : post.status === "scheduled" ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"}`,
										children: POST_STATUS_LABEL[post.status] ?? post.status
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
										to: `/admin/posts/${post.id}`,
										className: "flex-1 min-w-0 text-sm font-medium text-foreground hover:text-nav-brand transition-colors truncate",
										children: post.title
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "hidden sm:flex items-center gap-1 text-xs text-muted-foreground shrink-0",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "w-3.5 h-3.5" }),
											" ",
											adminNumber(totalViews(post))
										]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "hidden md:block text-xs text-muted-foreground shrink-0 w-28 text-right",
										children: adminTimeAgo(post.updated_at)
									})
								]
							}, post.id))
						})
					]
				})]
			})
		]
	});
};
var SplitComponent = AdminDashboard;
//#endregion
export { SplitComponent as component };
