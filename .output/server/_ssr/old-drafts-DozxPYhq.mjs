import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { C as Trash2, Cn as ChevronRight, Dt as LoaderCircle, W as Search, at as Pencil, sn as ExternalLink, wn as ChevronLeft } from "../_libs/lucide-react.mjs";
import { d as useAllCategories } from "./useNews-DE_Yl6cp.mjs";
import { o as useAuth } from "./useAuth-aZMc60ul.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as confirmDialog } from "./ConfirmDialog-D3bylMCP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/old-drafts-DozxPYhq.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var PAGE = 50;
/** Old drafts = imported (has source link) or sample drafts. New newsroom drafts are never listed here. */
function base(f, cols) {
	let q = supabase.from("posts").select(cols, { count: "exact" }).eq("status", "draft").or("source_url.not.is.null,is_sample.eq.true");
	if (f.source === "sample") q = q.eq("is_sample", true);
	else if (f.source !== "all") q = q.eq("source_name", f.source);
	if (f.category !== "all") q = q.eq("category_id", f.category);
	if (f.before) q = q.lt("created_at", (/* @__PURE__ */ new Date(f.before + "T23:59:59")).toISOString());
	if (f.q.trim()) q = q.ilike("title", `%${f.q.trim()}%`);
	return q;
}
var AdminOldDrafts = () => {
	const { isAdmin } = useAuth();
	const qc = useQueryClient();
	const { data: categories = [] } = useAllCategories();
	const [f, setF] = (0, import_react.useState)({
		q: "",
		source: "all",
		category: "all",
		before: ""
	});
	const [page, setPage] = (0, import_react.useState)(0);
	const [sel, setSel] = (0, import_react.useState)(/* @__PURE__ */ new Set());
	const [busy, setBusy] = (0, import_react.useState)(null);
	const set = (k, v) => {
		setF((o) => ({
			...o,
			[k]: v
		}));
		setPage(0);
		setSel(/* @__PURE__ */ new Set());
	};
	const { data, isLoading } = useQuery({
		queryKey: [
			"admin",
			"old-drafts",
			f,
			page
		],
		enabled: isAdmin,
		queryFn: async () => {
			const r = await base(f, "id,title,source_name,source_url,created_at,is_sample,categories(name_np)").order("created_at", { ascending: true }).range(page * PAGE, page * PAGE + PAGE - 1);
			if (r.error) throw r.error;
			return {
				rows: r.data ?? [],
				total: r.count ?? 0
			};
		}
	});
	const rows = data?.rows ?? [], total = data?.total ?? 0;
	const del = async (ids) => {
		let done = 0;
		for (let i = 0; i < ids.length; i += 100) {
			const r = await supabase.from("posts").delete().in("id", ids.slice(i, i + 100)).select("id");
			if (r.error) {
				toast.error(r.error.message);
				break;
			}
			done += r.data?.length ?? 0;
			setBusy(`Deleting… ${done} of ${ids.length}`);
		}
		return done;
	};
	const finish = (n) => {
		setBusy(null);
		setSel(/* @__PURE__ */ new Set());
		toast.success(`${n} draft${n === 1 ? "" : "s"} deleted.`);
		qc.invalidateQueries({ queryKey: ["admin"] });
	};
	const deleteSelected = async () => {
		const ids = [...sel];
		if (!ids.length || !await confirmDialog(`${ids.length} draft${ids.length > 1 ? "s" : ""} will be deleted permanently and can't be restored.`, {
			title: "Delete selected drafts?",
			confirmLabel: "Delete"
		})) return;
		setBusy("Deleting…");
		finish(await del(ids));
	};
	const deleteAllMatching = async () => {
		if (!total || !await confirmDialog(`All ${total} drafts matching these filters will be deleted permanently and can't be restored. Published stories are never affected.`, {
			title: `Delete ${total} drafts?`,
			confirmLabel: `Delete ${total}`
		})) return;
		setBusy("Collecting drafts…");
		const ids = [];
		for (let o = 0;; o += 1e3) {
			const r = await base(f, "id").order("id").range(o, o + 999);
			if (r.error) {
				toast.error(r.error.message);
				setBusy(null);
				return;
			}
			ids.push(...(r.data ?? []).map((x) => x.id));
			if ((r.data?.length ?? 0) < 1e3) break;
		}
		finish(await del(ids));
	};
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "ok-surface p-10 text-center text-muted-foreground",
		children: "Only administrators can review old drafts."
	});
	const allOnPage = rows.length > 0 && rows.every((r) => sel.has(r.id));
	const field = "rounded-lg border border-border bg-card px-3 py-2.5 text-sm";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-extrabold text-foreground",
				children: "Old Drafts"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "mt-1 text-sm text-muted-foreground",
				children: "Imported and sample drafts that were never published. Review them, then delete the outdated ones. Your own newsroom drafts are not listed here."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "relative min-w-[220px] flex-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: f.q,
							onChange: (e) => set("q", e.target.value),
							placeholder: "Search titles…",
							"aria-label": "Search titles",
							className: `${field} w-full pl-9`
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: f.source,
						onChange: (e) => set("source", e.target.value),
						"aria-label": "Source",
						className: field,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All sources"
							}),
							[
								"रातोपाटी",
								"अनलाइनखबर",
								"सेतोपाटी",
								"RONB Updates"
							].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: s,
								children: s
							}, s)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "sample",
								children: "Sample (demo) drafts"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: f.category,
						onChange: (e) => set("category", e.target.value),
						"aria-label": "Category",
						className: field,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "all",
							children: "All categories"
						}), categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: c.id,
							children: c.name_np
						}, c.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm text-muted-foreground",
						children: ["Imported on or before", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							type: "date",
							value: f.before,
							onChange: (e) => set("before", e.target.value),
							className: field
						})]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "sticky top-2 z-20 flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 shadow-card",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "mr-auto text-sm font-semibold text-foreground",
						children: busy ?? `${total.toLocaleString("en-US")} drafts match${sel.size ? ` · ${sel.size} selected` : ""}`
					}),
					busy && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin text-accent" }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						disabled: !!busy || !sel.size,
						onClick: deleteSelected,
						className: "inline-flex items-center gap-1 rounded-md border border-destructive/40 px-3 py-1.5 text-sm font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-40",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" }), "Delete selected"]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						disabled: !!busy || !total,
						onClick: deleteAllMatching,
						className: "rounded-md bg-destructive px-3 py-1.5 text-sm font-semibold text-destructive-foreground hover:bg-destructive/90 disabled:opacity-40",
						children: [
							"Delete all ",
							total.toLocaleString("en-US"),
							" matching"
						]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "ok-surface overflow-hidden",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[760px] text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "bg-secondary text-left text-[11px] uppercase tracking-wider text-muted-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "w-10 pl-4 py-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: allOnPage,
										"aria-label": "Select page",
										className: "h-4 w-4 accent-accent",
										onChange: () => setSel((s) => {
											const n = new Set(s);
											rows.forEach((r) => allOnPage ? n.delete(r.id) : n.add(r.id));
											return n;
										})
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Title"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Source"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Category"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-3 py-3",
									children: "Imported"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 text-right",
									children: "Open"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
							className: "divide-y divide-border",
							children: [
								isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 6,
									className: "p-10 text-center",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "mx-auto h-5 w-5 animate-spin text-accent" })
								}) }),
								!isLoading && !rows.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 6,
									className: "p-10 text-center text-muted-foreground",
									children: "No old drafts match."
								}) }),
								rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: sel.has(r.id) ? "bg-accent-soft/60" : "hover:bg-secondary/50",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "pl-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												checked: sel.has(r.id),
												"aria-label": `Select ${r.title}`,
												className: "h-4 w-4 accent-accent",
												onChange: () => setSel((s) => {
													const n = new Set(s);
													if (n.has(r.id)) n.delete(r.id);
													else n.add(r.id);
													return n;
												})
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "max-w-[420px] px-3 py-3 font-semibold text-foreground",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "line-clamp-2",
												children: r.title
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3 text-muted-foreground",
											children: r.is_sample ? "Sample" : r.source_name ?? "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-3 py-3 text-muted-foreground",
											children: r.categories?.name_np ?? "—"
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "whitespace-nowrap px-3 py-3 text-muted-foreground",
											children: new Date(r.created_at).toLocaleDateString("en-GB", {
												day: "2-digit",
												month: "short",
												year: "numeric"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
												className: "flex justify-end gap-1",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
													to: `/admin/posts/${r.id}`,
													className: "rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-accent",
													title: "Open in editor",
													"aria-label": "Open in editor",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
												}), r.source_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
													href: r.source_url,
													target: "_blank",
													rel: "noopener noreferrer",
													className: "rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-accent",
													title: "Original article",
													"aria-label": "Original article",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" })
												})]
											})
										})
									]
								}, r.id))
							]
						})]
					})
				}), total > PAGE && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center justify-between border-t border-border px-4 py-3 text-sm text-muted-foreground",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [
						page * PAGE + 1,
						"–",
						Math.min(total, page * PAGE + PAGE),
						" of ",
						total.toLocaleString("en-US")
					] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-1",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							disabled: page === 0,
							onClick: () => setPage(page - 1),
							className: "rounded-md border border-border p-1.5 disabled:opacity-40",
							"aria-label": "Previous page",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronLeft, { className: "h-4 w-4" })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							disabled: (page + 1) * PAGE >= total,
							onClick: () => setPage(page + 1),
							className: "rounded-md border border-border p-1.5 disabled:opacity-40",
							"aria-label": "Next page",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronRight, { className: "h-4 w-4" })
						})]
					})]
				})]
			})
		]
	});
};
var SplitComponent = AdminOldDrafts;
//#endregion
export { SplitComponent as component };
