import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as supabase } from "./client-BqXUOM6H.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { C as Trash2, Dt as LoaderCircle, Ht as ImagePlus, K as Save, Ot as List, Yt as Grid2x2, fn as Copy, nn as FileText, r as X, sn as ExternalLink } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-B4q0NYSV.mjs";
import { n as confirmDialog } from "./ConfirmDialog-D3bylMCP.mjs";
import { n as kindOf, r as uploadMedia } from "./mediaUpload-qo_aGeLu.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/media-C9jXUBJz.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var field = "w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm outline-hidden focus:ring-2 focus:ring-accent";
var AdminMedia = () => {
	const { user } = useAuth();
	const qc = useQueryClient();
	const input = (0, import_react.useRef)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [q, setQ] = (0, import_react.useState)("");
	const [kind, setKind] = (0, import_react.useState)("all");
	const [month, setMonth] = (0, import_react.useState)("all");
	const [view, setView] = (0, import_react.useState)("grid");
	const [selected, setSelected] = (0, import_react.useState)(null);
	const [alt, setAlt] = (0, import_react.useState)("");
	const [credit, setCredit] = (0, import_react.useState)("");
	const { data = [], isLoading, error } = useQuery({
		queryKey: ["admin", "media"],
		queryFn: async () => {
			const { data, error } = await supabase.from("media_assets").select("*").order("created_at", { ascending: false }).limit(500);
			if (error) throw error;
			return data ?? [];
		}
	});
	const current = data.find((m) => m.id === selected);
	const months = [...new Set(data.map((m) => m.created_at.slice(0, 7)))];
	const shown = data.filter((m) => (kind === "all" || kindOf(m.mime_type) === kind) && (month === "all" || m.created_at.startsWith(month)) && (!q || `${m.filename} ${m.alt_text} ${m.credit}`.toLowerCase().includes(q.toLowerCase())));
	const upload = async (files) => {
		if (!files?.length || !user) return;
		setBusy(true);
		try {
			for (const file of Array.from(files)) await uploadMedia(file, user.id);
			toast.success("Upload complete.");
			await qc.invalidateQueries({ queryKey: ["admin", "media"] });
		} catch (e) {
			toast.error(e.message || "Upload failed.");
		} finally {
			setBusy(false);
			if (input.current) input.current.value = "";
		}
	};
	const save = async () => {
		if (!current) return;
		setBusy(true);
		const { error } = await supabase.from("media_assets").update({
			alt_text: alt,
			credit
		}).eq("id", current.id);
		setBusy(false);
		if (error) {
			toast.error("Unable to save attachment details.");
			return;
		}
		await qc.invalidateQueries({ queryKey: ["admin", "media"] });
		toast.success("Attachment details saved.");
	};
	const remove = async () => {
		if (!current || !await confirmDialog("Delete this attachment permanently? Stories using it may lose their media.", { destructive: true })) return;
		const { error } = await supabase.from("media_assets").delete().eq("id", current.id);
		if (error) {
			toast.error("Unable to remove attachment.");
			return;
		}
		if (current.file_path) await supabase.storage.from("site-assets").remove([current.file_path]);
		setSelected(null);
		await qc.invalidateQueries({ queryKey: ["admin", "media"] });
		toast.success("Attachment deleted.");
	};
	const preview = (m, large = false) => kindOf(m.mime_type) === "image" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
		src: m.file_url,
		alt: m.alt_text ?? "",
		loading: "lazy",
		className: large ? "max-h-72 w-full object-contain" : "aspect-[4/3] w-full object-cover"
	}) : kindOf(m.mime_type) === "video" && large ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("video", {
		src: m.file_url,
		controls: true,
		preload: "metadata",
		className: "max-h-72 w-full"
	}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "grid aspect-[4/3] place-items-center bg-muted",
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-8 w-8 text-muted-foreground" })
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("header", {
				className: "flex flex-wrap items-center justify-between gap-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
						className: "text-2xl font-extrabold",
						children: "Media Library"
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						ref: input,
						type: "file",
						accept: "image/*,video/mp4,video/webm,video/quicktime,.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.zip,.txt,.csv",
						multiple: true,
						hidden: true,
						onChange: (e) => upload(e.target.files)
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => input.current?.click(),
						disabled: busy,
						children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ImagePlus, { className: "h-4 w-4" }), "Upload"]
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap gap-2 border-y border-border py-3",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Media type",
						value: kind,
						onChange: (e) => setKind(e.target.value),
						className: `${field} !w-auto`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All Types"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "image",
								children: "Images"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "video",
								children: "Videos"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "file",
								children: "Documents"
							})
						]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Upload month",
						value: month,
						onChange: (e) => setMonth(e.target.value),
						className: `${field} !w-auto`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: "all",
							children: "All Dates"
						}), months.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: m,
							children: (/* @__PURE__ */ new Date(`${m}-01`)).toLocaleDateString("en-GB", {
								month: "long",
								year: "numeric"
							})
						}, m))]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						"aria-label": "Search media",
						value: q,
						onChange: (e) => setQ(e.target.value),
						placeholder: "Search media…",
						className: `${field} flex-1 basis-40`
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: view === "grid" ? "secondary" : "ghost",
						size: "icon",
						"aria-label": "Grid view",
						"aria-pressed": view === "grid",
						onClick: () => setView("grid"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Grid2x2, { className: "h-4 w-4" })
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: view === "list" ? "secondary" : "ghost",
						size: "icon",
						"aria-label": "List view",
						"aria-pressed": view === "list",
						onClick: () => setView("list"),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(List, { className: "h-4 w-4" })
					})
				]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
				className: "text-xs text-muted-foreground",
				children: [
					shown.length,
					" of ",
					data.length,
					" attachments",
					data.length === 500 ? " · Latest 500 shown" : ""
				]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-destructive",
				children: "Media could not be loaded."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: `grid gap-6 ${current ? "xl:grid-cols-[minmax(0,1fr)_320px]" : ""}`,
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0",
					children: [
						isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse bg-muted" }),
						!isLoading && !shown.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "py-12 text-center text-muted-foreground",
							children: "No media found."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: view === "grid" ? "grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" : "divide-y divide-border",
							children: shown.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								variant: "ghost",
								"aria-label": `Details for ${m.filename}`,
								onClick: () => {
									setSelected(m.id);
									setAlt(m.alt_text ?? "");
									setCredit(m.credit ?? "");
								},
								className: `h-auto overflow-hidden whitespace-normal p-0 text-left ${view === "grid" ? "block border border-border" : "flex w-full justify-start gap-4 rounded-none py-3"} ${selected === m.id ? "ring-2 ring-accent" : ""}`,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: view === "list" ? "w-16 shrink-0" : "",
									children: preview(m)
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0 p-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-xs font-semibold",
										children: m.filename || "Untitled"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											kindOf(m.mime_type),
											" · ",
											new Date(m.created_at).toLocaleDateString("en-GB")
										]
									})]
								})]
							}, m.id))
						})
					]
				}), current && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
					className: "order-first space-y-4 border-b border-border pb-5 xl:order-last xl:sticky xl:top-24 xl:self-start xl:border-b-0 xl:border-l xl:pl-5",
					"aria-label": "Attachment details",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center justify-between",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
								className: "font-bold",
								children: "Attachment Details"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								variant: "ghost",
								size: "icon",
								"aria-label": "Close details",
								onClick: () => setSelected(null),
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
							})]
						}),
						preview(current, true),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "break-all text-sm font-semibold",
							children: current.filename
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								current.mime_type,
								" · ",
								new Date(current.created_at).toLocaleString("en-GB")
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 text-xs font-semibold",
							children: ["Alternative Text", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field,
								value: alt,
								onChange: (e) => setAlt(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block space-y-1 text-xs font-semibold",
							children: ["Credit", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field,
								value: credit,
								onChange: (e) => setCredit(e.target.value)
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									disabled: busy,
									onClick: save,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-4 w-4" }), "Save Details"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: "outline",
									onClick: async () => {
										try {
											await navigator.clipboard.writeText(current.file_url);
											toast.success("URL copied.");
										} catch {
											toast.error("Unable to copy URL.");
										}
									},
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, { className: "h-4 w-4" }), "URL"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									asChild: true,
									variant: "outline",
									size: "sm",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("a", {
										href: current.file_url,
										target: "_blank",
										rel: "noopener noreferrer",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ExternalLink, { className: "h-4 w-4" }), "Open"]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "ghost",
									size: "sm",
									onClick: remove,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" }), "Delete"]
								})
							]
						})
					]
				})]
			})
		]
	});
};
var SplitComponent = AdminMedia;
//#endregion
export { SplitComponent as component };
