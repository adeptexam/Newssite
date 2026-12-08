import { r as __toESM } from "../_runtime.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { n as supabase } from "./client-BqXUOM6H.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { Dt as LoaderCircle, En as Check, W as Search, en as Film, hn as CloudUpload, nn as FileText } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-B4q0NYSV.mjs";
import { a as DialogHeader, c as DialogTitle, i as DialogFooter, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-B02hUz8C.mjs";
import { n as kindOf, r as uploadMedia, t as MEDIA_LIMITS } from "./mediaUpload-qo_aGeLu.mjs";
import { n as toast } from "../_libs/sonner.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/MediaDialogs-D9U6H0RZ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var openPick = null;
var openForm = null;
var pickMedia = (o) => new Promise((res) => openPick ? openPick(o, res) : res(null));
var askForm = (o) => new Promise((res) => openForm ? openForm(o, res) : res(null));
var input = "h-9 w-full rounded-md border border-border bg-background px-3 text-sm outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/30";
function MediaLibraryDialog({ open, opts, onDone }) {
	const { user } = useAuth();
	const qc = useQueryClient();
	const file = (0, import_react.useRef)(null);
	const [tab, setTab] = (0, import_react.useState)("library");
	const [q, setQ] = (0, import_react.useState)("");
	const [sel, setSel] = (0, import_react.useState)([]);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [drag, setDrag] = (0, import_react.useState)(false);
	const [url, setUrl] = (0, import_react.useState)({
		url: "",
		alt: "",
		caption: "",
		name: ""
	});
	const limit = MEDIA_LIMITS[opts.kind];
	(0, import_react.useEffect)(() => {
		if (open) {
			setTab("library");
			setSel([]);
			setQ("");
			setUrl({
				url: "",
				alt: "",
				caption: "",
				name: ""
			});
		}
	}, [open]);
	const { data = [], isLoading } = useQuery({
		queryKey: ["admin", "media"],
		enabled: open,
		queryFn: async () => {
			const { data, error } = await supabase.from("media_assets").select("*").order("created_at", { ascending: false }).limit(500);
			if (error) throw error;
			return data ?? [];
		}
	});
	const items = (0, import_react.useMemo)(() => data.filter((m) => opts.kind === "file" || kindOf(m.mime_type) === opts.kind).filter((m) => !q || `${m.filename} ${m.alt_text} ${m.credit}`.toLowerCase().includes(q.toLowerCase())), [
		data,
		opts.kind,
		q
	]);
	const toggle = (m) => setSel((s) => s.some((x) => x.url === m.url) ? s.filter((x) => x.url !== m.url) : opts.multiple ? [...s, m] : [m]);
	const active = sel[sel.length - 1];
	const patchActive = (p) => setSel((s) => s.map((x) => x === active ? {
		...x,
		...p
	} : x));
	const upload = async (files) => {
		if (!files?.length || !user) return;
		setBusy(true);
		const added = [];
		for (const f of opts.multiple ? Array.from(files) : Array.from(files).slice(0, 1)) try {
			added.push(await uploadMedia(f, user.id, opts.kind === "file" ? void 0 : opts.kind));
		} catch (e) {
			toast.error(e.message || "Upload failed.");
		}
		setBusy(false);
		if (file.current) file.current.value = "";
		if (!added.length) return;
		toast.success(`${added.length} file${added.length > 1 ? "s" : ""} uploaded.`);
		await qc.invalidateQueries({ queryKey: ["admin", "media"] });
		setSel((s) => opts.multiple ? [...s, ...added] : added.slice(0, 1));
		setTab("library");
	};
	const insertUrl = () => {
		if (!/^https?:\/\//i.test(url.url.trim())) {
			toast.error("Enter a full link starting with https://");
			return;
		}
		onDone([{
			url: url.url.trim(),
			alt: url.alt,
			caption: url.caption,
			name: url.name || url.url.split("/").pop() || "file",
			mime: ""
		}]);
	};
	const Thumb = ({ m }) => {
		const k = kindOf(m.mime_type);
		if (k === "image") return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
			src: m.file_url,
			alt: m.alt_text ?? "",
			loading: "lazy",
			className: "h-full w-full object-cover"
		});
		return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid h-full w-full place-items-center bg-secondary text-muted-foreground",
			children: [k === "video" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Film, { className: "h-8 w-8" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileText, { className: "h-8 w-8" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "line-clamp-1 px-1 text-[10px]",
				children: m.filename
			})]
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange: (o) => !o && onDone(null),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "flex h-[92vh] max-w-6xl flex-col gap-0 p-0 sm:h-[85vh]",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, {
					className: "border-b border-border px-5 py-4",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: opts.title ?? (opts.kind === "image" ? "Add Media" : opts.kind === "video" ? "Add Video" : "Add File") }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
							className: "sr-only",
							children: "Choose from the media library, upload a new file, or insert from a link."
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "flex gap-1 pt-2",
							role: "tablist",
							children: [
								["library", "Media Library"],
								["upload", "Upload Files"],
								["url", "Insert from URL"]
							].map(([k, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
								role: "tab",
								"aria-selected": tab === k,
								onClick: () => setTab(k),
								type: "button",
								className: `rounded-t-md border-b-2 px-3 py-1.5 text-sm font-semibold ${tab === k ? "border-accent text-accent" : "border-transparent text-muted-foreground hover:text-foreground"}`,
								children: l
							}, k))
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					ref: file,
					type: "file",
					hidden: true,
					accept: limit.accept,
					multiple: opts.multiple,
					onChange: (e) => upload(e.target.files)
				}),
				tab === "upload" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex flex-1 items-center justify-center p-6",
					onDragOver: (e) => {
						e.preventDefault();
						setDrag(true);
					},
					onDragLeave: () => setDrag(false),
					onDrop: (e) => {
						e.preventDefault();
						setDrag(false);
						upload(e.dataTransfer.files);
					},
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: `flex w-full max-w-xl flex-col items-center gap-3 rounded-xl border-2 border-dashed p-10 text-center ${drag ? "border-accent bg-accent/5" : "border-border"}`,
						children: [
							busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-10 w-10 animate-spin text-accent" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudUpload, { className: "h-10 w-10 text-muted-foreground" }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-lg font-semibold",
								children: "Drop files to upload"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm text-muted-foreground",
								children: "or"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
								type: "button",
								onClick: () => file.current?.click(),
								disabled: busy,
								children: "Select Files"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: limit.label
							})
						]
					})
				}),
				tab === "url" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "mx-auto w-full max-w-xl flex-1 space-y-3 overflow-y-auto p-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm font-medium",
							children: ["Link", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								autoFocus: true,
								className: `${input} mt-1`,
								value: url.url,
								onChange: (e) => setUrl({
									...url,
									url: e.target.value
								}),
								placeholder: "https://"
							})]
						}),
						opts.kind === "image" && url.url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
							src: url.url,
							alt: "",
							className: "max-h-56 rounded-md border border-border object-contain"
						}),
						opts.kind === "file" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm font-medium",
							children: ["File Name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: `${input} mt-1`,
								value: url.name,
								onChange: (e) => setUrl({
									...url,
									name: e.target.value
								})
							})]
						}),
						opts.kind !== "file" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm font-medium",
							children: ["Alternative Text", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: `${input} mt-1`,
								value: url.alt,
								onChange: (e) => setUrl({
									...url,
									alt: e.target.value
								})
							})]
						}),
						opts.kind !== "file" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
							className: "block text-sm font-medium",
							children: ["Caption", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: `${input} mt-1`,
								value: url.caption,
								onChange: (e) => setUrl({
									...url,
									caption: e.target.value
								})
							})]
						})
					]
				}),
				tab === "library" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex min-h-0 flex-1 flex-col md:flex-row",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex min-h-0 flex-1 flex-col",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2 border-b border-border px-4 py-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "relative flex-1 sm:max-w-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "absolute left-2.5 top-2.5 h-4 w-4 text-muted-foreground" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										value: q,
										onChange: (e) => setQ(e.target.value),
										placeholder: "Search media…",
										className: `${input} pl-8`
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									type: "button",
									size: "sm",
									variant: "outline",
									onClick: () => file.current?.click(),
									disabled: busy,
									children: [busy ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(CloudUpload, { className: "h-4 w-4" }), " Upload"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "text-xs text-muted-foreground",
									children: [items.length, " items"]
								})
							]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "min-h-0 flex-1 overflow-y-auto p-4",
							children: [
								isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-40 animate-pulse rounded-lg bg-muted" }),
								!isLoading && !items.length && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex flex-col items-center gap-3 rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground",
									children: ["No matching media yet.", /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										size: "sm",
										onClick: () => setTab("upload"),
										children: "Upload Files"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6",
									children: items.map((m) => {
										const on = sel.some((x) => x.url === m.file_url);
										return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
											type: "button",
											title: m.filename ?? "",
											"aria-pressed": on,
											onClick: () => toggle({
												id: m.id,
												url: m.file_url,
												name: m.filename ?? "file",
												mime: m.mime_type ?? "",
												alt: m.alt_text ?? "",
												caption: m.credit ?? ""
											}),
											className: `relative aspect-square overflow-hidden rounded-md border-2 bg-muted ${on ? "border-accent ring-2 ring-accent/40" : "border-transparent hover:border-border"}`,
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Thumb, { m }), on && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "absolute right-1 top-1 grid h-5 w-5 place-items-center rounded-sm bg-accent text-accent-foreground",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Check, { className: "h-3.5 w-3.5" })
											})]
										}, m.id);
									})
								})
							]
						})]
					}), active && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "max-h-64 shrink-0 space-y-2 overflow-y-auto border-t border-border bg-secondary/40 p-4 text-sm md:max-h-none md:w-72 md:border-l md:border-t-0",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs font-bold uppercase tracking-wide text-muted-foreground",
								children: "Attachment Details"
							}),
							kindOf(active.mime) === "image" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
								src: active.url,
								alt: "",
								className: "max-h-40 w-full rounded-sm border border-border object-contain"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "break-all text-xs font-semibold",
								children: active.name
							}),
							opts.kind !== "file" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium",
								children: ["Alternative Text", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: `${input} mt-1`,
									value: active.alt ?? "",
									onChange: (e) => patchActive({ alt: e.target.value })
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium",
								children: ["Caption", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: `${input} mt-1`,
									value: active.caption ?? "",
									onChange: (e) => patchActive({ caption: e.target.value })
								})]
							})] }) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-xs font-medium",
								children: ["Display Name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: `${input} mt-1`,
									value: active.name,
									onChange: (e) => patchActive({ name: e.target.value })
								})]
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
					className: "flex-row items-center justify-between gap-2 border-t border-border px-5 py-3 sm:justify-between",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: tab === "library" && sel.length ? `${sel.length} selected` : ""
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => onDone(null),
							children: "Cancel"
						}), tab === "url" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							onClick: insertUrl,
							children: opts.button ?? "Insert"
						}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							disabled: !sel.length,
							onClick: () => onDone(sel),
							children: opts.button ?? (opts.multiple ? "Insert Selected" : "Insert")
						})]
					})]
				})
			]
		})
	});
}
function FormDialog({ opts, onDone }) {
	const [vals, setVals] = (0, import_react.useState)({});
	(0, import_react.useEffect)(() => {
		if (opts) setVals(Object.fromEntries(opts.fields.map((f) => [f.name, f.value ?? ""])));
	}, [opts]);
	if (!opts) return null;
	const submit = (e) => {
		e.preventDefault();
		const miss = opts.fields.find((f) => f.required && !vals[f.name]?.trim());
		if (miss) {
			toast.error(`${miss.label} is required.`);
			return;
		}
		onDone(vals);
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open: true,
		onOpenChange: (o) => !o && onDone(null),
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogContent, {
			className: "max-w-md",
			children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
				onSubmit: submit,
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: opts.title }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, {
						className: opts.description ? "" : "sr-only",
						children: opts.description ?? opts.title
					})] }),
					opts.fields.map((f, i) => f.type === "checkbox" ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "flex items-center gap-2 text-sm",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "checkbox",
								checked: vals[f.name] === "1",
								onChange: (e) => setVals({
									...vals,
									[f.name]: e.target.checked ? "1" : ""
								})
							}),
							" ",
							f.label
						]
					}, f.name) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "block text-sm font-medium",
						children: [
							f.label,
							f.type === "select" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
								className: `${input} mt-1`,
								value: vals[f.name] ?? "",
								onChange: (e) => setVals({
									...vals,
									[f.name]: e.target.value
								}),
								children: f.options?.map(([v, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
									value: v,
									children: l
								}, v))
							}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								autoFocus: i === 0,
								type: f.type === "number" ? "number" : "text",
								inputMode: f.type === "url" ? "url" : void 0,
								className: `${input} mt-1`,
								placeholder: f.placeholder,
								value: vals[f.name] ?? "",
								onChange: (e) => setVals({
									...vals,
									[f.name]: e.target.value
								})
							}),
							f.help && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "mt-1 block text-xs font-normal text-muted-foreground",
								children: f.help
							})
						]
					}, f.name)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogFooter, {
						className: "gap-2",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "button",
							variant: "outline",
							onClick: () => onDone(null),
							children: "Cancel"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							type: "submit",
							children: opts.submit ?? "Insert"
						})]
					})
				]
			})
		})
	});
}
/** Mount once inside the editor; powers pickMedia() and askForm(). */
function EditorDialogHost() {
	const [pick, setPick] = (0, import_react.useState)(null);
	const [form, setForm] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => {
		openPick = (o, done) => setPick({
			o,
			done
		});
		openForm = (o, done) => setForm({
			o,
			done
		});
		return () => {
			openPick = null;
			openForm = null;
		};
	}, []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MediaLibraryDialog, {
		open: !!pick,
		opts: pick?.o ?? { kind: "image" },
		onDone: (r) => {
			pick?.done(r);
			setPick(null);
		}
	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FormDialog, {
		opts: form?.o ?? null,
		onDone: (r) => {
			form?.done(r);
			setForm(null);
		}
	})] });
}
//#endregion
export { pickMedia as i, MediaLibraryDialog as n, askForm as r, EditorDialogHost as t };
