import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { C as Trash2, Dt as LoaderCircle, En as Check, Gn as ArrowDown, Jt as GripVertical, K as Save, an as Eye, et as Plus, on as EyeOff, q as RotateCcw, zn as ArrowUp } from "../_libs/lucide-react.mjs";
import { g as usePostsByCategory, p as useCategories } from "./useNews-DE_Yl6cp.mjs";
import { r as cn, t as Button } from "./button-WzBdf3Qo.mjs";
import { a as DialogHeader, c as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-B02hUz8C.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { i as SECTION_LAYOUT_META, n as LAYOUT_GROUPS, o as useHomepageSections, t as CategorySection } from "./CategorySection-DcvhFqoK.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/homepage-DiyG8UyD.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var B = "rounded-[2px] bg-accent/70";
var L = "rounded-[2px] bg-muted-foreground/30";
/** Tiny wireframe of a homepage section style. */
function LayoutThumb({ id, className }) {
	const box = cn("grid h-9 w-14 shrink-0 gap-[2px] rounded-sm border border-border bg-background p-[3px]", className);
	switch (id) {
		case "grid": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn(box, "grid-cols-4"),
			"aria-hidden": true,
			children: [...Array(8)].map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i < 4 ? B : L }, i))
		});
		case "mixed": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(box, "grid-cols-2"),
			"aria-hidden": true,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: B }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid gap-[2px]",
				children: [
					0,
					1,
					2
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: L }, i))
			})]
		});
		case "overlay": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(box, "grid-cols-4 grid-rows-2"),
			"aria-hidden": true,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(B, "col-span-2 row-span-2") }), [
				0,
				1,
				2,
				3
			].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: B }, i))]
		});
		case "magazine": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(box, "grid-cols-4"),
			"aria-hidden": true,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "grid gap-[2px]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: B }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: B })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(B, "col-span-2") }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid gap-[2px]",
					children: [
						0,
						1,
						2
					].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: L }, i))
				})
			]
		});
		case "numbered": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(box, "grid-cols-5"),
			"aria-hidden": true,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(B, "col-span-2") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "col-span-3 grid grid-cols-2 gap-[2px]",
				children: [...Array(6)].map((_, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: L }, i))
			})]
		});
		case "carousel": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn(box, "grid-cols-[1fr_1fr_1fr_0.4fr]"),
			"aria-hidden": true,
			children: [
				0,
				1,
				2,
				3
			].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: i === 3 ? L : B }, i))
		});
		case "list": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn(box, "grid-cols-2"),
			"aria-hidden": true,
			children: [
				0,
				1,
				2,
				3,
				4,
				5
			].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex gap-[2px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(B, "w-1/3") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(L, "flex-1") })]
			}, i))
		});
		case "spotlight": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(box, "grid-rows-[1.4fr_1fr]"),
			"aria-hidden": true,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "grid grid-cols-2 gap-[2px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: B }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: L })]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid grid-cols-3 gap-[2px]",
				children: [
					0,
					1,
					2
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: B }, i))
			})]
		});
		case "timeline": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn(box, "border-l-2 border-l-accent"),
			"aria-hidden": true,
			children: [
				0,
				1,
				2,
				3
			].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex gap-[2px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(L, "flex-1") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(B, "w-3") })]
			}, i))
		});
		case "bento": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(box, "grid-cols-4 grid-rows-3"),
			"aria-hidden": true,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(B, "col-span-2 row-span-2") }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(B, "col-span-2") }),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(B, "col-span-2") }),
				[
					0,
					1,
					2,
					3
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: L }, i))
			]
		});
		case "hlist": return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: cn(box, "grid-rows-3"),
			"aria-hidden": true,
			children: [
				0,
				1,
				2
			].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "flex gap-[2px] border-b border-border/60",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(B, "w-4") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(L, "flex-1") })]
			}, i))
		});
		case "split": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(box, "grid-cols-2"),
			"aria-hidden": true,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: B }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
				className: "grid gap-[2px] py-[2px]",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: L }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: L }),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(L, "w-2/3") })
				]
			})]
		});
		case "hero": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(box, "relative"),
			"aria-hidden": true,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(B, "absolute inset-[3px] bg-accent/80") }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "absolute bottom-[5px] left-[5px] h-[3px] w-2/3 rounded-[2px] bg-background" })]
		});
		case "tabbed": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(box, "grid-rows-[0.4fr_1fr_1fr]"),
			"aria-hidden": true,
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
					className: "flex gap-[2px]",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(B, "w-3") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(L, "w-3") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: cn(L, "w-3") })
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid grid-cols-3 gap-[2px]",
					children: [
						0,
						1,
						2
					].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: L }, i))
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
					className: "grid grid-cols-3 gap-[2px]",
					children: [
						0,
						1,
						2
					].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: L }, i))
				})
			]
		});
		case "video": return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
			className: cn(box, "grid-cols-3"),
			"aria-hidden": true,
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: cn(B, "col-span-2 flex items-center justify-center"),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-0 w-0 border-y-[4px] border-l-[6px] border-y-transparent border-l-background" })
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "grid gap-[2px]",
				children: [
					0,
					1,
					2
				].map((i) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: B }, i))
			})]
		});
		default: return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: box,
			"aria-hidden": true
		});
	}
}
/** Shows how a homepage section looks in each style, using the category's real stories. */
function LayoutPreview({ row, categoryName, categorySlug, onClose, onApply }) {
	const [layout, setLayout] = (0, import_react.useState)("grid");
	(0, import_react.useEffect)(() => {
		if (row) setLayout(row.layout_type);
	}, [row]);
	const { data: posts = [], isLoading } = usePostsByCategory(row ? categorySlug : void 0);
	const meta = SECTION_LAYOUT_META.find((l) => l.id === layout);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: !!row,
		onOpenChange: (o) => !o && onClose(),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "flex max-h-[92vh] w-[96vw] max-w-6xl flex-col gap-0 overflow-hidden p-0",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
					className: "border-b border-border px-5 py-4 text-left",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogTitle, { children: ["Section preview — ", row?.title || categoryName] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Pick a style to see it with this category's real stories, then apply it." })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid min-h-0 flex-1 md:grid-cols-[230px_1fr]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex gap-2 overflow-x-auto border-b border-border p-3 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r",
						children: SECTION_LAYOUT_META.map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setLayout(l.id),
							className: cn("flex shrink-0 items-center gap-2.5 rounded-md border px-2.5 py-2 text-left text-sm transition-colors", layout === l.id ? "border-accent bg-accent-soft font-semibold text-accent" : "border-transparent hover:bg-secondary"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutThumb, { id: l.id }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "whitespace-nowrap md:whitespace-normal",
								children: l.label
							})]
						}, l.id))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "min-h-0 overflow-y-auto bg-background p-4 sm:p-6",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-4 text-sm text-muted-foreground",
							children: meta?.desc
						}), isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid h-60 place-items-center",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-6 w-6 animate-spin text-accent" })
						}) : posts.length ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "pointer-events-none select-none",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CategorySection, {
								title: row?.title || categoryName,
								posts: posts.slice(0, row?.post_limit ?? 8),
								variant: layout,
								columns: 4
							})
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "rounded-md border border-dashed border-border p-10 text-center text-sm text-muted-foreground",
							children: "This category has no published stories yet, so the section is hidden on the homepage."
						})]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex justify-end gap-2 border-t border-border px-5 py-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: onClose,
						children: "Close"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => onApply(layout),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-4 w-4" }),
							" Use ",
							meta?.label
						]
					})]
				})
			]
		})
	});
}
var LAYOUTS = SECTION_LAYOUT_META;
/** Homepage section order: loads what's live, drag to reorder, then Save. */
var AdminHomepage = () => {
	const qc = useQueryClient();
	const { data: cats = [], isLoading: catsLoading } = useCategories();
	const { data: sections = [], isLoading } = useHomepageSections();
	const [rows, setRows] = (0, import_react.useState)([]);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [drag, setDrag] = (0, import_react.useState)(null);
	const [over, setOver] = (0, import_react.useState)(null);
	const [newCat, setNewCat] = (0, import_react.useState)("");
	const [pos, setPos] = (0, import_react.useState)("end");
	const [preview, setPreview] = (0, import_react.useState)(null);
	const usingDefaults = !sections.length;
	const load = () => {
		if (sections.length) setRows(sections.map((s) => ({
			key: s.id,
			id: s.id,
			category_id: s.category_id,
			title: s.title ?? "",
			layout_type: s.layout_type,
			post_limit: s.post_limit,
			is_active: s.is_active
		})));
		else setRows(cats.map((c, i) => ({
			key: c.id,
			category_id: c.id,
			title: "",
			layout_type: i === 1 ? "mixed" : "grid",
			post_limit: 8,
			is_active: true
		})));
		setDirty(false);
	};
	(0, import_react.useEffect)(() => {
		if (!isLoading && !catsLoading) load();
	}, [
		isLoading,
		catsLoading,
		sections,
		cats.length
	]);
	const catName = (id) => cats.find((c) => c.id === id)?.name_np ?? "—";
	const unused = (0, import_react.useMemo)(() => cats.filter((c) => !rows.some((r) => r.category_id === c.id)), [cats, rows]);
	const update = (next) => {
		setRows(next);
		setDirty(true);
	};
	const patch = (i, p) => update(rows.map((r, j) => j === i ? {
		...r,
		...p
	} : r));
	const moveTo = (from, to) => {
		if (from === to || to < 0 || to >= rows.length) return;
		const next = [...rows];
		const [it] = next.splice(from, 1);
		if (!it) return;
		next.splice(to, 0, it);
		update(next);
	};
	const add = () => {
		if (!newCat) return;
		const row = {
			key: `new-${newCat}`,
			category_id: newCat,
			title: "",
			layout_type: "grid",
			post_limit: 8,
			is_active: true
		};
		const at = pos === "start" ? 0 : pos === "end" ? rows.length : Number(pos) + 1;
		const next = [...rows];
		next.splice(at, 0, row);
		update(next);
		setNewCat("");
		toast.success(`Section added at position ${at + 1}. Click Save Changes to publish.`);
	};
	const save = async () => {
		setSaving(true);
		try {
			const keep = rows.filter((r) => r.id).map((r) => r.id);
			const removed = sections.filter((s) => !keep.includes(s.id)).map((s) => s.id);
			if (removed.length) {
				const { error } = await supabase.from("homepage_sections").delete().in("id", removed);
				if (error) throw error;
			}
			const payload = rows.map((r, i) => ({
				category_id: r.category_id,
				title: r.title.trim() || null,
				layout_type: r.layout_type,
				post_limit: Math.min(16, Math.max(2, r.post_limit || 8)),
				is_active: r.is_active,
				sort_order: i
			}));
			const existing = rows.map((r, i) => r.id ? {
				id: r.id,
				...payload[i]
			} : null).filter(Boolean);
			const fresh = rows.map((r, i) => r.id ? null : payload[i]).filter(Boolean);
			const err = (await Promise.all([existing.length ? supabase.from("homepage_sections").upsert(existing) : Promise.resolve({ error: null }), fresh.length ? supabase.from("homepage_sections").insert(fresh) : Promise.resolve({ error: null })])).find((r) => r.error)?.error;
			if (err) throw err;
			toast.success("Homepage sections saved.");
			setDirty(false);
			qc.invalidateQueries({ queryKey: ["homepage-sections"] });
		} catch {
			toast.error("Unable to save. Check your permissions.");
		} finally {
			setSaving(false);
		}
	};
	const cell = "rounded-md border border-border bg-background px-2 py-1.5 text-sm";
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-extrabold text-foreground",
					children: "Homepage Sections"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground",
					children: "Drag sections to change their order on the homepage, then click Save Changes."
				})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						variant: "outline",
						onClick: load,
						disabled: !dirty || saving,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4" }), " Discard"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: save,
						disabled: !dirty || saving,
						children: [saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-4 w-4" }), " Save Changes"]
					})]
				})]
			}),
			usingDefaults && !isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "rounded-lg border border-accent/30 bg-accent/5 px-4 py-2.5 text-sm text-foreground",
				children: "These are the sections currently shown by default. Reorder or edit them and save to take control of the layout."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center gap-2 rounded-lg border border-border bg-card p-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-sm font-semibold",
						children: "Add section"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: newCat,
						onChange: (e) => setNewCat(e.target.value),
						className: `${cell} min-w-[180px] flex-1`,
						"aria-label": "Category",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "",
							children: "Select a category…"
						}), unused.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: c.id,
							children: c.name_np
						}, c.id))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						value: pos,
						onChange: (e) => setPos(e.target.value),
						className: `${cell} min-w-[180px]`,
						"aria-label": "Position",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "start",
								children: "At the top"
							}),
							rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
								value: i,
								children: ["After ", catName(r.category_id)]
							}, r.key)),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "end",
								children: "At the bottom"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: add,
						disabled: !newCat,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add"]
					})
				]
			}),
			(isLoading || catsLoading) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-lg bg-muted" }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ol", {
				className: "space-y-2",
				children: rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
					draggable: true,
					onDragStart: (e) => {
						setDrag(i);
						e.dataTransfer.effectAllowed = "move";
					},
					onDragOver: (e) => {
						e.preventDefault();
						setOver(i);
					},
					onDragLeave: () => setOver((o) => o === i ? null : o),
					onDrop: (e) => {
						e.preventDefault();
						if (drag !== null) moveTo(drag, i);
						setDrag(null);
						setOver(null);
					},
					onDragEnd: () => {
						setDrag(null);
						setOver(null);
					},
					className: `flex flex-wrap items-center gap-3 rounded-lg border bg-card p-3 transition-all ${over === i && drag !== i ? "border-accent ring-2 ring-accent/30" : "border-border"} ${drag === i ? "opacity-40" : ""} ${r.is_active ? "" : "opacity-60"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripVertical, {
							className: "h-5 w-5 cursor-grab text-muted-foreground active:cursor-grabbing",
							"aria-hidden": true
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
							className: "w-6 text-center text-xs font-bold text-muted-foreground",
							children: i + 1
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-col",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								"aria-label": "Move up",
								disabled: i === 0,
								onClick: () => moveTo(i, i - 1),
								className: "disabled:opacity-30",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "h-4 w-4" })
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								"aria-label": "Move down",
								disabled: i === rows.length - 1,
								onClick: () => moveTo(i, i + 1),
								className: "disabled:opacity-30",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "h-4 w-4" })
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "min-w-[110px] flex-1 font-bold",
							children: [catName(r.category_id), !r.id && dirty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 rounded-sm bg-accent/10 px-1.5 py-0.5 text-[10px] font-semibold text-accent",
								children: "Unsaved"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: r.title,
							onChange: (e) => patch(i, { title: e.target.value }),
							placeholder: "Custom title (optional)",
							className: `${cell} w-44`
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutThumb, { id: r.layout_type }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							value: r.layout_type,
							onChange: (e) => patch(i, { layout_type: e.target.value }),
							className: cell,
							"aria-label": "Layout",
							title: LAYOUTS.find((l) => l.id === r.layout_type)?.desc,
							children: LAYOUT_GROUPS.map((g) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("optgroup", {
								label: g,
								children: LAYOUTS.filter((l) => l.group === g).map((l) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: l.id,
									children: l.label
								}, l.id))
							}, g))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => setPreview(r),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" }), " Preview"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "flex items-center gap-1 text-sm",
							children: ["Posts", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "number",
								min: 2,
								max: 16,
								value: r.post_limit,
								onChange: (e) => patch(i, { post_limit: Number(e.target.value) }),
								className: `${cell} w-16`
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							title: r.is_active ? "Hide section" : "Show section",
							"aria-label": r.is_active ? "Hide" : "Show",
							onClick: () => patch(i, { is_active: !r.is_active }),
							children: r.is_active ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(EyeOff, { className: "h-4 w-4" })
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
							title: "Remove section",
							"aria-label": "Remove",
							className: "text-destructive",
							onClick: () => update(rows.filter((_, j) => j !== i)),
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
						})
					]
				}, r.key))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutPreview, {
				row: preview,
				categoryName: preview ? catName(preview.category_id) : "",
				categorySlug: preview ? cats.find((c) => c.id === preview.category_id)?.slug : void 0,
				onClose: () => setPreview(null),
				onApply: (layout) => {
					if (!preview) return;
					const i = rows.findIndex((x) => x.key === preview.key);
					if (i >= 0) patch(i, { layout_type: layout });
					setPreview(null);
				}
			})
		]
	});
};
var SplitComponent = AdminHomepage;
//#endregion
export { SplitComponent as component };
