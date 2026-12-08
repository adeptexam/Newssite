import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as supabase } from "./client-BqXUOM6H.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient } from "../_libs/tanstack__react-query.mjs";
import { c as useSearchParams, t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { C as Trash2, Cn as ChevronRight, W as Search, an as Eye, at as Pencil, sn as ExternalLink, wn as ChevronLeft, yn as CirclePlus } from "../_libs/lucide-react.mjs";
import { o as useAuth } from "./useAuth-B4q0NYSV.mjs";
import { n as confirmDialog } from "./ConfirmDialog-D3bylMCP.mjs";
import { d as useAllCategories, l as totalViews, u as useAdminPosts } from "./useNews-PwtVzm2N.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { r as adminTimeAgo, t as POST_STATUS_LABEL } from "./adminLanguage-C41suL37.mjs";
import { i as TableRowsSkeleton } from "./Skeletons-B3gX9oKz.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/posts-Ca8HGOZY.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PAGE = 25;
var fmtDate = (d) => d ? new Date(d).toLocaleDateString("en-GB", {
	day: "2-digit",
	month: "short",
	year: "numeric"
}) : "—";
var AdminPosts = () => {
	const { data: allPosts = [], isLoading } = useAdminPosts();
	const { user, isAdmin, isReporter, isWriter } = useAuth();
	const ownOnly = isReporter || isWriter;
	const posts = (0, import_react.useMemo)(() => isAdmin ? allPosts : allPosts.filter((p) => p.author_id === user?.id), [
		allPosts,
		isAdmin,
		user?.id
	]);
	const qc = useQueryClient();
	const [filter, setFilter] = (0, import_react.useState)("");
	const [status, setStatus] = (0, import_react.useState)("all");
	const [params, setParams] = useSearchParams();
	const author = params.get("author") ?? "all";
	const category = params.get("category") ?? "all";
	const [page, setPage] = (0, import_react.useState)(0);
	const { data: categories = [] } = useAllCategories();
	const authorKey = (p) => p.author_id ?? `name:${p.author_name ?? ""}`;
	/** Who wrote how many posts, split by status, for the author filter. */
	const authors = (0, import_react.useMemo)(() => {
		const m = /* @__PURE__ */ new Map();
		posts.forEach((p) => {
			const k = authorKey(p);
			const a = m.get(k) ?? {
				key: k,
				name: p.author_name || "Unknown",
				total: 0,
				published: 0,
				drafts: 0
			};
			a.total++;
			if (p.status === "published") a.published++;
			else a.drafts++;
			m.set(k, a);
		});
		return [...m.values()].sort((a, b) => b.total - a.total);
	}, [posts]);
	const setParam = (k, v) => {
		const n = new URLSearchParams(params);
		if (v === "all") n.delete(k);
		else n.set(k, v);
		setParams(n, { replace: true });
		setPage(0);
	};
	const setAuthor = (v) => setParam("author", v);
	const visible = posts.filter((p) => (author === "all" || authorKey(p) === author) && (category === "all" || p.category_id === category) && (!ownOnly || p.author_id === user?.id) && (status === "all" || p.status === status) && p.title.toLowerCase().includes(filter.trim().toLowerCase()));
	const remove = async (id, title) => {
		if (!await confirmDialog(`"${title}" will be deleted permanently and can't be restored.`, {
			title: "Delete this post?",
			confirmLabel: "Delete"
		})) return;
		const { error } = await supabase.from("posts").delete().eq("id", id);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Post deleted.");
		qc.invalidateQueries({ queryKey: ["admin", "posts"] });
		qc.invalidateQueries({ queryKey: ["posts"] });
	};
	const togglePublish = async (id, current) => {
		const next = current === "published" ? "draft" : "published";
		const { error } = await supabase.from("posts").update({
			status: next,
			published_at: next === "published" ? (/* @__PURE__ */ new Date()).toISOString() : null
		}).eq("id", id);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success(next === "published" ? "Post published." : "Post moved to draft.");
		qc.invalidateQueries({ queryKey: ["admin", "posts"] });
		qc.invalidateQueries({ queryKey: ["posts"] });
	};
	const canBulk = !isReporter;
	const [selected, setSelected] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [busy, setBusy] = (0, import_react.useState)(false);
	const pageRows = visible.slice(page * PAGE, page * PAGE + PAGE);
	const allVisibleSelected = visible.length > 0 && visible.every((p) => selected.has(p.id));
	const toggleOne = (id) => setSelected((s) => {
		const n = new Set(s);
		if (n.has(id)) n.delete(id);
		else n.add(id);
		return n;
	});
	const toggleAll = () => setSelected(allVisibleSelected ? /* @__PURE__ */ new Set() : new Set(visible.map((p) => p.id)));
	const chosen = visible.filter((p) => selected.has(p.id));
	const bulk = async (action) => {
		const ids = chosen.map((p) => p.id);
		if (!ids.length) return;
		const n = ids.length;
		if (action === "delete" && !await confirmDialog(`${n} post${n > 1 ? "s" : ""} will be deleted permanently and can't be restored.`, {
			title: `Delete ${n} post${n > 1 ? "s" : ""}?`,
			confirmLabel: "Delete"
		})) return;
		if (action === "publish" && !await confirmDialog(`${n} post${n > 1 ? "s" : ""} will go live on the website now.`, {
			title: `Publish ${n} post${n > 1 ? "s" : ""}?`,
			confirmLabel: "Publish"
		})) return;
		setBusy(true);
		let error = null;
		let changed = n;
		if (action === "delete") {
			const r = await supabase.from("posts").delete().in("id", ids).select("id");
			error = r.error;
			changed = r.data?.length ?? 0;
		} else if (action === "draft") {
			const r = await supabase.from("posts").update({
				status: "draft",
				published_at: null
			}).in("id", ids).select("id");
			error = r.error;
			changed = r.data?.length ?? 0;
		} else {
			const now = (/* @__PURE__ */ new Date()).toISOString();
			const fresh = chosen.filter((p) => p.status !== "published").map((p) => p.id);
			if (fresh.length) ({error} = await supabase.from("posts").update({
				status: "published",
				published_at: now,
				scheduled_at: null
			}).in("id", fresh));
		}
		setBusy(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		if (changed < n) {
			qc.invalidateQueries({ queryKey: ["admin", "posts"] });
			toast.error(`Only ${changed} of ${n} posts could be changed. You may not have permission for the rest.`);
			return;
		}
		toast.success(action === "delete" ? `${n} post${n > 1 ? "s" : ""} deleted.` : action === "draft" ? `${n} post${n > 1 ? "s" : ""} moved to draft.` : `${n} post${n > 1 ? "s" : ""} published.`);
		setSelected(/* @__PURE__ */ new Set());
		const idSet = new Set(ids), stamp = (/* @__PURE__ */ new Date()).toISOString();
		qc.setQueryData(["admin", "posts"], (old) => old && (action === "delete" ? old.filter((p) => !idSet.has(p.id)) : old.map((p) => !idSet.has(p.id) ? p : action === "draft" ? {
			...p,
			status: "draft",
			published_at: null
		} : p.status === "published" ? p : {
			...p,
			status: "published",
			published_at: stamp,
			scheduled_at: null
		})));
		qc.invalidateQueries({ queryKey: ["admin", "posts"] });
		qc.invalidateQueries({ queryKey: ["posts"] });
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-4",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-extrabold text-foreground",
					children: ownOnly ? "My Posts" : "All Posts"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
					to: "/admin/posts/new",
					className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-accent-foreground font-semibold hover:bg-accent/90 transition-colors",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CirclePlus, { className: "w-4 h-4" }), " Add New Post"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative flex-1 min-w-[200px]",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: filter,
							onChange: (e) => {
								setFilter(e.target.value);
								setPage(0);
							},
							placeholder: "Search posts…",
							"aria-label": "Search posts",
							className: "w-full rounded-lg border border-border bg-card pl-9 pr-3 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40"
						})]
					}),
					!ownOnly && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: author,
						onChange: (e) => setAuthor(e.target.value),
						"aria-label": "Filter by author",
						className: "rounded-lg border border-border bg-card px-3 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "all",
							children: "All authors"
						}), authors.map((a) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
							value: a.key,
							children: [
								a.name,
								" (",
								a.total,
								")"
							]
						}, a.key))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: category,
						onChange: (e) => setParam("category", e.target.value),
						"aria-label": "Filter by category",
						className: "rounded-lg border border-border bg-card px-3 py-2.5 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "all",
							children: "All categories"
						}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: c.id,
							children: c.name_np
						}, c.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex rounded-lg border border-border overflow-hidden bg-card",
						children: [
							"all",
							"review",
							"published",
							"scheduled",
							"draft"
						].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => {
								setStatus(s);
								setPage(0);
							},
							className: `px-4 py-2.5 text-sm font-medium transition-colors ${status === s ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`,
							children: s === "all" ? "All" : POST_STATUS_LABEL[s]
						}, s))
					})
				]
			}),
			canBulk && chosen.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				role: "toolbar",
				"aria-label": "Bulk actions",
				className: "sticky top-2 z-20 flex flex-wrap items-center gap-2 rounded-lg border border-accent/30 bg-accent-soft px-4 py-2.5 shadow-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
						className: "mr-auto text-sm font-semibold text-foreground",
						children: [
							chosen.length,
							" selected",
							!allVisibleSelected && visible.length > chosen.length && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: toggleAll,
								className: "ml-3 text-accent underline-offset-2 hover:underline",
								children: ["Select all ", visible.length]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						disabled: busy,
						onClick: () => bulk("publish"),
						className: "rounded-md bg-accent px-3 py-1.5 text-sm font-semibold text-accent-foreground hover:bg-accent/90 disabled:opacity-50",
						children: "Publish"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						disabled: busy,
						onClick: () => bulk("draft"),
						className: "rounded-md border border-border bg-card px-3 py-1.5 text-sm font-semibold text-foreground hover:bg-secondary disabled:opacity-50",
						children: "Move to Draft"
					}),
					isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						disabled: busy,
						onClick: () => bulk("delete"),
						className: "inline-flex items-center gap-1 rounded-md border border-destructive/40 bg-card px-3 py-1.5 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-50",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" }), "Delete"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
						disabled: busy,
						onClick: () => setSelected(/* @__PURE__ */ new Set()),
						className: "rounded-md px-2 py-1.5 text-sm text-muted-foreground hover:text-foreground",
						children: "Clear"
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ok-surface overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[900px] text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "whitespace-nowrap bg-secondary text-left text-[11px] uppercase tracking-wider text-muted-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								canBulk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "w-10 pl-4 py-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: allVisibleSelected,
										onChange: toggleAll,
										"aria-label": "Select all posts",
										className: "h-4 w-4 accent-accent"
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "w-14 px-4 py-3",
									children: "SN"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Post Title"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Category"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Publish Date"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Author"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3 text-right",
									children: "Total Views"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Status"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 text-right",
									children: "Actions"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
							className: "divide-y divide-border",
							children: [
								isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRowsSkeleton, { cols: canBulk ? 9 : 8 }),
								!isLoading && !visible.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: canBulk ? 9 : 8,
									className: "p-10 text-center text-muted-foreground",
									children: "No posts found."
								}) }),
								pageRows.map((post, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: `group transition-colors hover:bg-secondary/50 ${selected.has(post.id) ? "bg-accent-soft/60" : ""}`,
									children: [
										canBulk && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "pl-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: selected.has(post.id),
												onChange: () => toggleOne(post.id),
												"aria-label": `Select ${post.title}`,
												className: "h-4 w-4 accent-accent"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 tabular-nums text-muted-foreground",
											children: page * PAGE + i + 1
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "max-w-[420px] px-3 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center gap-3",
												children: [post.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
													src: post.image_url,
													alt: "",
													loading: "lazy",
													className: "h-10 w-14 shrink-0 rounded-sm object-cover"
												}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-10 w-14 shrink-0 rounded-sm bg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "min-w-0",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
														to: `/admin/posts/${post.id}`,
														className: "line-clamp-2 font-semibold leading-snug text-foreground hover:text-accent",
														children: post.title
													})
												})]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent",
												children: post.categories?.name_np ?? "Uncategorized"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "whitespace-nowrap px-3 py-3 text-muted-foreground",
											children: post.status === "scheduled" && post.scheduled_at ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
												"Scheduled",
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("br", {}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "text-xs",
													children: fmtDate(post.scheduled_at)
												})
											] }) : post.published_at ? fmtDate(post.published_at) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												title: `Updated ${adminTimeAgo(post.updated_at)}`,
												children: "Not published"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3 text-foreground",
											children: post.author_name || "Unknown"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3 text-right tabular-nums font-semibold text-foreground",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "inline-flex items-center gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-3.5 w-3.5 text-muted-foreground" }), totalViews(post).toLocaleString("en-US")]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex flex-wrap items-center gap-1.5",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
													disabled: isReporter || !isAdmin && post.author_id !== user?.id,
													onClick: () => togglePublish(post.id, post.status),
													title: "Change status",
													className: `rounded-sm px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${post.status === "published" ? "bg-accent text-accent-foreground" : post.status === "scheduled" ? "bg-primary/10 text-primary" : "bg-secondary text-muted-foreground"}`,
													children: POST_STATUS_LABEL[post.status] ?? post.status
												})
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex items-center justify-end gap-1",
												children: [
													post.status === "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
														to: `/post/${post.slug}`,
														target: "_blank",
														className: "rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-accent",
														title: "View",
														"aria-label": "View",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" })
													}),
													(isAdmin || post.author_id === user?.id) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
														to: `/admin/posts/${post.id}`,
														className: "rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-accent",
														title: "Edit",
														"aria-label": "Edit",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
													}),
													isAdmin && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														onClick: () => remove(post.id, post.title),
														className: "rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive",
														title: "Delete",
														"aria-label": "Delete",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
													})
												]
											})
										})
									]
								}, post.id))
							]
						})]
					})
				}), visible.length > PAGE && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-t border-border px-4 py-3 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						page * PAGE + 1,
						"–",
						Math.min(visible.length, page * PAGE + PAGE),
						" of ",
						visible.length
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							disabled: page === 0,
							onClick: () => setPage(page - 1),
							className: "rounded-md border border-border p-1.5 disabled:opacity-40 hover:bg-secondary",
							"aria-label": "Previous page",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							disabled: (page + 1) * PAGE >= visible.length,
							onClick: () => setPage(page + 1),
							className: "rounded-md border border-border p-1.5 disabled:opacity-40 hover:bg-secondary",
							"aria-label": "Next page",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })
						})]
					})]
				})]
			})
		]
	});
};
var SplitComponent = AdminPosts;
//#endregion
export { SplitComponent as component };
