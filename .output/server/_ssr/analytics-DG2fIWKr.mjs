import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as supabase } from "./client-BqXUOM6H.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { $t as Flame, An as CalendarRange, Dn as ChartColumn, G as ScrollText, Zt as FolderTree, an as Eye, b as Trophy, ft as MousePointerClick, gn as Clock, qt as Hash, st as PenLine } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-B4q0NYSV.mjs";
import { l as totalViews, u as useAdminPosts } from "./useNews-PwtVzm2N.mjs";
import { n as adminNumber } from "./adminLanguage-C41suL37.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/analytics-DG2fIWKr.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var DAY = 864e5;
/** Preset range ending now. */
var presetRange = (days) => ({
	from: Date.now() - days * DAY,
	to: Date.now()
});
/** Custom range from YYYY-MM-DD inputs, inclusive of the whole end day. */
function customRange(from, to) {
	if (!from || !to) return null;
	const f = (/* @__PURE__ */ new Date(`${from}T00:00:00`)).getTime();
	const t = (/* @__PURE__ */ new Date(`${to}T23:59:59.999`)).getTime();
	if (Number.isNaN(f) || Number.isNaN(t) || f > t) return null;
	return {
		from: f,
		to: t
	};
}
var inRange = (iso, r) => {
	if (!iso) return false;
	const t = new Date(iso).getTime();
	return t >= r.from && t <= r.to;
};
/** Days needed for reader stats to cover the range start. */
var daysSince = (r) => Math.max(1, Math.ceil((Date.now() - r.from) / DAY));
/** Aggregated reader analytics for the admin dashboard (staff only). */
function useReadStats(range) {
	return useQuery({
		queryKey: [
			"admin",
			"read-stats",
			range.from,
			range.to
		],
		queryFn: async () => {
			const { data, error } = await supabase.rpc("post_read_stats", {
				_days: daysSince(range),
				_from: new Date(range.from).toISOString(),
				_to: new Date(range.to).toISOString()
			});
			if (error) throw error;
			return (data ?? []).map((r) => ({
				...r,
				readers: Number(r["readers"] ?? 0),
				avg_seconds: Number(r["avg_seconds"] ?? 0),
				total_seconds: Number(r["total_seconds"] ?? 0),
				avg_scroll: Number(r["avg_scroll"] ?? 0),
				depth_25: Number(r["depth_25"] ?? 0),
				depth_50: Number(r["depth_50"] ?? 0),
				depth_75: Number(r["depth_75"] ?? 0),
				depth_100: Number(r["depth_100"] ?? 0),
				reached_comments: Number(r["reached_comments"] ?? 0),
				reached_related: Number(r["reached_related"] ?? 0),
				reached_end: Number(r["reached_end"] ?? 0)
			}));
		}
	});
}
var Panel = ({ icon: Icon, title, hint, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
	className: "ok-surface min-w-0 overflow-hidden",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "flex items-center gap-2 border-b border-border px-4 py-3",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "h-4 w-4 text-accent" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
				className: "text-sm font-extrabold text-foreground",
				children: title
			}),
			hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "ml-auto text-[11px] text-muted-foreground",
				children: hint
			})
		]
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-4",
		children
	})]
});
var BarRow = ({ label, value, max, sub, to }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "mb-1 flex items-baseline justify-between gap-3 text-sm",
	children: [to ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
		to,
		className: "truncate font-semibold text-foreground hover:text-accent",
		children: label
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "truncate font-semibold text-foreground",
		children: label
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
		className: "shrink-0 tabular-nums text-muted-foreground",
		children: [adminNumber(value), sub && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "ml-1 text-[11px]",
			children: sub
		})]
	})]
}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
	className: "h-1.5 overflow-hidden rounded-full bg-secondary",
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "h-full rounded-full bg-accent",
		style: { width: `${max ? Math.max(3, value / max * 100) : 0}%` }
	})
})] });
/** Editorial insights for the chosen period: categories, keywords, trending stories and authors. */
function ContentInsights({ range }) {
	const { data: posts = [] } = useAdminPosts();
	const d = (0, import_react.useMemo)(() => {
		const pub = posts.filter((p) => p.status === "published" && !p.is_sample);
		const periodPub = pub.filter((p) => inRange(p.published_at, range));
		const cats = /* @__PURE__ */ new Map();
		const kw = /* @__PURE__ */ new Map();
		periodPub.forEach((p) => {
			const v = totalViews(p);
			const k = p.categories?.name_np ?? "Uncategorized";
			const c = cats.get(k) ?? {
				label: k,
				slug: p.categories?.slug,
				views: 0,
				posts: 0
			};
			c.views += v;
			c.posts++;
			cats.set(k, c);
			(p.seo_keywords ?? []).forEach((w) => {
				const key = w.trim();
				if (!key) return;
				const e = kw.get(key) ?? {
					views: 0,
					posts: 0
				};
				e.views += v;
				e.posts++;
				kw.set(key, e);
			});
		});
		const authors = /* @__PURE__ */ new Map();
		posts.forEach((p) => {
			const published = p.status === "published";
			if (!inRange(published ? p.published_at : p.created_at, range)) return;
			const key = p.author_id ?? `name:${p.author_name ?? ""}`;
			const a = authors.get(key) ?? {
				name: p.author_name || "Unknown",
				key,
				posts: 0,
				published: 0,
				drafts: 0,
				views: 0
			};
			a.posts++;
			if (published) {
				a.published++;
				a.views += totalViews(p);
			} else a.drafts++;
			authors.set(key, a);
		});
		return {
			cats: [...cats.values()].sort((a, b) => b.views - a.views).slice(0, 8),
			kw: [...kw.entries()].sort((a, b) => b[1].views - a[1].views).slice(0, 18),
			trending: [...periodPub].sort((a, b) => totalViews(b) - totalViews(a)).slice(0, 6),
			allTime: [...pub].sort((a, b) => totalViews(b) - totalViews(a)).slice(0, 6),
			authors: [...authors.values()].sort((a, b) => b.posts - a.posts).slice(0, 10),
			newInRange: periodPub.length
		};
	}, [posts, range]);
	const catMax = d.cats[0]?.views ?? 0;
	const kwMax = d.kw[0]?.[1].views ?? 1;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "grid grid-cols-1 gap-5 lg:grid-cols-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				icon: Flame,
				title: "Trending Now",
				hint: `${adminNumber(d.newInRange)} stories published in this period`,
				children: d.trending.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "space-y-3",
					children: d.trending.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-6 shrink-0 text-center text-lg font-extrabold text-accent/40 tabular-nums",
								children: i + 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
								to: `/post/${p.slug}`,
								className: "line-clamp-2 flex-1 text-sm font-semibold text-foreground hover:text-accent",
								children: p.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "shrink-0 text-xs tabular-nums text-muted-foreground",
								children: [adminNumber(totalViews(p)), " views"]
							})
						]
					}, p.id))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No stories were published in this period."
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				icon: Trophy,
				title: "Highest Views (All Time)",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "space-y-3",
					children: d.allTime.map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
						className: "flex items-center gap-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "w-6 shrink-0 text-center text-lg font-extrabold text-accent/40 tabular-nums",
								children: i + 1
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
								to: `/post/${p.slug}`,
								className: "line-clamp-2 flex-1 text-sm font-semibold text-foreground hover:text-accent",
								children: p.title
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
								className: "shrink-0 text-xs tabular-nums text-muted-foreground",
								children: [adminNumber(totalViews(p)), " views"]
							})
						]
					}, p.id))
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				icon: FolderTree,
				title: "Popular Categories",
				hint: "Stories published in this period",
				children: d.cats.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
					className: "space-y-3",
					children: d.cats.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BarRow, {
						label: c.label,
						value: c.views,
						max: catMax,
						sub: `· ${c.posts} posts`,
						to: c.slug ? `/category/${c.slug}` : void 0
					}, c.label))
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No stories were published in this period."
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
				icon: Hash,
				title: "Popular Keywords & Tags",
				hint: "Sized by views",
				children: d.kw.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-wrap gap-2",
					children: d.kw.map(([w, e]) => {
						const s = e.views / kwMax;
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
							to: `/search?q=${encodeURIComponent(w)}`,
							title: `${adminNumber(e.views)} views · ${e.posts} posts`,
							className: `rounded-full border px-3 py-1 font-semibold transition-colors hover:border-accent hover:text-accent ${s > .6 ? "border-accent bg-accent-soft text-base text-accent" : s > .25 ? "border-border text-sm text-foreground" : "border-border text-xs text-muted-foreground"}`,
							children: ["#", w]
						}, w);
					})
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "No keywords on stories published in this period."
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "min-w-0 lg:col-span-2",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Panel, {
					icon: PenLine,
					title: "Author Report",
					hint: "Posts written in this period and views earned",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "-m-4 overflow-x-auto",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
							className: "w-full min-w-[560px] text-sm",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
								className: "bg-secondary/60 text-left text-[11px] uppercase tracking-wider text-muted-foreground",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-4 py-2.5",
										children: "Author"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-2.5 text-right",
										children: "Posts"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-2.5 text-right",
										children: "Published"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-2.5 text-right",
										children: "Drafts / Other"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
										className: "px-3 py-2.5 text-right",
										children: "Views"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", { className: "px-4 py-2.5" })
								] })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
								className: "divide-y divide-border",
								children: [d.authors.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
										className: "px-4 py-2.5 font-semibold text-foreground",
										children: [a.name, a.key.startsWith("name:") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "ml-2 text-[10px] font-bold uppercase text-muted-foreground",
											children: "Imported credit"
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-2.5 text-right tabular-nums",
										children: adminNumber(a.posts)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-2.5 text-right tabular-nums",
										children: adminNumber(a.published)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-2.5 text-right tabular-nums",
										children: adminNumber(a.drafts)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-3 py-2.5 text-right tabular-nums font-semibold",
										children: adminNumber(a.views)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
										className: "px-4 py-2.5 text-right",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
											to: `/admin/posts?author=${encodeURIComponent(a.key)}`,
											className: "text-xs font-semibold text-accent hover:underline",
											children: "View posts"
										})
									})
								] }, a.key)), !d.authors.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 6,
									className: "px-4 py-4 text-muted-foreground",
									children: "No posts written in this period."
								}) })]
							})]
						})
					})
				})
			})
		]
	});
}
var RANGES = [
	{
		days: 1,
		label: "Last 24 Hours"
	},
	{
		days: 7,
		label: "Last 7 Days"
	},
	{
		days: 30,
		label: "Last 30 Days"
	},
	{
		days: 365,
		label: "Last 365 Days"
	}
];
function durationNp(sec) {
	const rounded = Math.round(sec);
	if (rounded < 60) return `${adminNumber(rounded)} seconds`;
	const m = Math.floor(rounded / 60);
	const s = rounded % 60;
	return `${adminNumber(m)} min ${adminNumber(s)} sec`;
}
var Kpi = ({ icon: Icon, label, value, hint }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
	className: "ok-surface p-4",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center gap-2 text-muted-foreground",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Icon, { className: "w-4 h-4 text-accent" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "text-[11px] font-bold uppercase tracking-wider",
				children: label
			})]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-2xl font-extrabold text-foreground",
			children: value
		}),
		hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "text-[11px] text-muted-foreground mt-0.5",
			children: hint
		})
	]
});
var AdminAnalytics = () => {
	const [days, setDays] = (0, import_react.useState)(30);
	const today = (/* @__PURE__ */ new Date()).toISOString().slice(0, 10);
	const [cFrom, setCFrom] = (0, import_react.useState)((/* @__PURE__ */ new Date(Date.now() - 30 * DAY)).toISOString().slice(0, 10));
	const [cTo, setCTo] = (0, import_react.useState)(today);
	const custom = customRange(cFrom, cTo);
	const range = (0, import_react.useMemo)(() => days === "custom" ? custom ?? presetRange(30) : presetRange(days), [
		days,
		cFrom,
		cTo
	]);
	const { data: allStats = [], isPending, isError, refetch } = useReadStats(range);
	const { isAdmin, user } = useAuth();
	const { data: myPosts = [] } = useAdminPosts();
	const stats = (0, import_react.useMemo)(() => {
		if (isAdmin) return allStats;
		const own = new Set(myPosts.filter((p) => p.author_id === user?.id).map((p) => p.id));
		return allStats.filter((r) => own.has(r.post_id));
	}, [
		allStats,
		isAdmin,
		myPosts,
		user?.id
	]);
	const totals = (0, import_react.useMemo)(() => {
		const readers = stats.reduce((s, r) => s + r.readers, 0);
		const seconds = stats.reduce((s, r) => s + r.total_seconds, 0);
		const finished = stats.reduce((s, r) => s + r.depth_100, 0);
		const comments = stats.reduce((s, r) => s + r.reached_comments, 0);
		return {
			readers,
			avg: readers ? seconds / readers : 0,
			finishRate: readers ? finished / readers * 100 : 0,
			commentRate: readers ? comments / readers * 100 : 0
		};
	}, [stats]);
	const filterClass = "px-3 py-1.5 text-xs font-bold";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "text-xl font-extrabold text-foreground flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "w-5 h-5 text-accent" }), " Analytics"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "What readers read: trending stories, popular categories and topics, and author output."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col items-end gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap gap-1.5",
						children: [RANGES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: days === r.days ? "default" : "secondary",
							onClick: () => setDays(r.days),
							className: filterClass,
							children: r.label
						}, r.days)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: days === "custom" ? "default" : "secondary",
							onClick: () => setDays("custom"),
							className: `${filterClass} inline-flex items-center gap-1`,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CalendarRange, { className: "w-3.5 h-3.5" }), " Custom Range"]
						})]
					}), days === "custom" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap items-center gap-2 text-xs",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-1 text-muted-foreground",
								children: ["From", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: cFrom,
									max: cTo || today,
									onChange: (e) => setCFrom(e.target.value),
									className: "rounded-md border border-border bg-background px-2 py-1 text-foreground"
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-1 text-muted-foreground",
								children: ["To", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "date",
									value: cTo,
									min: cFrom,
									max: today,
									onChange: (e) => setCTo(e.target.value),
									className: "rounded-md border border-border bg-background px-2 py-1 text-foreground"
								})]
							}),
							!custom && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-destructive",
								children: "Choose a valid date range"
							})
						]
					})]
				})]
			}),
			isError && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "alert",
				className: "flex items-center gap-3 text-sm text-destructive",
				children: ["Reader analytics could not load.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					size: "sm",
					variant: "outline",
					onClick: () => refetch(),
					children: "Retry"
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				"aria-busy": isPending,
				className: "grid gap-4 grid-cols-2 xl:grid-cols-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						icon: Eye,
						label: "Total Readers",
						value: adminNumber(totals.readers),
						hint: "Readers who opened a post"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						icon: Clock,
						label: "Average Time",
						value: durationNp(totals.avg),
						hint: "Per reader"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						icon: ScrollText,
						label: "Completed Reads",
						value: `${adminNumber(totals.finishRate.toFixed(0))}%`,
						hint: "Scrolled to the end"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Kpi, {
						icon: MousePointerClick,
						label: "Reached Comments",
						value: `${adminNumber(totals.commentRate.toFixed(0))}%`,
						hint: "Reached the comments section"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ContentInsights, { range })
		]
	});
};
var SplitComponent = AdminAnalytics;
//#endregion
export { SplitComponent as component };
