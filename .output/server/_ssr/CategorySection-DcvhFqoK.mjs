import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { Cn as ChevronRight, nt as Play } from "../_libs/lucide-react.mjs";
import { c as toNepaliDigits, l as totalViews, s as timeAgoNp, t as FALLBACK_IMAGE } from "./useNews-DE_Yl6cp.mjs";
import { t as NewsCard } from "./NewsCard-jJ76qvPz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/CategorySection-DcvhFqoK.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function useHomepageSections() {
	return useQuery({
		queryKey: ["homepage-sections"],
		staleTime: 3e5,
		queryFn: async () => {
			const { data, error } = await supabase.from("homepage_sections").select("*").order("sort_order");
			if (error) throw error;
			return data ?? [];
		}
	});
}
/** Applies the newsroom's section choices; with none configured, keeps the default order. */
function orderGroups(groups, sections) {
	if (!sections.length) return groups.map((g, i) => ({
		...g,
		title: void 0,
		layout: i === 1 ? "mixed" : "grid",
		limit: 8
	}));
	return sections.filter((s) => s.is_active).map((s) => {
		const g = groups.find((x) => x.cat.id === s.category_id);
		return g ? {
			...g,
			title: s.title ?? void 0,
			layout: s.layout_type,
			limit: s.post_limit
		} : null;
	}).filter(Boolean);
}
/** Single catalogue of homepage section styles, shared by the homepage and the Homepage Sections admin. */
var SECTION_LAYOUT_META = [
	{
		id: "grid",
		label: "Grid",
		desc: "Equal photo cards in rows of four.",
		group: "Grid"
	},
	{
		id: "overlay",
		label: "Photo Mosaic",
		desc: "Big photo tile with four smaller tiles, headlines on photos.",
		group: "Grid"
	},
	{
		id: "bento",
		label: "Bento Editorial Grid",
		desc: "One large, two medium and three small cards in an asymmetric grid.",
		group: "Grid"
	},
	{
		id: "mixed",
		label: "Featured + List",
		desc: "One large story beside a compact list.",
		group: "Featured"
	},
	{
		id: "magazine",
		label: "Magazine (3 columns)",
		desc: "Lead in the centre, cards left, headlines right.",
		group: "Featured"
	},
	{
		id: "spotlight",
		label: "Spotlight Banner",
		desc: "Wide lead with photo and summary, three cards below.",
		group: "Featured"
	},
	{
		id: "split",
		label: "Split Editorial Feature",
		desc: "Large photo on one side, headline and summary on the other.",
		group: "Featured"
	},
	{
		id: "hero",
		label: "Full-width Hero Feature",
		desc: "Full-width photo with dark fade, big headline and read-more link.",
		group: "Featured"
	},
	{
		id: "numbered",
		label: "Lead + Numbered List",
		desc: "Photo lead with a ranked headline list.",
		group: "List"
	},
	{
		id: "list",
		label: "Two-column List",
		desc: "Thumbnail + headline rows in two columns.",
		group: "List"
	},
	{
		id: "hlist",
		label: "Horizontal News List",
		desc: "Thumbnail left, headline, summary, category and date right.",
		group: "List"
	},
	{
		id: "timeline",
		label: "Timeline",
		desc: "Time-stamped feed, ideal for live or fast-moving news.",
		group: "List"
	},
	{
		id: "carousel",
		label: "Sliding Cards",
		desc: "Swipeable row of cards.",
		group: "Interactive"
	},
	{
		id: "tabbed",
		label: "Tabbed News",
		desc: "Latest, Popular, Trending and Most Read tabs.",
		group: "Interactive"
	},
	{
		id: "video",
		label: "Video & Multimedia Showcase",
		desc: "Large video tile with smaller video cards and play buttons.",
		group: "Multimedia"
	}
];
var LAYOUT_GROUPS = [
	"Grid",
	"Featured",
	"List",
	"Interactive",
	"Multimedia"
];
var SECTION_LAYOUTS = SECTION_LAYOUT_META.map((l) => l.id);
var when = (p) => timeAgoNp(p.published_at ?? p.created_at);
/** Tabs for the Tabbed News style; each tab orders the same real stories differently. */
var TABS = [
	{
		id: "latest",
		label: "ताजा",
		sort: (a, b) => +new Date(b.published_at ?? b.created_at) - +new Date(a.published_at ?? a.created_at)
	},
	{
		id: "popular",
		label: "लोकप्रिय",
		sort: (a, b) => totalViews(b) - totalViews(a)
	},
	{
		id: "trending",
		label: "ट्रेन्डिङ",
		sort: (a, b) => {
			const score = (p) => totalViews(p) / Math.max(1, (Date.now() - +new Date(p.published_at ?? p.created_at)) / 36e5 + 2);
			return score(b) - score(a);
		}
	},
	{
		id: "read",
		label: "धेरै पढिएको",
		sort: (a, b) => totalViews(b) - totalViews(a)
	}
];
var TabbedNews = ({ posts }) => {
	const [tab, setTab] = (0, import_react.useState)(TABS[0].id);
	const list = [...posts].sort(TABS.find((t) => t.id === tab).sort).slice(0, 6);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		role: "tablist",
		className: "mb-4 flex gap-1 overflow-x-auto border-b border-border scrollbar-hide",
		children: TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
			role: "tab",
			"aria-selected": tab === t.id,
			onClick: () => setTab(t.id),
			className: `min-h-[44px] shrink-0 border-b-2 px-4 text-[15px] font-semibold transition-colors ${tab === t.id ? "border-accent text-accent" : "border-transparent text-muted-foreground hover:text-foreground"}`,
			children: t.label
		}, t.id))
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid grid-cols-1 gap-x-6 gap-y-5 animate-fade-in sm:grid-cols-2 lg:grid-cols-3",
		children: list.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
			post: p,
			variant: "horizontal"
		}, p.id))
	}, tab)] });
};
var VideoTile = ({ post, big = false }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
	className: "group",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
			to: `/post/${post.slug}`,
			className: "relative block aspect-video overflow-hidden rounded-md bg-muted shadow-card",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
					src: post.image_url || FALLBACK_IMAGE,
					alt: post.title,
					loading: "lazy",
					className: "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "absolute inset-0",
					style: { background: "var(--gradient-overlay)" }
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: `absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-lg transition-transform group-hover:scale-110 ${big ? "h-16 w-16" : "h-10 w-10"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Play, { className: `${big ? "h-7 w-7" : "h-4 w-4"} translate-x-[1px] fill-current` })
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "absolute bottom-2 right-2 rounded-sm bg-foreground/75 px-1.5 py-0.5 text-[11px] font-semibold text-background",
					children: post.video_url ? "भिडियो" : "फोटो"
				})
			]
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: `ok-card-title mt-2 line-clamp-2 text-nav-ink transition-colors group-hover:text-nav-brand ${big ? "text-lg sm:text-2xl" : "text-[15px]"}`,
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
				to: `/post/${post.slug}`,
				children: post.title
			})
		}),
		/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
			className: "mt-1 text-[13px] text-muted-foreground",
			children: [post.categories?.name_np ? `${post.categories.name_np} · ` : "", when(post)]
		})
	]
});
/** Image-led tile with the headline over a dark fade. */
var OverlayTile = ({ post, big = false }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
	className: `group relative overflow-hidden rounded-md shadow-card ${big ? "min-h-[260px] sm:min-h-[380px] h-full" : "min-h-[180px] h-full"}`,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
		to: `/post/${post.slug}`,
		className: "block h-full",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: post.image_url || FALLBACK_IMAGE,
				alt: post.title,
				loading: "lazy",
				className: "absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "absolute inset-0",
				style: { background: "var(--gradient-overlay)" }
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "absolute inset-x-0 bottom-0 p-4 sm:p-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: `ok-card-title text-primary-foreground line-clamp-3 ${big ? "text-lg sm:text-2xl" : "text-base"}`,
					children: post.title
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1.5 text-[13px] text-primary-foreground/80",
					children: timeAgoNp(post.published_at ?? post.created_at)
				})]
			})
		]
	})
});
/** Text-first headline row with a large rank number. */
var NumberedRow = ({ post, n }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
	className: "group flex gap-4 border-b border-border py-4 last:border-0",
	children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
		className: "shrink-0 text-3xl font-extrabold leading-none text-accent/30 tabular-nums",
		children: toNepaliDigits(String(n).padStart(2, "0"))
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "min-w-0",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
			className: "ok-card-title text-[15px] text-nav-ink line-clamp-2 transition-colors group-hover:text-nav-brand sm:text-base",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
				to: `/post/${post.slug}`,
				children: post.title
			})
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-1 text-[13px] text-muted-foreground",
			children: timeAgoNp(post.published_at ?? post.created_at)
		})]
	})]
});
var CategorySection = ({ title, href, posts, variant = "grid", columns = 3 }) => {
	const lead = posts[0];
	if (!lead) return null;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "mb-10",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ok-section-heading",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", { children: title }), href && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
					to: href,
					className: "group flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-accent transition-colors",
					children: ["सबै हेर्नुहोस्", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" })]
				})]
			}),
			variant === "grid" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: `grid grid-cols-1 gap-x-5 gap-y-6 min-[480px]:grid-cols-2 ${columns === 4 ? "lg:grid-cols-4" : "xl:grid-cols-3"}`,
				children: posts.slice(0, 8).map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
					post,
					variant: "vertical"
				}, post.id))
			}),
			variant === "list" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5",
				children: posts.slice(0, 6).map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
					post,
					variant: "horizontal"
				}, post.id))
			}),
			variant === "mixed" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 lg:grid-cols-12 gap-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-6",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
						post: lead,
						variant: "vertical",
						showExcerpt: true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-6 flex flex-col gap-4",
					children: posts.slice(1, 5).map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
						post,
						variant: "horizontal",
						showCategory: false
					}, post.id))
				})]
			}),
			variant === "overlay" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "md:col-span-2 lg:row-span-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OverlayTile, {
						post: lead,
						big: true
					})
				}), posts.slice(1, 5).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OverlayTile, { post: p }, p.id))]
			}),
			variant === "magazine" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 gap-6 lg:grid-cols-12",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "order-1 lg:order-2 lg:col-span-6",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
							post: lead,
							variant: "vertical",
							showExcerpt: true
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "order-2 grid gap-5 sm:grid-cols-2 lg:order-1 lg:col-span-3 lg:grid-cols-1",
						children: posts.slice(1, 3).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
							post: p,
							variant: "vertical",
							showCategory: false
						}, p.id))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "order-3 flex flex-col gap-4 lg:col-span-3",
						children: posts.slice(3, 8).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
							post: p,
							variant: "small"
						}, p.id))
					})
				]
			}),
			variant === "numbered" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 gap-6 lg:grid-cols-12",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-5",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OverlayTile, {
						post: lead,
						big: true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
					className: "grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:col-span-7",
					children: posts.slice(1, 9).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NumberedRow, {
						post: p,
						n: i + 1
					}, p.id))
				})]
			}),
			variant === "spotlight" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-6",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "group grid overflow-hidden rounded-md border border-border bg-card shadow-card md:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: `/post/${lead.slug}`,
						className: "block aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[300px]",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: lead.image_url || FALLBACK_IMAGE,
							alt: lead.title,
							loading: "lazy",
							className: "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-col justify-center p-5 sm:p-7",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "ok-card-title text-xl text-nav-ink transition-colors group-hover:text-nav-brand sm:text-2xl",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
									to: `/post/${lead.slug}`,
									children: lead.title
								})
							}),
							lead.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground",
								children: lead.excerpt
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 text-[13px] text-muted-foreground",
								children: timeAgoNp(lead.published_at ?? lead.created_at)
							})
						]
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3",
					children: posts.slice(1, 4).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
						post: p,
						variant: "vertical",
						showCategory: false
					}, p.id))
				})]
			}),
			variant === "timeline" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "relative ml-2 border-l-2 border-accent/30 sm:ml-3",
				children: posts.slice(0, 8).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "group relative pb-5 pl-5 last:pb-0 sm:pl-7",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-background bg-accent",
							"aria-hidden": true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "text-[12px] font-semibold text-accent",
							children: timeAgoNp(p.published_at ?? p.created_at)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-1 flex gap-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "ok-card-title min-w-0 flex-1 text-[15px] text-nav-ink line-clamp-2 transition-colors group-hover:text-nav-brand sm:text-base",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
									to: `/post/${p.slug}`,
									children: p.title
								})
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: p.image_url || FALLBACK_IMAGE,
								alt: "",
								loading: "lazy",
								className: "h-14 w-20 shrink-0 rounded-sm object-cover sm:h-16 sm:w-24"
							})]
						})
					]
				}, p.id))
			}),
			variant === "carousel" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 scrollbar-hide",
				children: posts.slice(0, 10).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "w-[78%] shrink-0 snap-start min-[480px]:w-[46%] md:w-[31%] lg:w-[23.5%]",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
						post: p,
						variant: "vertical"
					})
				}, p.id))
			}),
			variant === "bento" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[200px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "sm:col-span-2 lg:row-span-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OverlayTile, {
							post: lead,
							big: true
						})
					}),
					posts.slice(1, 3).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "lg:col-span-2",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(OverlayTile, { post: p })
					}, p.id)),
					posts.length > 3 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-3 lg:col-span-4 lg:row-span-1",
						children: posts.slice(3, 6).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
							post: p,
							variant: "horizontal",
							showCategory: false
						}, p.id))
					})
				]
			}),
			variant === "hlist" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
				className: "divide-y divide-border",
				children: posts.slice(0, 6).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					className: "group flex gap-4 py-4 first:pt-0 last:pb-0",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: `/post/${p.slug}`,
						className: "block aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-md bg-muted sm:w-48",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: p.image_url || FALLBACK_IMAGE,
							alt: p.title,
							loading: "lazy",
							className: "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-w-0 flex-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-[12px] font-semibold text-accent",
								children: [p.categories?.name_np ? `${p.categories.name_np} · ` : "", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-normal text-muted-foreground",
									children: when(p)
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "ok-card-title mt-1 line-clamp-2 text-base text-nav-ink transition-colors group-hover:text-nav-brand sm:text-lg",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
									to: `/post/${p.slug}`,
									children: p.title
								})
							}),
							p.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-1.5 hidden line-clamp-2 text-[14px] leading-relaxed text-muted-foreground sm:block",
								children: p.excerpt
							})
						]
					})]
				}, p.id))
			}),
			variant === "split" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "space-y-5",
				children: posts.slice(0, 2).map((p, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
					className: "group grid items-center gap-5 overflow-hidden rounded-md border border-border bg-card shadow-card md:grid-cols-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: `/post/${p.slug}`,
						className: `block aspect-[16/10] overflow-hidden ${i % 2 ? "md:order-2" : ""}`,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: p.image_url || FALLBACK_IMAGE,
							alt: p.title,
							loading: "lazy",
							className: "h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
						})
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "px-5 pb-6 md:px-7 md:py-6",
						children: [
							p.categories?.name_np && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent",
								children: p.categories.name_np
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "ok-card-title mt-3 text-xl text-nav-ink transition-colors group-hover:text-nav-brand sm:text-2xl",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
									to: `/post/${p.slug}`,
									children: p.title
								})
							}),
							p.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-3 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground",
								children: p.excerpt
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "mt-3 text-[13px] text-muted-foreground",
								children: [p.author_name ? `${p.author_name} · ` : "", when(p)]
							})
						]
					})]
				}, p.id))
			}),
			variant === "hero" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-5",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("article", {
					className: "group relative overflow-hidden rounded-md shadow-card",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
						to: `/post/${lead.slug}`,
						className: "block min-h-[320px] sm:min-h-[440px]",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: lead.image_url || FALLBACK_IMAGE,
								alt: lead.title,
								loading: "lazy",
								className: "absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "absolute inset-0",
								style: { background: "var(--gradient-overlay)" }
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "absolute inset-x-0 bottom-0 max-w-3xl p-5 sm:p-8",
								children: [
									lead.categories?.name_np && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "rounded-sm bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground",
										children: lead.categories.name_np
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
										className: "ok-card-title mt-3 line-clamp-3 text-2xl text-primary-foreground sm:text-4xl",
										children: lead.title
									}),
									lead.excerpt && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "mt-2 hidden line-clamp-2 text-[15px] text-primary-foreground/85 sm:block",
										children: lead.excerpt
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-foreground",
										children: ["थप पढ्नुहोस् ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4 transition-transform group-hover:translate-x-1" })]
									})
								]
							})
						]
					})
				}), posts.length > 1 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4",
					children: posts.slice(1, 5).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(NewsCard, {
						post: p,
						variant: "small"
					}, p.id))
				})]
			}),
			variant === "tabbed" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TabbedNews, { posts }),
			variant === "video" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-1 gap-5 lg:grid-cols-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "lg:col-span-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoTile, {
						post: [...posts].sort((a, b) => Number(!!b.video_url) - Number(!!a.video_url))[0] ?? lead,
						big: true
					})
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-1",
					children: [...posts].sort((a, b) => Number(!!b.video_url) - Number(!!a.video_url)).slice(1, 4).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(VideoTile, { post: p }, p.id))
				})]
			})
		]
	});
};
//#endregion
export { orderGroups as a, SECTION_LAYOUT_META as i, LAYOUT_GROUPS as n, useHomepageSections as o, SECTION_LAYOUTS as r, CategorySection as t };
