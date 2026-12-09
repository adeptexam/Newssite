import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as Link$1 } from "./router-compat-C4G70BxG.mjs";
import { C as Trash2, Dt as LoaderCircle, K as Save, Un as ArrowLeft, W as Search, et as Plus, q as RotateCcw, sn as ExternalLink } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-aZMc60ul.mjs";
import { i as TableRowsSkeleton } from "./Skeletons-B3gX9oKz.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { t as RichTextEditor } from "./RichTextEditor-DNKXsu1m.mjs";
import { n as confirmDialog } from "./ConfirmDialog-D3bylMCP.mjs";
import { t as FeaturedImageField } from "./FeaturedImageField-BLdcZjcC.mjs";
import { n as STATIC_PAGE_SLUGS, t as STATIC_DEFAULTS } from "./staticPages-C2plQRSC.mjs";
import { n as pagePath, r as slugifyPage, t as PAGE_STATUSES } from "./pages-CC9Yw3xA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/pages-C0NTNXpk.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var field = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20";
var fmt = (d) => d ? new Date(d).toLocaleString("en-GB", {
	dateStyle: "medium",
	timeStyle: "short"
}) : "—";
var isStatic = (slug) => STATIC_PAGE_SLUGS.includes(slug);
var TABS = [
	{
		key: "all",
		label: "All"
	},
	{
		key: "pending",
		label: "Pending Review"
	},
	{
		key: "published",
		label: "Published"
	},
	{
		key: "scheduled",
		label: "Scheduled"
	},
	{
		key: "draft",
		label: "Draft"
	},
	{
		key: "trash",
		label: "Trash"
	}
];
var badge = {
	published: "bg-accent/10 text-accent",
	scheduled: "bg-secondary text-primary",
	pending: "bg-secondary text-foreground",
	draft: "bg-muted text-muted-foreground",
	trash: "bg-destructive/10 text-destructive"
};
var toLocalInput = (iso) => iso ? (/* @__PURE__ */ new Date(new Date(iso).getTime() - (/* @__PURE__ */ new Date()).getTimezoneOffset() * 6e4)).toISOString().slice(0, 16) : "";
/** WordPress-style Pages: status tabs, search, bulk actions and a full editor with a Publish box. */
var AdminPages = () => {
	const qc = useQueryClient();
	const { isAdmin, can } = useAuth();
	const canEditFooter = isAdmin || can("settings.edit") || can("settings.manage");
	const [editing, setEditing] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)({
		slug: "",
		title: "",
		content: "",
		seo_description: "",
		featured_image: "",
		status: "draft",
		scheduled_at: "",
		manual_views: 0
	});
	const [imageBusy, setImageBusy] = (0, import_react.useState)(false);
	const [dirty, setDirty] = (0, import_react.useState)(false);
	const [saving, setSaving] = (0, import_react.useState)(false);
	const [tab, setTab] = (0, import_react.useState)("all");
	const [q, setQ] = (0, import_react.useState)("");
	const [selected, setSelected] = (0, import_react.useState)([]);
	const { data: saved = [], isLoading } = useQuery({
		queryKey: ["admin", "site-pages"],
		queryFn: async () => {
			const { data, error } = await supabase.from("site_pages").select("*").order("updated_at", { ascending: false });
			if (error) throw error;
			return data ?? [];
		}
	});
	const rows = (0, import_react.useMemo)(() => {
		const list = saved.map((r) => ({
			...r,
			saved: true
		}));
		STATIC_PAGE_SLUGS.forEach((s) => {
			if (!list.some((r) => r.slug === s)) list.push({
				slug: s,
				title: STATIC_DEFAULTS[s].title,
				content: STATIC_DEFAULTS[s].content,
				seo_description: STATIC_DEFAULTS[s].description,
				featured_image: null,
				status: "published",
				scheduled_at: null,
				updated_at: null,
				saved: false
			});
		});
		return list;
	}, [saved]);
	const counts = (0, import_react.useMemo)(() => {
		const c = { all: 0 };
		rows.forEach((r) => {
			c[r.status] = (c[r.status] ?? 0) + 1;
			if (r.status !== "trash") c["all"] = (c["all"] ?? 0) + 1;
		});
		return c;
	}, [rows]);
	const visible = rows.filter((r) => tab === "all" ? r.status !== "trash" : r.status === tab).filter((r) => !q.trim() || `${r.title} ${r.slug}`.toLowerCase().includes(q.trim().toLowerCase()));
	const open = (r) => {
		setEditing(r);
		setForm(r === "new" ? {
			slug: "",
			title: "",
			content: "",
			seo_description: "",
			featured_image: "",
			status: "draft",
			scheduled_at: "",
			manual_views: 0
		} : {
			slug: r.slug,
			title: r.title,
			content: r.content,
			seo_description: r.seo_description ?? "",
			featured_image: r.featured_image ?? "",
			status: r.status || "published",
			scheduled_at: toLocalInput(r.scheduled_at),
			manual_views: r.manual_views ?? 0
		});
		setDirty(false);
	};
	(0, import_react.useEffect)(() => {
		setSelected([]);
	}, [tab]);
	const set = (patch) => {
		setForm((f) => ({
			...f,
			...patch
		}));
		setDirty(true);
	};
	const refresh = () => {
		qc.invalidateQueries({ queryKey: ["admin", "site-pages"] });
		qc.invalidateQueries({ queryKey: ["site-page"] });
		qc.invalidateQueries({ queryKey: ["site-pages-public"] });
	};
	const save = async (statusOverride) => {
		const status = statusOverride ?? form.status;
		const slug = slugifyPage(form.slug || form.title);
		if (!form.title.trim()) {
			toast.error("A title is required.");
			return;
		}
		if (!slug) {
			toast.error("Add a web address (slug) using English letters or numbers.");
			return;
		}
		if (status === "scheduled" && !form.scheduled_at) {
			toast.error("Choose a date and time to schedule this page.");
			return;
		}
		if (editing === "new" && rows.some((r) => r.slug === slug)) {
			toast.error("Another page already uses this address.");
			return;
		}
		setSaving(true);
		const { data: u } = await supabase.auth.getUser();
		const payload = {
			slug,
			title: form.title.trim(),
			content: form.content,
			seo_description: form.seo_description,
			featured_image: form.featured_image,
			status,
			scheduled_at: status === "scheduled" ? new Date(form.scheduled_at).toISOString() : null,
			manual_views: Math.max(0, Math.floor(form.manual_views || 0)),
			updated_at: (/* @__PURE__ */ new Date()).toISOString()
		};
		const current = editing !== "new" ? editing : null;
		const { error } = current?.id ? await supabase.from("site_pages").update(payload).eq("id", current.id) : await supabase.from("site_pages").insert({
			...payload,
			author_id: u.user?.id ?? null
		});
		setSaving(false);
		if (error) {
			toast.error(error.message.includes("duplicate") ? "Another page already uses this address." : "Unable to save. Check your permissions.");
			return;
		}
		toast.success(status === "published" ? "Page published." : "Page saved.");
		setDirty(false);
		refresh();
		setEditing(null);
	};
	const setStatus = async (targets, status) => {
		for (const r of targets) {
			const { error } = r.id ? await supabase.from("site_pages").update({
				status,
				updated_at: (/* @__PURE__ */ new Date()).toISOString()
			}).eq("id", r.id) : await supabase.from("site_pages").insert({
				slug: r.slug,
				title: r.title,
				content: r.content,
				seo_description: r.seo_description,
				status
			});
			if (error) {
				toast.error("Unable to update some pages.");
				break;
			}
		}
		toast.success(`${targets.length} page${targets.length > 1 ? "s" : ""} updated.`);
		setSelected([]);
		refresh();
	};
	const deleteForever = async (targets) => {
		const custom = targets.filter((r) => r.id && !isStatic(r.slug));
		if (!custom.length) {
			toast.error("Standard pages can't be deleted — move them to Draft instead.");
			return;
		}
		if (!await confirmDialog(`Permanently delete ${custom.length} page(s)? This can't be undone.`, {
			title: "Delete permanently?",
			confirmLabel: "Delete",
			destructive: true
		})) return;
		const { error } = await supabase.from("site_pages").delete().in("id", custom.map((r) => r.id));
		if (error) {
			toast.error("Unable to delete.");
			return;
		}
		toast.success("Deleted.");
		setSelected([]);
		refresh();
	};
	if (!editing) {
		const chosen = visible.filter((r) => selected.includes(r.slug));
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-5",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-extrabold text-foreground",
						children: "Pages"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-sm text-muted-foreground",
						children: "Create and manage site pages. Add them to menus from Settings → Header, Footer & Menus."
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => open("new"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), " Add New Page"]
					})]
				}),
				canEditFooter && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "rounded-lg border border-border bg-secondary/50 p-4 text-sm text-foreground",
					children: [
						"Social links and the footer copyright line are edited in ",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("a", {
							href: "/admin/settings",
							className: "font-semibold text-accent underline",
							children: "Settings → Social Media"
						}),
						"."
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
						className: "flex flex-wrap gap-1 text-sm",
						"aria-label": "Page status",
						children: TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							onClick: () => setTab(t.key),
							className: `rounded-md px-3 py-1.5 font-semibold ${tab === t.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`,
							children: [
								t.label,
								" ",
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "opacity-70",
									children: [
										"(",
										counts[t.key] ?? 0,
										")"
									]
								})
							]
						}, t.key))
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "relative w-full sm:w-64",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: q,
							onChange: (e) => setQ(e.target.value),
							placeholder: "Search pages",
							"aria-label": "Search pages",
							className: `${field} pl-9`
						})]
					})]
				}),
				chosen.length > 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center gap-2 rounded-md border border-border bg-secondary/50 px-3 py-2 text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("b", { children: [chosen.length, " selected"] }), tab === "trash" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "outline",
						onClick: () => setStatus(chosen, "draft"),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), " Restore"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						size: "sm",
						variant: "destructive",
						onClick: () => deleteForever(chosen),
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" }), " Delete Permanently"]
					})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							onClick: () => setStatus(chosen, "published"),
							children: "Publish"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => setStatus(chosen, "draft"),
							children: "Move to Draft"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							size: "sm",
							variant: "outline",
							onClick: () => setStatus(chosen, "trash"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" }), " Move to Trash"]
						})
					] })]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "overflow-x-auto rounded-lg border border-border bg-card",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
						className: "w-full min-w-[640px] text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
							className: "bg-secondary/60 text-left text-xs uppercase tracking-wide text-muted-foreground",
							children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "w-10 px-4 py-3",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										"aria-label": "Select all",
										checked: visible.length > 0 && chosen.length === visible.length,
										onChange: (e) => setSelected(e.target.checked ? visible.map((r) => r.slug) : [])
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3",
									children: "Title"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3",
									children: "Address"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 text-right",
									children: "Real Views"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 text-right",
									children: "Manual Views"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 text-right",
									children: "Total Views"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3",
									children: "Status"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3",
									children: "Date"
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
									className: "px-4 py-3 text-right",
									children: "Actions"
								})
							] })
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
							className: "divide-y divide-border",
							children: [
								isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(TableRowsSkeleton, { cols: 9 }),
								!isLoading && visible.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									colSpan: 9,
									className: "px-4 py-10 text-center text-muted-foreground",
									children: "No pages found."
								}) }),
								!isLoading && visible.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
									className: "hover:bg-muted/40",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "checkbox",
												"aria-label": `Select ${r.title}`,
												checked: selected.includes(r.slug),
												onChange: (e) => setSelected((s) => e.target.checked ? [...s, r.slug] : s.filter((x) => x !== r.slug))
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
											className: "px-4 py-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													variant: "link",
													className: "h-auto p-0 font-bold",
													onClick: () => open(r),
													children: r.title
												}),
												isStatic(r.slug) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "ml-2 text-xs text-muted-foreground",
													children: "Standard page"
												}),
												!r.saved && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
													className: "ml-2 text-xs text-muted-foreground",
													children: "· Default text"
												})
											]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-muted-foreground",
											children: pagePath(r.slug)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-right tabular-nums",
											children: (r.view_count ?? 0).toLocaleString()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-right tabular-nums text-muted-foreground",
											children: (r.manual_views ?? 0).toLocaleString()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-right font-semibold tabular-nums",
											children: ((r.view_count ?? 0) + (r.manual_views ?? 0)).toLocaleString()
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: `rounded-sm px-2 py-0.5 text-xs font-semibold ${badge[r.status] ?? badge["draft"]}`,
												children: TABS.find((t) => t.key === r.status)?.label ?? r.status
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3 text-muted-foreground",
											children: r.status === "scheduled" ? fmt(r.scheduled_at) : fmt(r.updated_at)
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
											className: "px-4 py-3",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
												className: "flex justify-end gap-1",
												children: r.status === "trash" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													variant: "ghost",
													size: "sm",
													onClick: () => setStatus([r], "draft"),
													children: "Restore"
												}), !isStatic(r.slug) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
													variant: "ghost",
													size: "sm",
													className: "text-destructive",
													onClick: () => deleteForever([r]),
													children: "Delete"
												})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														asChild: true,
														variant: "ghost",
														size: "sm",
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Link$1, {
															to: pagePath(r.slug),
															target: "_blank",
															children: "View"
														})
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														variant: "outline",
														size: "sm",
														onClick: () => open(r),
														children: "Edit"
													}),
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
														variant: "ghost",
														size: "sm",
														"aria-label": `Trash ${r.title}`,
														className: "text-destructive",
														onClick: () => setStatus([r], "trash"),
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-3.5 w-3.5" })
													})
												] })
											})
										})
									]
								}, r.slug))
							]
						})]
					})
				})
			]
		});
	}
	const staticPage = editing !== "new" && isStatic(editing.slug);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
			className: "flex flex-wrap items-center gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
				onClick: async () => {
					if (!dirty || await confirmDialog("Your edits on this page haven't been saved. Leave without saving?", {
						title: "Discard unsaved changes?",
						confirmLabel: "Discard changes",
						cancelLabel: "Keep editing",
						destructive: true
					})) setEditing(null);
				},
				className: "inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-primary",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, { className: "h-4 w-4" }), " All Pages"]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
				className: "text-2xl font-extrabold text-foreground",
				children: editing === "new" ? "Add New Page" : "Edit Page"
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-6 lg:grid-cols-[minmax(0,1fr)_300px]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						"aria-label": "Page title",
						className: `${field} py-3 text-lg font-bold`,
						value: form.title,
						onChange: (e) => set({ title: e.target.value }),
						maxLength: 120,
						placeholder: "Add title"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex flex-wrap items-center gap-2 text-xs text-muted-foreground",
						children: [
							"Address: ",
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [window.location.origin, staticPage ? "/" : "/page/"] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								"aria-label": "Page address",
								disabled: staticPage,
								value: form.slug,
								onChange: (e) => set({ slug: e.target.value }),
								onBlur: () => set({ slug: slugifyPage(form.slug || form.title) }),
								placeholder: "page-address",
								className: `${field} h-8 w-56 py-1 text-xs disabled:opacity-60`
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RichTextEditor, {
						label: "Page Content",
						value: form.content,
						onChange: (content) => set({ content })
					}, editing === "new" ? "new" : editing.slug)
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "space-y-4 lg:sticky lg:top-20 lg:self-start",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-lg border border-border bg-card",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "border-b border-border px-4 py-2.5 text-sm font-bold",
								children: "Publish"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "space-y-3 px-4 py-3 text-sm",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mb-1 block text-xs font-semibold text-muted-foreground",
											children: "Status"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											className: field,
											value: form.status,
											onChange: (e) => set({ status: e.target.value }),
											children: PAGE_STATUSES.filter((s) => s !== "trash").map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: s,
												children: TABS.find((t) => t.key === s)?.label
											}, s))
										})]
									}),
									form.status === "scheduled" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "mb-1 block text-xs font-semibold text-muted-foreground",
											children: "Publish on"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "datetime-local",
											className: field,
											value: form.scheduled_at,
											onChange: (e) => set({ scheduled_at: e.target.value })
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block",
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "mb-1 block text-xs font-semibold text-muted-foreground",
												children: "Manual Views"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												type: "number",
												min: 0,
												className: field,
												value: form.manual_views,
												onChange: (e) => set({ manual_views: Number(e.target.value) || 0 })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "mt-1 block text-xs text-muted-foreground",
												children: [
													"Real views: ",
													editing !== "new" ? (editing.view_count ?? 0).toLocaleString() : 0,
													" · Total: ",
													((editing !== "new" ? editing.view_count ?? 0 : 0) + (form.manual_views || 0)).toLocaleString()
												]
											})
										]
									}),
									editing !== "new" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: ["Last updated: ", fmt(editing.updated_at)]
									}),
									dirty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs font-semibold text-accent",
										children: "You have unsaved changes."
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex flex-wrap gap-2",
										children: [editing !== "new" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
											asChild: true,
											variant: "outline",
											size: "sm",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Link$1, {
												to: pagePath(editing.slug),
												target: "_blank",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-3.5 w-3.5" }), " View"]
											})
										}), staticPage && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
											variant: "ghost",
											size: "sm",
											onClick: async () => {
												if (typeof editing === "object" && await confirmDialog("Replace the editor content with the original default text? Save to apply.")) {
													const d = STATIC_DEFAULTS[editing.slug];
													set({
														title: d.title,
														seo_description: d.description,
														content: d.content
													});
												}
											},
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-3.5 w-3.5" }), " Reset"]
										})]
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex justify-between gap-2 border-t border-border bg-secondary/40 px-4 py-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: "outline",
									size: "sm",
									onClick: () => save("draft"),
									disabled: saving || imageBusy,
									children: "Save Draft"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									onClick: () => save(form.status === "draft" ? "published" : form.status),
									disabled: saving || imageBusy,
									children: [
										saving ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-4 w-4" }),
										" ",
										form.status === "scheduled" ? "Schedule" : form.status === "pending" ? "Submit for Review" : "Publish"
									]
								})]
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-lg border border-border bg-card p-4",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "mb-3 text-sm font-bold",
							children: "Featured Image"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeaturedImageField, {
							value: form.featured_image,
							onChange: (featured_image) => set({ featured_image }),
							onBusyChange: setImageBusy
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "rounded-lg border border-border bg-card",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "border-b border-border px-4 py-2.5 text-sm font-bold",
							children: "Search Engine Description"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1 px-4 py-3",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
								className: field,
								rows: 4,
								value: form.seo_description,
								onChange: (e) => set({ seo_description: e.target.value }),
								maxLength: 300
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-right text-xs text-muted-foreground",
								children: [form.seo_description.length, "/300"]
							})]
						})]
					})
				]
			})]
		})]
	});
};
var SplitComponent = AdminPages;
//#endregion
export { SplitComponent as component };
