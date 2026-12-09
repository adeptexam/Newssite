import { r as __toESM } from "../_runtime.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { c as useSearchParams, t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { C as Trash2, Fn as Bell, Ln as BellOff, Nn as Bookmark, St as MapPin, W as Search, gn as Clock, r as X, t as Zap, z as SlidersHorizontal } from "../_libs/lucide-react.mjs";
import { _ as usePublishedPosts, c as toNepaliDigits, m as useCategoryTree, s as timeAgoNp, t as FALLBACK_IMAGE } from "./useNews-DE_Yl6cp.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { a as matchPost, i as describeParams, o as provinceOf, r as SiteLayout, s as useSavedSearches, t as PROVINCES } from "./SiteLayout-BcYVXOrM.mjs";
import { r as promptDialog } from "./ConfirmDialog-D3bylMCP.mjs";
import { t as Sidebar } from "./Sidebar-BJc-5V92.mjs";
import { t as EmptyNewsroom } from "./EmptyNewsroom-jyY8DzID.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/search-ChGGZwPY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var field = "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40 focus:border-accent";
var label = "block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5";
var strip = (h) => (h ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
var esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
var Highlight = ({ text, q }) => {
	if (!q) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: text });
	const parts = text.split(new RegExp(`(${esc(q)})`, "gi"));
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_jsx_runtime.Fragment, { children: parts.map((part, i) => part.toLowerCase() === q.toLowerCase() ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("mark", {
		className: "bg-accent/20 text-foreground rounded-sm px-0.5",
		children: part
	}, i) : part) });
};
var snippet = (p, q) => {
	const text = strip(p.excerpt) || strip(p.content);
	if (!q) return text.slice(0, 180);
	const i = text.toLowerCase().indexOf(q.toLowerCase());
	if (i < 0) return text.slice(0, 180);
	const start = Math.max(0, i - 60);
	return (start ? "…" : "") + text.slice(start, start + 200) + "…";
};
var ResultCard = ({ post, q }) => {
	const prov = provinceOf(post);
	const href = `/post/${post.slug}`;
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
		className: `group mb-3 grid grid-cols-[112px_minmax(0,1fr)] gap-3 rounded-lg border bg-card p-3 transition-shadow hover:shadow-card sm:grid-cols-[200px_1fr] sm:gap-4 sm:p-4 ${post.is_breaking ? "border-destructive/50 border-l-4 border-l-destructive" : "border-border"}`,
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
			to: href,
			className: "relative block overflow-hidden rounded-lg aspect-[4/3] sm:aspect-[16/10]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
				src: post.image_url || FALLBACK_IMAGE,
				alt: post.title,
				loading: "lazy",
				className: "w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
			}), post.is_breaking && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-sm bg-destructive px-1.5 py-0.5 text-[10px] font-bold text-destructive-foreground animate-pulse",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Zap, { className: "w-3 h-3" }), " ब्रेकिङ"]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "min-w-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-1.5",
					children: [post.categories?.name_np && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "px-2 py-0.5 text-xs font-bold rounded-sm bg-nav-brand text-primary-foreground",
						children: post.categories.name_np
					}), prov && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "inline-flex items-center gap-0.5 px-2 py-0.5 text-xs font-semibold rounded-sm bg-secondary text-secondary-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MapPin, { className: "w-3 h-3" }),
							" ",
							prov.name,
							" प्रदेश"
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
					className: `ok-card-title mt-1.5 text-base sm:text-lg line-clamp-2 group-hover:text-nav-brand transition-colors ${post.is_breaking ? "text-destructive" : "text-foreground"}`,
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
						to: href,
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlight, {
							text: post.title,
							q
						})
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "hidden sm:block mt-1.5 text-sm text-muted-foreground line-clamp-2",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Highlight, {
						text: snippet(post, q),
						q
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Clock, { className: "w-3 h-3" }),
						" ",
						timeAgoNp(post.published_at ?? post.created_at)
					]
				})
			]
		})]
	});
};
var SavedPanel = ({ current }) => {
	const { user, searches, save, update, remove, markSeen } = useSavedSearches();
	if (!user) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id: "saved",
		className: "ok-surface p-4 mb-6 text-sm text-muted-foreground",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "inline w-4 h-4 mr-1 text-nav-brand" }),
			"खोज सेभ गरी नयाँ समाचारको सूचना पाउन ",
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
				to: "/auth",
				className: "font-semibold text-nav-brand",
				children: "लगइन गर्नुहोस्"
			}),
			"।"
		]
	});
	const onSave = async () => {
		const name = await promptDialog("नयाँ समाचार आउँदा सूचना पाउन यो खोजलाई नाम दिनुहोस्।", describeParams(current), {
			title: "खोज सेभ गर्नुहोस्",
			label: "खोजको नाम",
			confirmLabel: "सेभ गर्नुहोस्"
		});
		if (!name) return;
		save.mutate({
			name,
			params: current.toString()
		}, {
			onSuccess: () => toast.success("खोज सेभ भयो — नयाँ मिल्दो समाचार आउँदा सूचना पाउनुहुनेछ"),
			onError: () => toast.error("सेभ गर्न सकिएन")
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		id: "saved",
		className: "ok-surface p-4 sm:p-5 mb-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex items-center justify-between gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "inline-flex items-center gap-2 text-sm font-bold text-foreground",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "w-4 h-4 text-nav-brand" }), " सेभ गरिएका खोज"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				type: "button",
				onClick: onSave,
				className: "inline-flex items-center gap-1.5 rounded-lg bg-nav-brand px-3 py-1.5 text-xs font-bold text-nav-paper hover:opacity-90",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bookmark, { className: "w-3.5 h-3.5" }), " यो खोज सेभ गर्नुहोस्"]
			})]
		}), searches.length === 0 ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-3 text-xs text-muted-foreground",
			children: "अहिलेसम्म कुनै खोज सेभ गरिएको छैन।"
		}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
			className: "mt-3 divide-y divide-border",
			children: searches.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
				className: "py-2.5 flex items-center gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
						to: `/search?${s.params}`,
						onClick: () => markSeen(s.id),
						className: "flex-1 min-w-0",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-sm font-semibold text-foreground truncate",
							children: s.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "block text-xs text-muted-foreground truncate",
							children: describeParams(new URLSearchParams(s.params))
						})]
					}),
					s.fresh.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "shrink-0 rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-destructive-foreground",
						children: [toNepaliDigits(s.fresh.length), " नयाँ"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						title: s.alerts_enabled ? "सूचना बन्द" : "सूचना खुला",
						onClick: () => update.mutate({
							id: s.id,
							alerts_enabled: !s.alerts_enabled
						}),
						className: "p-1.5 rounded-sm hover:bg-secondary text-muted-foreground",
						children: s.alerts_enabled ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Bell, { className: "w-4 h-4 text-nav-brand" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(BellOff, { className: "w-4 h-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						type: "button",
						title: "हटाउनुहोस्",
						onClick: () => remove.mutate(s.id),
						className: "p-1.5 rounded-sm hover:bg-secondary text-muted-foreground hover:text-destructive",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
					})
				]
			}, s.id))
		})]
	});
};
var SearchPage = () => {
	const [params, setParams] = useSearchParams();
	const { data: posts = [], isLoading } = usePublishedPosts(300, true);
	const { data: tree = [] } = useCategoryTree();
	const q = (params.get("q") ?? "").trim();
	const cat = params.get("cat") ?? "";
	const prov = params.get("prov") ?? "";
	const from = params.get("from") ?? "";
	const to = params.get("to") ?? "";
	const src = params.get("src") ?? "";
	const breaking = params.get("breaking") === "1";
	const set = (key, value) => {
		const next = new URLSearchParams(params);
		if (value) next.set(key, value);
		else next.delete(key);
		setParams(next, { replace: true });
	};
	const sources = (0, import_react.useMemo)(() => Array.from(new Set(posts.map((p) => p.source_name).filter(Boolean))).sort(), [posts]);
	const results = (0, import_react.useMemo)(() => posts.filter((p) => matchPost(p, params)), [posts, params]);
	const hasFilters = !!(cat || prov || from || to || src || breaking);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SiteLayout, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "cmd-head",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "container mx-auto px-4 py-7 md:py-9",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-3xl font-extrabold text-foreground md:text-4xl",
					children: "समाचार खोज"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1.5 text-sm text-muted-foreground",
					children: q ? `“${q}”` : "शब्द वा फिल्टर प्रयोग गरेर समाचार खोज्नुहोस्"
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mt-5 max-w-xl relative",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						value: q,
						onChange: (e) => set("q", e.target.value),
						placeholder: "शीर्षक, सामग्री वा स्रोत खोज्नुहोस्…",
						className: "w-full rounded-lg border border-border bg-card py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-ring/30"
					})]
				})
			]
		})
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("main", {
		className: "container mx-auto grid grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-12",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("aside", {
				className: "lg:col-span-3 min-w-0 lg:sticky lg:top-20 lg:self-start",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ok-surface p-4 sm:p-5",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between gap-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
							className: "inline-flex items-center gap-2 text-sm font-bold text-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SlidersHorizontal, { className: "w-4 h-4 text-nav-brand" }), " फिल्टर"]
						}), hasFilters && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setParams(q ? new URLSearchParams({ q }) : new URLSearchParams(), { replace: true }),
							className: "inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-nav-brand",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-3.5 h-3.5" }), " हटाउनुहोस्"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: label,
								children: "श्रेणी"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: field,
								value: cat,
								onChange: (e) => set("cat", e.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "सबै श्रेणी"
								}), tree.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("optgroup", {
									label: c.name_np,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: c.slug,
										children: c.name_np
									}), c.children.map((sub) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
										value: sub.slug,
										children: ["\xA0\xA0", sub.name_np]
									}, sub.id))]
								}, c.id))]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: label,
								children: "प्रदेश"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: field,
								value: prov,
								onChange: (e) => set("prov", e.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "सबै प्रदेश"
								}), PROVINCES.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: p.id,
									children: p.name
								}, p.id))]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: label,
								children: "स्रोत"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								className: field,
								value: src,
								onChange: (e) => set("src", e.target.value),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "सबै स्रोत"
								}), sources.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: s,
									children: s
								}, s))]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: label,
								children: "मिति (देखि)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								className: field,
								value: from,
								onChange: (e) => set("from", e.target.value)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: label,
								children: "मिति (सम्म)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "date",
								className: field,
								value: to,
								onChange: (e) => set("to", e.target.value)
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex items-end lg:items-center",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "inline-flex items-center gap-2 text-sm font-semibold text-foreground",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: breaking,
										className: "accent-[hsl(var(--accent))] w-4 h-4",
										onChange: (e) => set("breaking", e.target.checked ? "1" : "")
									}), "ब्रेकिङ न्युज मात्र"]
								})
							})
						]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "lg:col-span-6 min-w-0",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SavedPanel, { current: params }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "mt-5 mb-1 text-sm text-muted-foreground",
						children: [toNepaliDigits(results.length), " समाचार भेटियो"]
					}),
					isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 rounded-xl bg-muted animate-pulse" }),
					!isLoading && !results.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EmptyNewsroom, {
						title: "कुनै नतिजा भेटिएन",
						description: "खोज शब्द वा फिल्टर परिवर्तन गरेर फेरि प्रयास गर्नुहोस्।",
						actionHref: "/search",
						actionLabel: "फिल्टर हटाउनुहोस्"
					}),
					results.map((post) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ResultCard, {
						post,
						q
					}, post.id))
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "lg:col-span-3 min-w-0",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sidebar, { trending: posts })
			})
		]
	})] });
};
var SplitComponent = SearchPage;
//#endregion
export { SplitComponent as component };
