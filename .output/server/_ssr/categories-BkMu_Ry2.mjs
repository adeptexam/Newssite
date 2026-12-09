import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { C as Trash2, Dt as LoaderCircle, Jt as GripVertical, Qt as FolderPlus, Sn as ChevronUp, Tn as ChevronDown, at as Pencil, et as Plus, r as X, sn as ExternalLink } from "../_libs/lucide-react.mjs";
import { d as useAllCategories, m as useCategoryTree } from "./useNews-DE_Yl6cp.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { n as confirmDialog } from "./ConfirmDialog-D3bylMCP.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/categories-BkMu_Ry2.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var emptyDraft = (parent_id = null) => ({
	name: "",
	name_np: "",
	slug: "",
	color: "#2260bf",
	parent_id,
	sort_order: 0
});
var slugify = (s) => s.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
var AdminCategories = () => {
	const { data: tree = [], isLoading } = useCategoryTree();
	const { data: all = [] } = useAllCategories();
	const { data: counts = {} } = useQuery({
		queryKey: ["admin", "category-counts"],
		queryFn: async () => {
			const { data, error } = await supabase.from("posts").select("category_id");
			if (error) throw error;
			const m = {};
			for (const r of data ?? []) if (r.category_id) m[r.category_id] = (m[r.category_id] ?? 0) + 1;
			return m;
		},
		staleTime: 6e4
	});
	const qc = useQueryClient();
	const [draft, setDraft] = (0, import_react.useState)(null);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [dragId, setDragId] = (0, import_react.useState)(null);
	const [overId, setOverId] = (0, import_react.useState)(null);
	const [reordering, setReordering] = (0, import_react.useState)(false);
	const formRef = (0, import_react.useRef)(null);
	const parents = all.filter((c) => !c.parent_id);
	const countFor = (id) => counts[id] ?? 0;
	const draftId = draft?.id ?? null;
	const hasDraft = draft !== null;
	(0, import_react.useEffect)(() => {
		if (hasDraft && window.innerWidth < 1024) formRef.current?.scrollIntoView({
			behavior: "smooth",
			block: "start"
		});
	}, [draftId, hasDraft]);
	const openEdit = (c) => setDraft({
		id: c.id,
		name: c.name,
		name_np: c.name_np,
		slug: c.slug,
		color: c.color || "#2260bf",
		parent_id: c.parent_id ?? null,
		sort_order: c.sort_order ?? 0
	});
	const siblingsOf = (parentId) => parentId ? tree.find((p) => p.id === parentId)?.children ?? [] : tree;
	const persistOrder = async (list, parentId) => {
		const prev = qc.getQueryData(["categories"]) ?? [];
		const changes = list.map((c, i) => ({
			c,
			sort_order: i + 1
		})).filter(({ c, sort_order }) => c.sort_order !== sort_order || (c.parent_id ?? null) !== parentId);
		if (!changes.length) return;
		const patch = new Map(changes.map(({ c, sort_order }) => [c.id, sort_order]));
		qc.setQueryData(["categories"], (old = []) => old.map((c) => patch.has(c.id) ? {
			...c,
			sort_order: patch.get(c.id),
			parent_id: parentId
		} : c).sort((a, b) => a.sort_order - b.sort_order));
		setReordering(true);
		const results = await Promise.all(changes.map(({ c, sort_order }) => supabase.from("categories").update({
			sort_order,
			parent_id: parentId
		}).eq("id", c.id)));
		setReordering(false);
		const err = results.find((r) => r.error)?.error;
		if (err) {
			qc.setQueryData(["categories"], prev);
			toast.error(err.message);
			qc.invalidateQueries({ queryKey: ["categories"] });
		} else toast.success("Order saved.");
	};
	const move = (c, dir) => {
		const list = [...siblingsOf(c.parent_id ?? null)];
		const i = list.findIndex((x) => x.id === c.id);
		const j = i + dir;
		if (j < 0 || j >= list.length) return;
		[list[i], list[j]] = [list[j], list[i]];
		persistOrder(list, c.parent_id ?? null);
	};
	const handleDrop = (target) => {
		const dragged = all.find((c) => c.id === dragId);
		setDragId(null);
		setOverId(null);
		if (!dragged || dragged.id === target.id) return;
		const draggedHasChildren = tree.find((p) => p.id === dragged.id)?.children.length;
		const newParent = target.parent_id ?? null;
		if (newParent && draggedHasChildren) {
			toast.error("A parent category with subcategories cannot be moved inside another category.");
			return;
		}
		const list = siblingsOf(newParent).filter((c) => c.id !== dragged.id);
		const idx = list.findIndex((c) => c.id === target.id);
		list.splice(idx, 0, dragged);
		persistOrder(list, newParent);
	};
	const save = async () => {
		if (!draft) return;
		const payload = {
			name: draft.name.trim(),
			name_np: draft.name_np.trim() || draft.name.trim(),
			slug: draft.slug.trim() || slugify(draft.name),
			color: draft.color,
			parent_id: draft.parent_id,
			sort_order: draft.id ? Number(draft.sort_order) || 0 : siblingsOf(draft.parent_id).length + 1
		};
		if (!payload.name || !payload.slug) {
			toast.error("Name and slug are required.");
			return;
		}
		setSaving(true);
		const { error } = draft.id ? await supabase.from("categories").update(payload).eq("id", draft.id) : await supabase.from("categories").insert(payload);
		setSaving(false);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Category saved.");
		setDraft(null);
		qc.invalidateQueries({ queryKey: ["categories"] });
	};
	const remove = async (c) => {
		if (!await confirmDialog(`"${c.name_np}" Delete permanently?`)) return;
		const { error } = await supabase.from("categories").delete().eq("id", c.id);
		if (error) {
			toast.error(error.message);
			return;
		}
		toast.success("Category deleted.");
		if (draft?.id === c.id) setDraft(null);
		qc.invalidateQueries({ queryKey: ["categories"] });
	};
	const Row = ({ c, child, index, total }) => {
		const selected = draft?.id === c.id;
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			draggable: true,
			onDragStart: (e) => {
				setDragId(c.id);
				e.dataTransfer.effectAllowed = "move";
			},
			onDragEnd: () => {
				setDragId(null);
				setOverId(null);
			},
			onDragOver: (e) => {
				e.preventDefault();
				if (overId !== c.id) setOverId(c.id);
			},
			onDrop: (e) => {
				e.preventDefault();
				handleDrop(c);
			},
			className: `group flex items-center gap-2 sm:gap-3 rounded-lg border px-2 sm:px-3 py-2.5 transition-all ${child ? "ml-6 sm:ml-10" : ""} ${selected ? "border-accent bg-accent/10 ring-1 ring-accent" : "border-border bg-card hover:border-accent/50"} ${dragId === c.id ? "opacity-40" : ""} ${overId === c.id && dragId !== c.id ? "border-t-4 border-t-accent" : ""}`,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripVertical, { className: "w-4 h-4 text-muted-foreground cursor-grab active:cursor-grabbing shrink-0 hidden sm:block" }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "w-3 h-3 rounded-full shrink-0",
					style: { background: c.color || "#2260bf" }
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					onClick: () => openEdit(c),
					className: "flex-1 min-w-0 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: `text-sm truncate ${child ? "font-medium" : "font-bold"} text-foreground`,
						children: c.name_np
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground truncate",
						children: [
							c.name,
							" · /",
							c.slug
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "hidden md:inline text-xs text-muted-foreground whitespace-nowrap rounded-full bg-secondary px-2 py-0.5",
					children: [countFor(c.id), " Posts"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex items-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => move(c, -1),
							disabled: index === 0 || reordering,
							className: "p-1.5 rounded-sm hover:bg-secondary text-muted-foreground disabled:opacity-30",
							"aria-label": "Move up",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronUp, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => move(c, 1),
							disabled: index === total - 1 || reordering,
							className: "p-1.5 rounded-sm hover:bg-secondary text-muted-foreground disabled:opacity-30",
							"aria-label": "Move down",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: "w-4 h-4" })
						}),
						!child && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => setDraft(emptyDraft(c.id)),
							className: "p-1.5 rounded-sm hover:bg-secondary text-muted-foreground",
							"aria-label": "Add subcategory",
							title: "Add subcategory",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FolderPlus, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: `/category/${c.slug}`,
							target: "_blank",
							rel: "noreferrer",
							className: "hidden sm:inline-flex p-1.5 rounded-sm hover:bg-secondary text-muted-foreground",
							"aria-label": "View on site",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => openEdit(c),
							className: "p-1.5 rounded-sm hover:bg-secondary text-muted-foreground",
							"aria-label": "Edit",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "w-4 h-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							onClick: () => remove(c),
							className: "p-1.5 rounded-sm hover:bg-destructive/10 text-destructive",
							"aria-label": "Remove",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "w-4 h-4" })
						})
					]
				})
			]
		});
	};
	const input = "w-full rounded-lg border border-border bg-background px-3 py-2.5 text-sm";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-4",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-extrabold text-foreground",
				children: "Categories"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Reorder categories by dragging or using the arrow controls. Select a category to edit it."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				onClick: () => setDraft(emptyDraft()),
				className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-accent-foreground font-semibold hover:bg-accent/90 transition-colors",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), " Add New Category"]
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 lg:grid-cols-[minmax(0,1fr)_380px] items-start",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "order-2 lg:order-1 min-w-0 ok-surface p-3 sm:p-4 space-y-2",
				children: [
					reordering && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "flex items-center gap-2 text-xs text-muted-foreground",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-3 h-3 animate-spin" }), " Saving order…"]
					}),
					isLoading && Array.from({ length: 6 }).map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-14 rounded-lg bg-secondary animate-pulse" }, i)),
					tree.map((parent, pi) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 pb-2",
						children: [Row({
							c: parent,
							index: pi,
							total: tree.length
						}), parent.children.map((child, ci) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(import_react.Fragment, { children: Row({
							c: child,
							child: true,
							index: ci,
							total: parent.children.length
						}) }, child.id))]
					}, parent.id))
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				ref: formRef,
				className: "order-1 lg:order-2 min-w-0 lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto scroll-mt-20",
				children: draft ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ok-surface p-5 space-y-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "text-lg font-bold text-foreground",
								children: draft.id ? `Edit: ${draft.name_np || draft.name}` : "Add New Category"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setDraft(null),
								className: "p-1.5 rounded-sm hover:bg-secondary text-muted-foreground",
								"aria-label": "Disabled",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "w-4 h-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-foreground",
								children: "Name (Nepali)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: draft.name_np,
								onChange: (e) => setDraft({
									...draft,
									name_np: e.target.value
								}),
								className: input
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-foreground",
								children: "Name (English)"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: draft.name,
								onChange: (e) => setDraft({
									...draft,
									name: e.target.value,
									slug: draft.id ? draft.slug : slugify(e.target.value)
								}),
								className: input
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-foreground",
								children: "Slug"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								value: draft.slug,
								onChange: (e) => setDraft({
									...draft,
									slug: slugify(e.target.value)
								}),
								className: input
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-foreground",
								children: "Parent Category"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
								value: draft.parent_id ?? "",
								onChange: (e) => setDraft({
									...draft,
									parent_id: e.target.value || null
								}),
								className: input,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: "",
									children: "— None —"
								}), parents.filter((p) => p.id !== draft.id).map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: p.id,
									children: p.name_np
								}, p.id))]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm space-y-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "font-medium text-foreground",
								children: "Color"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									type: "color",
									value: draft.color,
									onChange: (e) => setDraft({
										...draft,
										color: e.target.value
									}),
									className: "h-10 w-14 rounded-lg border border-border bg-background p-1"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "text-xs text-muted-foreground font-mono",
									children: draft.color
								})]
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex gap-3 pt-1",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
								onClick: save,
								disabled: saving,
								className: "flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold disabled:opacity-60",
								children: [saving && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "w-4 h-4 animate-spin" }), " Save Changes"]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								onClick: () => setDraft(null),
								className: "px-4 py-2.5 rounded-lg bg-secondary text-foreground font-semibold",
								children: "Cancel"
							})]
						})
					]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ok-surface p-5 text-center space-y-3 hidden lg:block",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Select a category to edit."
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setDraft(emptyDraft()),
						className: "inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-secondary text-foreground font-semibold",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), " Add New Category"]
					})]
				})
			})]
		})]
	});
};
var SplitComponent = AdminCategories;
//#endregion
export { SplitComponent as component };
