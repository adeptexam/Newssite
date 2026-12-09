import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { i as useQueryClient, n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { t as AD_SLOTS } from "./usePromoSlots-CsODWja2.mjs";
import { a as numberType, n as booleanType, o as objectType, r as enumType, s as stringType } from "../_libs/zod.mjs";
import { S as ruleSchema, _ as parseLayoutOptions, a as HEADER_OPTION_FIELDS, f as copyrightText, g as menuId, h as isSafeMenuUrl, i as FOOTER_PRESETS, l as appearanceConfigSchema, n as DEFAULT_FOOTER_LINKS, o as HEADER_PRESETS, p as defaultAppearance, r as FOOTER_OPTION_FIELDS, s as LAYOUT_OPTIONS_KEY, t as CONDITION_TYPES, v as parseMenus } from "./appearance-CuBENiB0.mjs";
import { a as useSiteSettings, i as useSaveSettings, r as parseMenuCatalogue, t as adsenseSlotKey } from "./useSettings-CJ7-iXKS.mjs";
import { C as useRouter, Ut as isRedirect } from "../_libs/@tanstack/react-router+[...].mjs";
import { Bt as Image, C as Trash2, Dn as ChartColumn, Dt as LoaderCircle, Et as Lock, Ft as LayoutGrid, Gn as ArrowDown, Jt as GripVertical, K as Save, Mn as Building2, Pt as LayoutTemplate, Tn as ChevronDown, Un as ArrowLeft, V as Share2, W as Search, Y as RefreshCw, an as Eye, at as Pencil, dn as CornerDownRight, et as Plus, fn as Copy, m as Upload, q as RotateCcw, r as X, rt as Pin, tn as FileUp, tt as Plug, un as Download, v as Type, zn as ArrowUp } from "../_libs/lucide-react.mjs";
import { m as useCategoryTree, p as useCategories } from "./useNews-DE_Yl6cp.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-aZMc60ul.mjs";
import { n as resolveBrand, t as SOCIAL_KEYS } from "./useBrand-C9SiOrni.mjs";
import { a as DialogHeader, c as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-B02hUz8C.mjs";
import { t as APPEARANCE_PREVIEW_KEY } from "./useAppearance-ADHNlZdQ.mjs";
import { t as useStickyMenu } from "./useStickyMenu-BuDzOdnN.mjs";
import { a as SYSTEM_FONTS, c as fontStack, i as FONT_MIME, l as formatBytes, n as FONT_EXT_FORMAT, o as cleanFontName, r as FONT_FORMAT_LABEL, s as fontFileUrl, u as parseCustomFonts } from "./customFonts-t9il8K2N.mjs";
import { n as toast } from "../_libs/sonner.mjs";
import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { n as confirmDialog } from "./ConfirmDialog-D3bylMCP.mjs";
import { t as createSsrRpc } from "./createSsrRpc-BTJLJkqA.mjs";
import { t as FeaturedImageField } from "./FeaturedImageField-BLdcZjcC.mjs";
import { n as STATIC_PAGE_SLUGS, t as STATIC_DEFAULTS } from "./staticPages-C2plQRSC.mjs";
import { t as Switch$1 } from "./switch-BLmSq2t7.mjs";
import { t as requireSupabaseAuth } from "./auth-middleware-C0BL6eZ8.mjs";
import { n as pagePath } from "./pages-CC9Yw3xA.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/settings-6LNGn5dX.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
function useServerFn(serverFn) {
	const router = useRouter();
	return import_react.useCallback(async (...args) => {
		try {
			const res = await serverFn(...args);
			if (isRedirect(res)) throw res;
			return res;
		} catch (err) {
			if (isRedirect(err)) {
				err.options._fromLocation = router.stores.location.get();
				return router.navigate(router.resolveRedirect(err).options);
			}
			throw err;
		}
	}, [router, serverFn]);
}
/** Keeps a picked-but-not-uploaded font (file + name) in this browser so a reload or Retry doesn't lose it. */
var DB = "ronb-staging";
var STORE = "font";
var KEY = "pending";
var open = () => new Promise((res, rej) => {
	const r = indexedDB.open(DB, 1);
	r.onupgradeneeded = () => r.result.createObjectStore(STORE);
	r.onsuccess = () => res(r.result);
	r.onerror = () => rej(r.error);
});
var run = async (mode, fn) => {
	const db = await open();
	return new Promise((res, rej) => {
		const req = fn(db.transaction(STORE, mode).objectStore(STORE));
		req.onsuccess = () => res(req.result);
		req.onerror = () => rej(req.error);
	});
};
var saveStagedFont = (v) => run("readwrite", (s) => v ? s.put(v, KEY) : s.delete(KEY)).catch(() => void 0);
var loadStagedFont = () => run("readonly", (s) => s.get(KEY)).catch(() => void 0);
var SAMPLE = "नेपाली समाचार: सत्य, तथ्य र निष्पक्ष";
var th = "px-3 py-2.5 text-left text-[11px] font-bold uppercase tracking-wider text-muted-foreground";
var td = "px-3 py-3 align-middle";
var iconBtn = "inline-flex h-8 w-8 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-secondary hover:text-foreground disabled:opacity-40";
var fmtDate = (s) => s ? new Date(s).toLocaleDateString("en-US", {
	year: "numeric",
	month: "short",
	day: "numeric"
}) : "—";
async function storeFont(file) {
	const ext = (file.name.split(".").pop() || "").toLowerCase();
	const format = FONT_EXT_FORMAT[ext];
	if (!format) throw new Error("Use a .woff2, .woff, .ttf or .otf font file.");
	if (file.size > 8388608) throw new Error("Font file must be no larger than 8 MB.");
	const path = `fonts/${crypto.randomUUID()}.${ext}`;
	const { error } = await supabase.storage.from("site-assets").upload(path, file, {
		cacheControl: "31536000",
		...FONT_MIME[ext] ? { contentType: FONT_MIME[ext] } : {}
	});
	if (error) throw error;
	return {
		path,
		format,
		size: file.size
	};
}
/** Settings → Fonts: built-in news fonts plus uploaded Unicode fonts (WOFF2, WOFF, TTF, OTF) for the post editor. */
function FontsPanel({ value, onChange }) {
	const fonts = parseCustomFonts(value);
	const [name, setName] = (0, import_react.useState)("");
	const [staged, setStaged] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(null);
	const restored = (0, import_react.useRef)(false);
	(0, import_react.useEffect)(() => {
		loadStagedFont().then((v) => {
			if (v?.file) {
				setStaged(v.file);
				setName(v.name);
			}
			restored.current = true;
		});
	}, []);
	(0, import_react.useEffect)(() => {
		if (restored.current) saveStagedFont(staged ? {
			file: staged,
			name
		} : null);
	}, [staged, name]);
	const [preview, setPreview] = (0, import_react.useState)(null);
	const [text, setText] = (0, import_react.useState)(SAMPLE);
	const [editing, setEditing] = (0, import_react.useState)(null);
	const replaceRef = (0, import_react.useRef)(null);
	const replaceTarget = (0, import_react.useRef)("");
	const save = (next) => onChange(JSON.stringify(next));
	const taken = (n, except) => [...SYSTEM_FONTS.map((f) => f.name), ...fonts.map((f) => f.name)].some((x) => x !== except && x.toLowerCase() === n.toLowerCase());
	const stage = (file) => {
		if (!file) return;
		const ext = (file.name.split(".").pop() || "").toLowerCase();
		if (!FONT_EXT_FORMAT[ext]) {
			toast.error("Use a .woff2, .woff, .ttf or .otf font file.");
			return;
		}
		if (file.size > 8388608) {
			toast.error("Font file must be no larger than 8 MB.");
			return;
		}
		setStaged(file);
		setName(cleanFontName(file.name.replace(/\.[^.]+$/, "")));
	};
	const upload = async (file) => {
		if (!file) return;
		const fontName = cleanFontName(name.trim() || file.name.replace(/\.[^.]+$/, ""));
		if (!fontName) {
			toast.error("Enter a font name.");
			return;
		}
		if (taken(fontName)) {
			toast.error("A font with this name already exists.");
			return;
		}
		setBusy("upload");
		try {
			const { path, format, size } = await storeFont(file);
			const now = (/* @__PURE__ */ new Date()).toISOString();
			save([...fonts, {
				id: crypto.randomUUID(),
				name: fontName,
				path,
				format,
				size,
				version: 1,
				uploadedAt: now,
				updatedAt: now,
				url: fontFileUrl(path, 1)
			}]);
			setName("");
			setStaged(null);
			toast.success(`"${fontName}" added. Click Save Changes to make it available in the editor.`);
		} catch (e) {
			toast.error(e.message || "Font upload failed.");
		} finally {
			setBusy(null);
		}
	};
	const stagedExt = (staged?.name.split(".").pop() || "").toLowerCase();
	const replace = async (file) => {
		const target = fonts.find((f) => f.name === replaceTarget.current);
		if (!file || !target) return;
		setBusy(target.name);
		try {
			const { path, format, size } = await storeFont(file);
			const version = (target.version ?? 1) + 1;
			save(fonts.map((f) => f.name === target.name ? {
				...f,
				path,
				format,
				size,
				version,
				updatedAt: (/* @__PURE__ */ new Date()).toISOString(),
				url: fontFileUrl(path, version)
			} : f));
			toast.success(`"${target.name}" replaced. Click Save Changes — readers get the new file right away.`);
		} catch (e) {
			toast.error(e.message || "Font replacement failed.");
		} finally {
			setBusy(null);
		}
	};
	const rename = () => {
		if (!editing) return;
		const n = cleanFontName(editing.name);
		if (!n) {
			toast.error("Enter a font name.");
			return;
		}
		if (taken(n, editing.old)) {
			toast.error("A font with this name already exists.");
			return;
		}
		save(fonts.map((f) => f.name === editing.old ? {
			...f,
			name: n,
			updatedAt: (/* @__PURE__ */ new Date()).toISOString()
		} : f));
		setEditing(null);
		toast.success("Font renamed. Text already styled with the old name falls back to the default font.");
	};
	const remove = async (f) => {
		if (!await confirmDialog(`"${f.name}" will no longer appear in the editor. Stories that used it will show the default font.`, {
			title: "Delete font?",
			confirmLabel: "Delete"
		})) return;
		save(fonts.filter((x) => x.name !== f.name));
	};
	const rows = [...SYSTEM_FONTS.map((f) => ({
		key: f.name,
		name: f.name,
		stack: f.stack,
		note: f.role,
		format: "System",
		size: "Bundled",
		date: "Built-in",
		custom: null
	})), ...fonts.map((f) => ({
		key: f.name,
		name: f.name,
		stack: fontStack(f.name),
		note: f.version && f.version > 1 ? `Version ${f.version}` : "Uploaded font",
		format: FONT_FORMAT_LABEL[f.format] ?? f.format.toUpperCase(),
		size: formatBytes(f.size),
		date: fmtDate(f.uploadedAt),
		custom: f
	}))];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "font-semibold text-foreground",
				children: "Fonts"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-sm text-muted-foreground",
				children: "Upload Unicode fonts in WOFF2 (recommended), WOFF, TTF or OTF format, up to 8 MB. They appear in the post editor's Font list. Readers download a font only when a story uses it, then keep it cached for a year; replacing a font gives it a new address so everyone gets the update. Legacy Preeti fonts (ARAP, Ganess) are not Unicode and show broken Nepali text."
			})] }),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				onDragOver: (e) => e.preventDefault(),
				onDrop: (e) => {
					e.preventDefault();
					stage(e.dataTransfer.files?.[0]);
				},
				className: "space-y-3 rounded-lg border border-dashed border-border bg-secondary/40 p-3",
				children: !staged ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-2 sm:flex-row sm:items-center",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
						className: "inline-flex cursor-pointer items-center justify-center gap-2 rounded-lg border border-border bg-background px-4 py-2 text-sm font-semibold text-foreground hover:bg-secondary",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUp, { className: "h-4 w-4" }),
							" Choose font file",
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								type: "file",
								accept: ".woff2,.woff,.ttf,.otf",
								"aria-label": "Choose font file",
								className: "sr-only",
								onChange: (e) => {
									stage(e.target.files?.[0]);
									e.target.value = "";
								}
							})
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
						className: "text-xs text-muted-foreground",
						children: "or drop a file here · .woff2 · .woff · .ttf · .otf · max 8 MB"
					})]
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-col gap-3 lg:flex-row lg:items-center",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex min-w-0 flex-1 items-center gap-3 rounded-lg border lg:min-w-[280px] border-border bg-background px-3 py-2",
							"data-testid": "staged-font",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(FileUp, { className: "h-5 w-5 shrink-0 text-accent" }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "min-w-0",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-sm font-semibold text-foreground",
										title: staged.name,
										children: staged.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
										className: "text-xs text-muted-foreground",
										children: [
											FONT_FORMAT_LABEL[FONT_EXT_FORMAT[stagedExt] ?? ""] ?? stagedExt.toUpperCase(),
											" · ",
											formatBytes(staged.size)
										]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
									type: "button",
									onClick: () => {
										setStaged(null);
										setName("");
									},
									disabled: busy === "upload",
									className: `${iconBtn} ml-auto`,
									"aria-label": "Remove selected file",
									title: "Remove selected file",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(X, { className: "h-4 w-4" })
								})
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: name,
							onChange: (e) => setName(e.target.value),
							placeholder: "Font name",
							"aria-label": "Font name",
							className: "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent lg:max-w-xs"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => void upload(staged),
							disabled: !!busy,
							className: "inline-flex items-center justify-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-foreground hover:bg-accent/90 disabled:opacity-60",
							children: [
								busy === "upload" ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }),
								" ",
								busy === "upload" ? "Uploading…" : "Upload Font"
							]
						})
					]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
				ref: replaceRef,
				type: "file",
				accept: ".woff2,.woff,.ttf,.otf",
				className: "sr-only",
				onChange: (e) => {
					replace(e.target.files?.[0]);
					e.target.value = "";
				}
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-lg border border-border",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[720px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-secondary/60",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: `${th} w-12`,
								children: "SN"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: th,
								children: "Font Name"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: th,
								children: "Preview"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: th,
								children: "Type"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: th,
								children: "Size"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: th,
								children: "Uploaded"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: `${th} text-right`,
								children: "Actions"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tbody", {
						className: "divide-y divide-border",
						children: rows.map((r, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: "hover:bg-secondary/30",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${td} tabular-nums text-muted-foreground`,
									children: String(i + 1).padStart(2, "0")
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: td,
									children: editing?.old === r.name ? /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
										className: "flex gap-1.5",
										onSubmit: (e) => {
											e.preventDefault();
											rename();
										},
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												autoFocus: true,
												value: editing.name,
												onChange: (e) => setEditing({
													...editing,
													name: e.target.value
												}),
												"aria-label": "New font name",
												className: "w-40 rounded-md border border-border bg-background px-2 py-1 text-sm outline-hidden focus:border-accent"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "submit",
												className: "rounded-md bg-accent px-2 text-xs font-bold text-accent-foreground",
												children: "Save"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												onClick: () => setEditing(null),
												className: "rounded-md border border-border px-2 text-xs",
												children: "Cancel"
											})
										]
									}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "font-semibold text-foreground",
										children: r.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "text-xs text-muted-foreground",
										children: r.note
									})] })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${td} max-w-[240px]`,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
										className: "truncate text-lg leading-relaxed text-foreground",
										style: { fontFamily: r.stack },
										children: SAMPLE
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: td,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: `inline-flex items-center gap-1 rounded-sm px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${r.custom ? "bg-accent/10 text-accent" : "bg-primary text-primary-foreground"}`,
										children: [!r.custom && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Lock, { className: "h-2.5 w-2.5" }), r.format]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${td} tabular-nums text-muted-foreground`,
									children: r.size
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: `${td} whitespace-nowrap text-muted-foreground`,
									children: r.date
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: td,
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-end gap-0.5",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
											type: "button",
											className: iconBtn,
											title: "Preview",
											"aria-label": `Preview ${r.name}`,
											onClick: () => setPreview({
												name: r.name,
												stack: r.stack
											}),
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, { className: "h-4 w-4" })
										}), r.custom && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: iconBtn,
												title: "Rename",
												"aria-label": `Rename ${r.name}`,
												onClick: () => setEditing({
													old: r.name,
													name: r.name
												}),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: iconBtn,
												title: "Replace file",
												"aria-label": `Replace ${r.name}`,
												disabled: !!busy,
												onClick: () => {
													replaceTarget.current = r.name;
													replaceRef.current?.click();
												},
												children: busy === r.name ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(RefreshCw, { className: "h-4 w-4" })
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												type: "button",
												className: `${iconBtn} hover:bg-destructive/10 hover:text-destructive`,
												title: "Delete",
												"aria-label": `Delete ${r.name}`,
												onClick: () => void remove(r.custom),
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
											})
										] })]
									})
								})
							]
						}, r.key))
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Built-in fonts are part of the site and can't be removed. Deleting an uploaded font keeps existing stories readable with the default font."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
				open: !!preview,
				onOpenChange: (o) => !o && setPreview(null),
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
					className: "max-w-3xl",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: preview?.name }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Type your own text to check letters, conjuncts and sizes." })] }),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							value: text,
							onChange: (e) => setText(e.target.value),
							"aria-label": "Preview text",
							className: "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "max-h-[60vh] space-y-3 overflow-y-auto",
							children: [[
								14,
								18,
								24,
								32,
								48
							].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex items-baseline gap-3 border-b border-border/60 pb-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "w-10 shrink-0 text-xs tabular-nums text-muted-foreground",
									children: [s, "px"]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "min-w-0 break-words leading-snug text-foreground",
									style: {
										fontFamily: preview?.stack,
										fontSize: s
									},
									children: text || SAMPLE
								})]
							}, s)), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-lg text-foreground",
								style: { fontFamily: preview?.stack },
								children: "क्ष त्र ज्ञ द्ध ष्ट श्र ह्र — ०१२३४५६७८९ — ABC abc 123"
							})]
						})
					]
				})
			})
		]
	});
}
var saveAppearance = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({
	id: stringType().uuid().optional(),
	version: numberType().int().optional(),
	name: stringType().trim().min(1).max(120),
	kind: enumType(["header", "footer"]),
	config: appearanceConfigSchema,
	action: enumType([
		"draft",
		"publish",
		"unpublish",
		"delete"
	])
}).parse(input)).handler(createSsrRpc("1032132ed5d0cfc56f4d34a03d182c94f26b2c1f70d0b9af422c9521ff17f119"));
var saveAppearanceRule = createServerFn({ method: "POST" }).middleware([requireSupabaseAuth]).inputValidator((input) => objectType({
	id: stringType().uuid().optional(),
	version: numberType().int().optional(),
	rule: ruleSchema,
	remove: booleanType().default(false)
}).parse(input)).handler(createSsrRpc("6051bc9e669f95d1f66dd8c6e55f21f08b66c507ed70104f9003d4acefa28e0c"));
var field$4 = "w-full min-w-0 rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground";
function AppearanceManager({ menus, menuEditor }) {
	const { isAdmin } = useAuth();
	const qc = useQueryClient();
	const save = useServerFn(saveAppearance);
	const saveRule = useServerFn(saveAppearanceRule);
	const [tab, setTab] = (0, import_react.useState)("header");
	const [search, setSearch] = (0, import_react.useState)("");
	const [filter, setFilter] = (0, import_react.useState)("all");
	const [edit, setEdit] = (0, import_react.useState)(null);
	const [rule, setRule] = (0, import_react.useState)(null);
	const [busy, setBusy] = (0, import_react.useState)(false);
	const [preview, setPreview] = (0, import_react.useState)(false);
	const [device, setDevice] = (0, import_react.useState)("desktop");
	const templates = useQuery({
		queryKey: ["appearance-admin"],
		enabled: isAdmin,
		queryFn: async () => {
			const { data, error } = await supabase.from("appearance_templates").select("*").order("updated_at", { ascending: false });
			if (error) throw error;
			return data ?? [];
		}
	});
	const rules = useQuery({
		queryKey: ["appearance-rules-admin"],
		enabled: isAdmin,
		queryFn: async () => {
			const { data, error } = await supabase.from("appearance_rules").select("*").order("priority", { ascending: false });
			if (error) throw error;
			return data ?? [];
		}
	});
	const refresh = async () => {
		await Promise.all([
			qc.invalidateQueries({ queryKey: ["appearance-admin"] }),
			qc.invalidateQueries({ queryKey: ["appearance-rules-admin"] }),
			qc.invalidateQueries({ queryKey: ["published-appearance"] })
		]);
	};
	(0, import_react.useEffect)(() => {
		if (!edit) return;
		const leave = (e) => e.preventDefault();
		window.addEventListener("beforeunload", leave);
		return () => window.removeEventListener("beforeunload", leave);
	}, [edit]);
	(0, import_react.useEffect)(() => {
		if (!preview || !edit) return;
		sessionStorage.setItem(APPEARANCE_PREVIEW_KEY, JSON.stringify({
			kind: edit.kind,
			config: edit.config
		}));
	}, [preview, edit]);
	(0, import_react.useEffect)(() => {
		if (!preview) sessionStorage.removeItem(APPEARANCE_PREVIEW_KEY);
		return () => sessionStorage.removeItem(APPEARANCE_PREVIEW_KEY);
	}, [preview]);
	if (!isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
		className: "text-muted-foreground",
		children: "Only administrators can manage website designs."
	});
	const put = (key, value) => setEdit((e) => e ? {
		...e,
		config: {
			...e.config,
			[key]: value
		}
	} : e);
	const persist = async (action, target = edit) => {
		if (!target) return;
		setBusy(true);
		try {
			await save({ data: {
				...target,
				action
			} });
			await refresh();
			setEdit(null);
			toast.success(action === "delete" ? "Design deleted." : "Design saved.");
		} catch (e) {
			toast.error(e.message);
		} finally {
			setBusy(false);
		}
	};
	const presets = tab === "footer" ? FOOTER_PRESETS : HEADER_PRESETS;
	const current = (templates.data ?? []).filter((t) => t.kind === tab);
	const newRule = () => setRule({
		id: "",
		version: 0,
		name: "New assignment",
		conditions: [{
			type: "global",
			value: ""
		}],
		exclusions: [],
		header_id: null,
		footer_id: null,
		priority: 0,
		active: false
	});
	const conditions = (key) => rule && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "space-y-2",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
				className: "font-semibold",
				children: key === "conditions" ? "Include" : "Exclude"
			}),
			rule[key].map((c, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)_40px] gap-2",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
						"aria-label": `${key} type`,
						className: field$4,
						value: c.type,
						onChange: (e) => setRule({
							...rule,
							[key]: rule[key].map((x, j) => i === j ? {
								...x,
								type: e.target.value
							} : x)
						}),
						children: CONDITION_TYPES.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
							value: c.type,
							children: c.label
						}, c.type))
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						"aria-label": `${key} value`,
						className: field$4,
						value: c.value,
						placeholder: "Path, slug or ID",
						onChange: (e) => setRule({
							...rule,
							[key]: rule[key].map((x, j) => i === j ? {
								...x,
								value: e.target.value
							} : x)
						})
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						size: "icon",
						"aria-label": `Remove ${key}`,
						onClick: () => setRule({
							...rule,
							[key]: rule[key].filter((_, j) => j !== i)
						}),
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
					})
				]
			}, i)),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				size: "sm",
				variant: "outline",
				onClick: () => setRule({
					...rule,
					[key]: [...rule[key], {
						type: "path",
						value: ""
					}]
				}),
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}),
					"Add ",
					key === "conditions" ? "condition" : "exclusion"
				]
			})
		]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5 min-w-0",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
				className: "flex flex-wrap gap-2",
				"aria-label": "Appearance sections",
				children: [
					["header", "Headers"],
					["footer", "Footers"],
					["menus", "Menus"],
					["rules", "Display Conditions"]
				].map(([key, label]) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
					variant: tab === key ? "default" : "outline",
					onClick: () => {
						setTab(key);
						setEdit(null);
						setRule(null);
						setPreview(false);
					},
					children: label
				}, key))
			}),
			(templates.isError || rules.isError) && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-destructive",
				children: "Designs could not load. Refresh and try again."
			}),
			tab === "menus" && menuEditor,
			tab === "rules" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex justify-between",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
							className: "text-lg font-bold",
							children: "Display Conditions"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							onClick: newRule,
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "New assignment"]
						})]
					}),
					(rules.data ?? []).map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex flex-wrap justify-between gap-3 border-b border-border py-3",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "font-semibold",
							children: r.name
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "text-xs text-muted-foreground",
							children: [
								r.active ? "Active" : "Inactive",
								" · Priority ",
								r.priority,
								" · ",
								r.conditions.map((c) => c.type + (c.value ? `: ${c.value}` : "")).join(", ")
							]
						})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							onClick: () => setRule(r),
							children: "Edit"
						})]
					}, r.id)),
					rule && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-4 border-t border-border pt-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block",
								children: ["Assignment name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									"aria-label": "Assignment name",
									className: field$4,
									value: rule.name,
									onChange: (e) => setRule({
										...rule,
										name: e.target.value
									})
								})]
							}),
							conditions("conditions"),
							conditions("exclusions"),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "grid gap-3 sm:grid-cols-2",
								children: ["header", "footer"].map((kind) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block capitalize",
									children: [kind, /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": `Assigned ${kind}`,
										className: field$4,
										value: rule[kind === "header" ? "header_id" : "footer_id"] ?? "",
										onChange: (e) => setRule({
											...rule,
											[kind === "header" ? "header_id" : "footer_id"]: e.target.value || null
										}),
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: "",
											children: "Keep fallback"
										}), (templates.data ?? []).filter((t) => t.kind === kind).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("option", {
											value: t.id,
											children: [t.name, !t.published ? " (draft)" : ""]
										}, t.id))]
									})]
								}, kind))
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", { children: ["Priority", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								"aria-label": "Rule priority",
								type: "number",
								className: field$4,
								value: rule.priority,
								onChange: (e) => setRule({
									...rule,
									priority: Number(e.target.value)
								})
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "flex items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch$1, {
									checked: rule.active,
									onCheckedChange: (active) => setRule({
										...rule,
										active
									})
								}), "Active"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										disabled: busy,
										onClick: async () => {
											setBusy(true);
											try {
												await saveRule({ data: {
													...rule.id ? {
														id: rule.id,
														version: rule.version
													} : {},
													rule,
													remove: false
												} });
												await refresh();
												setRule(null);
												toast.success("Assignment saved.");
											} catch (e) {
												toast.error(e.message);
											} finally {
												setBusy(false);
											}
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, {}), "Save assignment"]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										variant: "outline",
										onClick: () => setRule(null),
										children: "Cancel"
									}),
									rule.id && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
										variant: "destructive",
										onClick: async () => {
											if (!await confirmDialog("Delete assignment? The matching pages will use their fallback designs.")) return;
											try {
												await saveRule({ data: {
													id: rule.id,
													version: rule.version,
													rule,
													remove: true
												} });
												await refresh();
												setRule(null);
											} catch (e) {
												toast.error(e.message);
											}
										},
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {}), "Delete"]
									})
								]
							})
						]
					})
				]
			}),
			(tab === "header" || tab === "footer") && !edit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap justify-between gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
						className: "text-lg font-bold",
						children: [tab === "header" ? "Header" : "Footer", " templates"]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
						className: "text-xs text-muted-foreground",
						children: [
							current.length,
							" total · ",
							current.filter((t) => t.published).length,
							" published · ",
							current.filter((t) => !t.published).length,
							" drafts · ",
							current.filter((t) => (rules.data ?? []).some((r) => r.active && (r.header_id === t.id || r.footer_id === t.id))).length,
							" assigned"
						]
					})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: () => setEdit({
							kind: tab,
							name: "New design",
							config: defaultAppearance(tab)
						}),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}),
							"Create new ",
							tab
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex gap-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
						"aria-label": "Search designs",
						className: field$4,
						placeholder: "Search designs…",
						value: search,
						onChange: (e) => setSearch(e.target.value)
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
						"aria-label": "Design status",
						className: field$4,
						value: filter,
						onChange: (e) => setFilter(e.target.value),
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "all",
								children: "All statuses"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "published",
								children: "Published"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: "draft",
								children: "Draft"
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-3 sm:grid-cols-2",
					children: current.filter((t) => t.name.toLowerCase().includes(search.toLowerCase()) && (filter === "all" || filter === "published" === !!t.published)).map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("article", {
						className: "rounded-lg border border-border p-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "mb-3 flex h-16 items-center justify-center bg-secondary text-accent",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "font-bold",
									children: (t.kind === "header" ? HEADER_PRESETS : FOOTER_PRESETS).find((p) => p.id === t.draft.preset)?.name ?? t.draft.preset
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h3", {
								className: "font-bold",
								children: t.name
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
								className: "text-xs text-muted-foreground",
								children: [
									t.published ? "Published" : "Draft",
									" · ",
									new Date(t.updated_at).toLocaleDateString("en-GB"),
									" · ",
									(rules.data ?? []).filter((r) => r.header_id === t.id || r.footer_id === t.id).length,
									" assignments"
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "mt-3 flex items-center gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch$1, {
									"aria-label": `Published ${t.name}`,
									checked: !!t.published,
									disabled: busy,
									onCheckedChange: (on) => persist(on ? "publish" : "unpublish", {
										id: t.id,
										version: t.version,
										name: t.name,
										kind: t.kind,
										config: appearanceConfigSchema.parse(t.draft)
									})
								}), t.published ? "Published" : "Unpublished"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 flex flex-wrap gap-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "sm",
										variant: "outline",
										onClick: () => setEdit({
											id: t.id,
											version: t.version,
											name: t.name,
											kind: t.kind,
											config: appearanceConfigSchema.parse(t.draft)
										}),
										children: "Edit"
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										title: "Duplicate design",
										"aria-label": `Duplicate ${t.name}`,
										onClick: () => setEdit({
											name: `${t.name} copy`,
											kind: t.kind,
											config: appearanceConfigSchema.parse(t.draft)
										}),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Copy, {})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										title: "Delete design",
										"aria-label": `Delete ${t.name}`,
										onClick: async () => {
											if (!await confirmDialog("Delete design? Assigned designs must be reassigned first.")) return;
											await persist("delete", {
												id: t.id,
												version: t.version,
												name: t.name,
												kind: t.kind,
												config: t.draft
											});
										},
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, {})
									})
								]
							})
						]
					}, t.id))
				}),
				!current.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "py-8 text-center text-muted-foreground",
					children: "No saved templates. Your existing website designs remain active."
				})
			] }),
			edit && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					variant: "ghost",
					onClick: () => {
						setEdit(null);
						setPreview(false);
					},
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowLeft, {}), "Back to templates"]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "grid min-w-0 gap-5 xl:grid-cols-[320px_minmax(0,1fr)]",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
						className: "min-w-0 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-sm font-semibold",
								children: ["Design name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									"aria-label": "Design name",
									className: field$4,
									value: edit.name,
									onChange: (e) => setEdit({
										...edit,
										name: e.target.value
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
								className: "block text-sm font-semibold",
								children: ["Preset", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
									"aria-label": "Design preset",
									className: field$4,
									value: edit.config.preset,
									onChange: (e) => put("preset", e.target.value),
									children: presets.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
										value: p.id,
										children: p.name
									}, p.id))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
								open: true,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
									className: "font-semibold",
									children: "Branding & menus"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "mt-3 space-y-3",
									children: [[
										"logo",
										"mobileLogo",
										"alternateLogo"
									].map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-sm",
										children: [
											key === "logo" ? "Logo address" : key === "mobileLogo" ? "Mobile logo" : "Transparent logo",
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												"aria-label": key,
												className: field$4,
												value: edit.config[key],
												onChange: (e) => put(key, e.target.value)
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "mt-2 block",
												children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FeaturedImageField, {
													value: edit.config[key],
													onChange: (url) => put(key, url),
													onBusyChange: setBusy
												})
											})
										]
									}, key)), ["menuId", ...edit.kind === "header" ? ["mobileMenuId"] : []].map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-sm",
										children: [key === "menuId" ? "Navigation menu" : "Mobile menu", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
											"aria-label": key,
											className: field$4,
											value: edit.config[key],
											onChange: (e) => put(key, e.target.value),
											children: parseMenuCatalogue(menus).menus.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: m.id,
												children: m.name
											}, m.id))
										})]
									}, key))]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
								className: "font-semibold",
								children: "Layout & appearance"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 space-y-3",
								children: [
									[
										"fullWidth",
										"sticky",
										"transparent",
										"hideOnScroll",
										"border",
										"shadow",
										"social"
									].map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center justify-between text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { children: key }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch$1, {
											"aria-label": key,
											checked: edit.config[key],
											onCheckedChange: (v) => put(key, v)
										})]
									}, key)),
									[
										"maxWidth",
										"radius",
										...edit.kind === "footer" ? ["columns"] : []
									].map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-sm",
										children: [key, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											"aria-label": key,
											type: "number",
											className: field$4,
											value: edit.config[key],
											onChange: (e) => put(key, Number(e.target.value))
										})]
									}, key)),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-sm",
										children: ["Color role", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											className: field$4,
											value: edit.config.tone,
											onChange: (e) => put("tone", e.target.value),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "paper",
													children: "Paper"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "brand",
													children: "Royal blue"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "ink",
													children: "Navy"
												})
											]
										})]
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-sm",
										children: ["Background", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											className: field$4,
											value: edit.config.treatment,
											onChange: (e) => put("treatment", e.target.value),
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "solid",
													children: "Solid"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "gradient",
													children: "Subtle gradient"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
													value: "image",
													children: "Image"
												})
											]
										})]
									}),
									edit.config.treatment === "image" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: field$4,
										"aria-label": "Background image",
										value: edit.config.backgroundImage,
										onChange: (e) => put("backgroundImage", e.target.value)
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block text-sm",
										children: ["Dropdown", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
											className: field$4,
											value: edit.config.dropdown,
											onChange: (e) => put("dropdown", e.target.value),
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "hover",
												children: "Hover and click"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "click",
												children: "Click only"
											})]
										})]
									})
								]
							})] }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
								open: true,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
									className: "font-semibold",
									children: "Elements"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "mt-3 space-y-2",
									children: (edit.kind === "header" ? HEADER_OPTION_FIELDS : FOOTER_OPTION_FIELDS).map((f) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center justify-between text-sm",
										children: [f.label, /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch$1, {
											"aria-label": f.label,
											checked: edit.config.options[f.key],
											onCheckedChange: (v) => put("options", {
												...edit.config.options,
												[f.key]: v
											})
										})]
									}, f.key))
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
								className: "font-semibold",
								children: "Content"
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "mt-3 space-y-3",
								children: [(edit.kind === "header" ? [
									"announcement",
									"ctaLabel",
									"ctaUrl"
								] : ["description", "html"]).map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-sm",
									children: [key, /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										"aria-label": key,
										className: field$4,
										value: edit.config[key],
										onChange: (e) => put(key, e.target.value)
									})]
								}, key)), edit.kind === "footer" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-sm",
									children: [
										"Copyright (supports ",
										"{year}",
										" and ",
										"{brand}",
										")",
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											"aria-label": "Copyright text",
											className: field$4,
											value: edit.config.options.footerCopyright,
											onChange: (e) => put("options", {
												...edit.config.options,
												footerCopyright: e.target.value
											})
										})
									]
								})]
							})] })
						]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
						className: "min-w-0 space-y-4",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap gap-2",
								children: [[
									"desktop",
									"tablet",
									"mobile"
								].map((d) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									variant: device === d ? "default" : "outline",
									onClick: () => setDevice(d),
									children: d
								}, d)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									variant: "outline",
									onClick: () => setPreview((p) => !p),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Eye, {}), preview ? "Close preview" : "Live preview"]
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-3 sm:grid-cols-2",
								children: [[
									"logoWidth",
									"logoHeight",
									"spacing"
								].map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-sm",
									children: [
										device,
										" ",
										key,
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											"aria-label": `${device} ${key}`,
											className: field$4,
											type: "number",
											value: edit.config[device][key],
											onChange: (e) => put(device, {
												...edit.config[device],
												[key]: Number(e.target.value)
											})
										})
									]
								}, key)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block text-sm",
									children: ["Alignment", /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("select", {
										"aria-label": "Logo alignment",
										className: field$4,
										value: edit.config[device].alignment,
										onChange: (e) => put(device, {
											...edit.config[device],
											alignment: e.target.value
										}),
										children: [
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "left",
												children: "Left"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "center",
												children: "Center"
											}),
											/* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
												value: "right",
												children: "Right"
											})
										]
									})]
								})]
							}),
							preview && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
								className: "flex justify-center overflow-hidden border border-border",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("iframe", {
									title: "Design live preview",
									src: "/?appearancePreview=1",
									onLoad: (e) => {
										if (edit.kind === "footer") setTimeout(() => e.currentTarget.contentDocument?.getElementById("site-footer")?.scrollIntoView(), 1500);
									},
									className: `h-[720px] bg-background ${device === "mobile" ? "w-[390px] max-w-full" : device === "tablet" ? "w-[768px] max-w-full" : "w-full"}`
								}, device)
							})
						]
					})]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "sticky bottom-4 z-40 ml-auto flex w-fit flex-wrap gap-2 rounded-lg border border-border bg-card p-3 shadow-card",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							disabled: busy,
							onClick: () => put("options", defaultAppearance(edit.kind).options),
							children: "Reset elements"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
							variant: "outline",
							disabled: busy,
							onClick: () => persist("draft"),
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, {}), "Save Draft"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							disabled: busy,
							onClick: () => persist("publish"),
							children: "Publish design"
						}),
						edit.id && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
							variant: "outline",
							disabled: busy,
							onClick: () => persist("unpublish"),
							children: "Unpublish"
						})
					]
				})
			] })
		]
	});
}
var field$3 = "w-full rounded-md border border-border bg-background px-2.5 py-1.5 text-sm text-foreground outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20";
/** WordPress-style menu builder: pick pages, categories or custom links and arrange them per location. */
function MenusPanel({ value, onChange, location }) {
	const menus = (0, import_react.useMemo)(() => parseMenus(value), [value]);
	const [locState, setLoc] = (0, import_react.useState)("primary");
	const loc = location ?? locState;
	const [custom, setCustom] = (0, import_react.useState)({
		label: "",
		url: ""
	});
	const { data: categories = [] } = useCategories();
	const { data: tree = [] } = useCategoryTree();
	const { data: pages = [] } = useQuery({
		queryKey: ["admin", "site-pages"],
		queryFn: async () => {
			const { data, error } = await supabase.from("site_pages").select("*").order("updated_at", { ascending: false });
			if (error) throw error;
			return data ?? [];
		}
	});
	const pageOptions = (0, import_react.useMemo)(() => {
		const list = pages.filter((p) => p.status !== "trash").map((p) => ({
			label: p.title,
			url: pagePath(p.slug),
			status: p.status
		}));
		STATIC_PAGE_SLUGS.forEach((s) => {
			if (!list.some((p) => p.url === `/${s}`)) list.push({
				label: STATIC_DEFAULTS[s].title,
				url: `/${s}`,
				status: "published"
			});
		});
		return list;
	}, [pages]);
	const items = menus[loc];
	const commit = (next) => onChange(JSON.stringify({
		...menus,
		[loc]: next
	}));
	const add = (link) => {
		if (!isSafeMenuUrl(link.url)) {
			toast.error("Use a site address starting with / or a full https:// link.");
			return;
		}
		commit([...items, {
			...link,
			id: menuId(),
			children: []
		}]);
	};
	const loadCurrent = () => {
		const next = loc === "primary" ? tree.slice(0, 7).map((c) => ({
			id: menuId(),
			label: c.name_np,
			url: `/category/${c.slug}`,
			mega: c.children.length > 0,
			children: c.children.map((x) => ({
				id: menuId(),
				label: x.name_np,
				url: `/category/${x.slug}`
			}))
		})) : DEFAULT_FOOTER_LINKS.map((l) => ({
			...l,
			id: menuId(),
			children: []
		}));
		const seen = new Set(items.map((i) => i.url));
		commit([...items, ...next.filter((n) => !seen.has(n.url))]);
		toast.success("Current website links added — edit them, then click Save Changes.");
	};
	const update = (i, patch) => commit(items.map((it, j) => j === i ? {
		...it,
		...patch
	} : it));
	const move = (list, i, d) => {
		const n = i + d;
		const a = list[i], b = list[n];
		if (a === void 0 || b === void 0) return list;
		const c = [...list];
		c[i] = b;
		c[n] = a;
		return c;
	};
	const moveTo = (list, from, to) => {
		if (from === to || to < 0 || to >= list.length) return list;
		const c = [...list];
		const [x] = c.splice(from, 1);
		if (x === void 0) return list;
		c.splice(to, 0, x);
		return c;
	};
	const [drag, setDrag] = (0, import_react.useState)(null);
	const [over, setOver] = (0, import_react.useState)(null);
	const dropTop = (to) => {
		if (drag && !drag.includes(":")) commit(moveTo(items, Number(drag), to));
		setDrag(null);
		setOver(null);
	};
	const dropSub = (pi, to) => {
		const parent = items[pi];
		if (parent && drag?.startsWith(`${pi}:`)) update(pi, { children: moveTo(parent.children, Number(drag.split(":")[1]), to) });
		setDrag(null);
		setOver(null);
	};
	const overRef = (0, import_react.useRef)(null);
	const touchDrag = (key) => {
		const sub = key.includes(":");
		const reset = () => {
			overRef.current = null;
			setDrag(null);
			setOver(null);
		};
		return {
			style: { touchAction: "none" },
			onPointerDown: (e) => {
				if (e.pointerType === "mouse") return;
				e.preventDefault();
				try {
					e.currentTarget.setPointerCapture(e.pointerId);
				} catch {}
				overRef.current = null;
				setDrag(key);
			},
			onPointerMove: (e) => {
				if (e.pointerType === "mouse") return;
				if (e.clientY < 90) window.scrollBy(0, -14);
				else if (e.clientY > window.innerHeight - 90) window.scrollBy(0, 14);
				const t = (document.elementFromPoint(e.clientX, e.clientY)?.closest(sub ? "[data-drop-sub]" : "[data-drop-top]"))?.getAttribute(sub ? "data-drop-sub" : "data-drop-top") ?? null;
				if (t && (!sub || t.startsWith(`${key.split(":")[0]}:`))) {
					overRef.current = t;
					setOver(t);
				}
			},
			onPointerUp: (e) => {
				if (e.pointerType === "mouse") return;
				const t = overRef.current;
				if (!t) return reset();
				if (sub) {
					const pi = Number(key.split(":")[0]);
					const parent = items[pi];
					if (parent) update(pi, { children: moveTo(parent.children, Number(key.split(":")[1]), Number(t.split(":")[1])) });
				} else commit(moveTo(items, Number(key), Number(t)));
				reset();
			},
			onPointerCancel: reset
		};
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-center justify-between gap-3",
			children: [!location && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "inline-flex rounded-lg bg-secondary p-1",
				role: "tablist",
				"aria-label": "Menu location",
				children: [["primary", "Header menu"], ["footer", "Footer menu"]].map(([k, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
					role: "tab",
					"aria-selected": loc === k,
					onClick: () => setLoc(k),
					className: `rounded-md px-4 py-1.5 text-sm font-semibold ${loc === k ? "bg-card text-primary shadow-xs" : "text-muted-foreground"}`,
					children: [
						l,
						" (",
						menus[k].length,
						")"
					]
				}, k))
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: items.length === 0 ? loc === "primary" ? "Empty — the header shows your categories automatically." : "Empty — the footer shows the standard links automatically." : "Shown in every header/footer design."
			})]
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "grid gap-5 lg:grid-cols-[280px_minmax(0,1fr)]",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("aside", {
				className: "space-y-4",
				children: [
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						open: true,
						className: "rounded-lg border border-border bg-card",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
							className: "cursor-pointer px-3 py-2 text-sm font-bold",
							children: "Pages"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "max-h-56 space-y-1 overflow-y-auto px-3 pb-3",
							children: pageOptions.map((p) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
									className: "min-w-0 truncate",
									children: [p.label, p.status !== "published" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
										className: "ml-1 text-xs text-muted-foreground",
										children: [
											"(",
											p.status,
											")"
										]
									})]
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									className: "h-7",
									"aria-label": `Add ${p.label}`,
									onClick: () => add({
										label: p.label,
										url: p.url
									}),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5" })
								})]
							}, p.url))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
						className: "rounded-lg border border-border bg-card",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
							className: "cursor-pointer px-3 py-2 text-sm font-bold",
							children: "Categories"
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "max-h-56 space-y-1 overflow-y-auto px-3 pb-3",
							children: categories.map((c) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("li", {
								className: "flex items-center justify-between gap-2 text-sm",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "min-w-0 truncate",
									children: c.name_np
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "sm",
									variant: "ghost",
									className: "h-7",
									"aria-label": `Add ${c.name_np}`,
									onClick: () => add({
										label: c.name_np,
										url: `/category/${c.slug}`
									}),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5" })
								})]
							}, c.id))
						})]
					}),
					/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "space-y-2 rounded-lg border border-border bg-card p-3",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-sm font-bold",
								children: "Custom Link"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field$3,
								placeholder: "Label",
								"aria-label": "Custom link label",
								value: custom.label,
								onChange: (e) => setCustom({
									...custom,
									label: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
								className: field$3,
								placeholder: "/latest or https://…",
								"aria-label": "Custom link address",
								value: custom.url,
								onChange: (e) => setCustom({
									...custom,
									url: e.target.value
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								className: "w-full",
								disabled: !custom.label.trim() || !custom.url.trim(),
								onClick: () => {
									add({
										label: custom.label.trim(),
										url: custom.url.trim()
									});
									setCustom({
										label: "",
										url: ""
									});
								},
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5" }), " Add to Menu"]
							})
						]
					})
				]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
				className: "space-y-2",
				children: [
					items.length === 0 && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "rounded-lg border border-dashed border-border p-10 text-center text-sm text-muted-foreground",
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", { children: loc === "primary" ? "The header currently shows your categories automatically." : "The footer currently shows the standard links automatically." }),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								className: "mt-3",
								onClick: loadCurrent,
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-3.5 w-3.5" }), " Load current website links to edit"]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "mt-2 text-xs",
								children: "Or add pages, categories or links from the left."
							})
						]
					}),
					items.map((it, i) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						"data-drop-top": i,
						onDragOver: (e) => {
							if (drag && !drag.includes(":")) {
								e.preventDefault();
								setOver(String(i));
							}
						},
						onDrop: (e) => {
							if (drag && !drag.includes(":")) {
								e.preventDefault();
								dropTop(i);
							}
						},
						className: `rounded-lg border bg-card p-3 transition-all ${over === String(i) && drag !== String(i) ? "border-accent ring-2 ring-accent/30" : "border-border"} ${drag === String(i) ? "opacity-40" : ""}`,
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center gap-2",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									draggable: true,
									title: "Drag to reorder",
									"aria-hidden": true,
									...touchDrag(String(i)),
									onDragStart: (e) => {
										setDrag(String(i));
										e.dataTransfer.effectAllowed = "move";
									},
									onDragEnd: () => {
										setDrag(null);
										setOver(null);
									},
									className: "cursor-grab p-1 text-muted-foreground active:cursor-grabbing",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripVertical, { className: "h-5 w-5" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "w-5 text-center text-xs font-bold text-muted-foreground",
									children: i + 1
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: `${field$3} min-w-[9rem] w-40 flex-1 font-semibold`,
									"aria-label": "Menu label",
									value: it.label,
									onChange: (e) => update(i, { label: e.target.value })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									className: `${field$3} min-w-[9rem] w-48 flex-1`,
									"aria-label": "Menu address",
									value: it.url,
									onChange: (e) => update(i, { url: e.target.value })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-1 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: it.enabled !== false,
										onChange: (e) => update(i, { enabled: e.target.checked })
									}), "Enabled"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-1 text-xs",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										type: "checkbox",
										checked: it.newTab === true,
										onChange: (e) => update(i, { newTab: e.target.checked })
									}), "New tab"]
								}),
								loc === "primary" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									size: "sm",
									variant: it.mega ? "default" : "outline",
									onClick: () => update(i, { mega: !it.mega }),
									title: "Show sub-items as a large mega menu",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(LayoutGrid, { className: "h-3.5 w-3.5" }),
										" ",
										it.mega ? "Mega" : "Normal"
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": "Move up",
									onClick: () => commit(move(items, i, -1)),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "h-4 w-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": "Move down",
									onClick: () => commit(move(items, i, 1)),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowDown, { className: "h-4 w-4" })
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
									size: "icon",
									variant: "ghost",
									"aria-label": "Remove",
									className: "text-destructive",
									onClick: () => commit(items.filter((_, j) => j !== i)),
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
								})
							]
						}), loc === "primary" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "mt-2 space-y-2 border-l-2 border-border pl-3",
							children: [it.children.map((c, ci) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								"data-drop-sub": `${i}:${ci}`,
								onDragOver: (e) => {
									if (drag?.startsWith(`${i}:`)) {
										e.preventDefault();
										e.stopPropagation();
										setOver(`${i}:${ci}`);
									}
								},
								onDrop: (e) => {
									if (drag?.startsWith(`${i}:`)) {
										e.preventDefault();
										e.stopPropagation();
										dropSub(i, ci);
									}
								},
								className: `flex flex-wrap items-center gap-2 rounded-md ${over === `${i}:${ci}` && drag !== `${i}:${ci}` ? "ring-2 ring-accent/30" : ""} ${drag === `${i}:${ci}` ? "opacity-40" : ""}`,
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										draggable: true,
										title: "Drag to reorder",
										"aria-hidden": true,
										...touchDrag(`${i}:${ci}`),
										onDragStart: (e) => {
											e.stopPropagation();
											setDrag(`${i}:${ci}`);
											e.dataTransfer.effectAllowed = "move";
										},
										onDragEnd: () => {
											setDrag(null);
											setOver(null);
										},
										className: "cursor-grab text-muted-foreground active:cursor-grabbing",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(GripVertical, { className: "h-4 w-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(CornerDownRight, { className: "h-4 w-4 text-muted-foreground" }),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: `${field$3} min-w-[8rem] w-36 flex-1`,
										"aria-label": "Sub-item label",
										value: c.label,
										onChange: (e) => update(i, { children: it.children.map((x, k) => k === ci ? {
											...x,
											label: e.target.value
										} : x) })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: `${field$3} min-w-[8rem] w-44 flex-1`,
										"aria-label": "Sub-item address",
										value: c.url,
										onChange: (e) => update(i, { children: it.children.map((x, k) => k === ci ? {
											...x,
											url: e.target.value
										} : x) })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										"aria-label": "Move sub-item up",
										onClick: () => update(i, { children: move(it.children, ci, -1) }),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ArrowUp, { className: "h-4 w-4" })
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										size: "icon",
										variant: "ghost",
										"aria-label": "Remove sub-item",
										className: "text-destructive",
										onClick: () => update(i, { children: it.children.filter((_, k) => k !== ci) }),
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" })
									})
								]
							}, c.id)), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
								size: "sm",
								variant: "ghost",
								onClick: () => update(i, { children: [...it.children, {
									id: menuId(),
									label: "New item",
									url: "/"
								}] }),
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-3.5 w-3.5" }), " Add sub-item"]
							})]
						})]
					}, it.id)),
					/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: "Click Save Changes below to apply. Menus stay the same when you switch header or footer designs."
					})
				]
			})]
		})]
	});
}
var field$2 = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground";
function MenuLibrary({ value, onChange }) {
	const catalogue = parseMenuCatalogue(value);
	const [selected, setSelected] = (0, import_react.useState)("primary");
	const menu = catalogue.menus.find((m) => m.id === selected) ?? catalogue.menus[0];
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "flex flex-wrap items-end gap-3",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "min-w-40 flex-1 text-sm",
				children: ["Menu", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
					"aria-label": "Select navigation menu",
					className: field$2,
					value: menu?.id ?? "",
					onChange: (e) => setSelected(e.target.value),
					children: catalogue.menus.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
						value: m.id,
						children: m.name
					}, m.id))
				})]
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
				onClick: () => {
					const id = menuId();
					onChange(JSON.stringify({
						...catalogue,
						menus: [...catalogue.menus, {
							id,
							name: "New menu",
							items: []
						}]
					}));
					setSelected(id);
				},
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, {}), "Create menu"]
			})]
		}), menu && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
				className: "block text-sm",
				children: ["Menu name", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
					"aria-label": "Menu name",
					className: field$2,
					value: menu.name,
					onChange: (e) => onChange(JSON.stringify({
						...catalogue,
						menus: catalogue.menus.map((m) => m.id === menu.id ? {
							...m,
							name: e.target.value
						} : m)
					}))
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid gap-3 sm:grid-cols-2",
				children: ["primary", "footer"].map((key) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
					className: "text-sm",
					children: [
						"Default ",
						key === "primary" ? "header" : "footer",
						" menu",
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							className: field$2,
							value: catalogue[key],
							onChange: (e) => onChange(JSON.stringify({
								...catalogue,
								[key]: e.target.value
							})),
							children: catalogue.menus.map((m) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: m.id,
								children: m.name
							}, m.id))
						})
					]
				}, key))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenusPanel, {
				location: "primary",
				value: JSON.stringify({
					primary: menu.items,
					footer: []
				}),
				onChange: (raw) => onChange(JSON.stringify({
					...catalogue,
					menus: catalogue.menus.map((m) => m.id === menu.id ? {
						...m,
						items: parseMenus(raw).primary
					} : m)
				}))
			}, menu.id)
		] })]
	});
}
/** Footer social links must be absolute https addresses without embedded credentials. */
function isSafeSocialUrl(value) {
	try {
		const u = new URL(value.trim());
		return u.protocol === "https:" && !u.username && !u.password && u.hostname.includes(".");
	} catch {
		return false;
	}
}
var field$1 = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:opacity-50";
/**
* Footer social links and copyright, edited next to the site pages.
* Writes the same settings the footer designs already read, so there is one source of truth.
*/
var FooterDetailsPanel = () => {
	const { data: settings = {} } = useSiteSettings();
	const save = useSaveSettings();
	const [open, setOpen] = (0, import_react.useState)(true);
	const [links, setLinks] = (0, import_react.useState)({});
	const [copyright, setCopyright] = (0, import_react.useState)("");
	const initial = (0, import_react.useMemo)(() => {
		const l = {};
		for (const s of SOCIAL_KEYS) l[s.key] = settings[s.key] ?? "";
		return {
			links: l,
			copyright: parseLayoutOptions(settings[LAYOUT_OPTIONS_KEY]).footerCopyright
		};
	}, [settings]);
	(0, import_react.useEffect)(() => {
		setLinks(initial.links);
		setCopyright(initial.copyright);
	}, [initial]);
	const preview = resolveBrand({
		...settings,
		...links
	});
	const year = (/* @__PURE__ */ new Date()).getFullYear();
	const copyrightPreview = copyrightText(copyright.trim(), year, preview.name) || `© ${year} ${preview.name}। सर्वाधिकार सुरक्षित।`;
	const dirty = copyright !== initial.copyright || SOCIAL_KEYS.some((s) => (links[s.key] ?? "") !== (initial.links[s.key] ?? ""));
	const submit = () => {
		for (const s of SOCIAL_KEYS) {
			const v = (links[s.key] ?? "").trim();
			if (v && v !== "-" && !isSafeSocialUrl(v)) {
				toast.error(`${s.name}: enter a full https:// address.`);
				return;
			}
		}
		if (copyright.length > 500) {
			toast.error("Copyright text must be 500 characters or fewer.");
			return;
		}
		const values = {};
		for (const s of SOCIAL_KEYS) if ((links[s.key] ?? "") !== (initial.links[s.key] ?? "")) values[s.key] = (links[s.key] ?? "").trim();
		if (copyright !== initial.copyright) values[LAYOUT_OPTIONS_KEY] = JSON.stringify({
			...parseLayoutOptions(settings[LAYOUT_OPTIONS_KEY]),
			footerCopyright: copyright.trim()
		});
		save.mutate(values, {
			onSuccess: () => toast.success("Footer details saved and live on the website."),
			onError: (e) => toast.error(e.message)
		});
	};
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
		className: "ok-surface rounded-lg border border-border",
		"aria-labelledby": "footer-details-title",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
			type: "button",
			onClick: () => setOpen((o) => !o),
			"aria-expanded": open,
			className: "flex w-full items-center justify-between gap-3 px-4 py-3 text-left",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				id: "footer-details-title",
				className: "block text-base font-bold text-foreground",
				children: "Footer details"
			}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
				className: "block text-xs text-muted-foreground",
				children: "Social links and copyright line shown in every footer design."
			})] }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChevronDown, { className: `h-4 w-4 shrink-0 text-muted-foreground transition-transform ${open ? "rotate-180" : ""}` })]
		}), open && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
			className: "space-y-5 border-t border-border px-4 py-4",
			children: [
				/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid gap-4 md:grid-cols-2",
					children: SOCIAL_KEYS.map((s) => {
						const raw = links[s.key] ?? "";
						const hidden = raw === "-";
						const fallback = resolveBrand({}).socials.find((x) => x.name === s.name)?.url ?? "";
						return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-1.5",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex items-center justify-between gap-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
										htmlFor: `social-${s.key}`,
										className: "text-sm font-semibold text-foreground",
										children: s.name
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-2 text-xs text-muted-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: !hidden,
											onChange: (e) => setLinks((l) => ({
												...l,
												[s.key]: e.target.checked ? "" : "-"
											})),
											"aria-label": `Show ${s.name} in footer`
										}), "Show"]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
									id: `social-${s.key}`,
									className: field$1,
									disabled: hidden,
									value: hidden ? "" : raw,
									placeholder: fallback || "https://",
									onChange: (e) => setLinks((l) => ({
										...l,
										[s.key]: e.target.value
									}))
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
									className: "block text-xs text-muted-foreground",
									children: hidden ? "Hidden from the footer." : raw.trim() ? "Custom link." : fallback ? "Blank uses the default link shown." : "Blank hides this network."
								})
							]
						}, s.key);
					})
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-1.5",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("label", {
							htmlFor: "footer-copyright",
							className: "text-sm font-semibold text-foreground",
							children: "Copyright text"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
							id: "footer-copyright",
							className: field$1,
							maxLength: 500,
							value: copyright,
							placeholder: "© {year} {brand}। सर्वाधिकार सुरक्षित।",
							onChange: (e) => setCopyright(e.target.value)
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "block text-xs text-muted-foreground",
							children: [
								"Use ",
								"{year}",
								" for the current year and ",
								"{brand}",
								" for the site name. Blank uses the default line."
							]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
							className: "rounded-md bg-secondary px-3 py-2 text-sm text-foreground",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "text-xs font-semibold text-muted-foreground",
								children: "Preview: "
							}), copyrightPreview]
						})
					]
				}),
				/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "flex flex-wrap items-center justify-end gap-2",
					children: [dirty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "outline",
						onClick: () => {
							setLinks(initial.links);
							setCopyright(initial.copyright);
						},
						children: "Discard"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
						onClick: submit,
						disabled: !dirty || save.isPending,
						children: [save.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-4 w-4" }), " Save footer details"]
					})]
				})
			]
		})]
	});
};
var field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20";
var EMPTY_SETTINGS = {};
var TABS = [
	{
		id: "general",
		label: "General",
		icon: Building2
	},
	{
		id: "media",
		label: "Logo & Images",
		icon: Image
	},
	{
		id: "social",
		label: "Social Media",
		icon: Share2
	},
	{
		id: "layout",
		label: "Header, Footer & Menus",
		icon: LayoutTemplate
	},
	{
		id: "google",
		label: "Integrations",
		icon: Plug
	},
	{
		id: "fonts",
		label: "Fonts",
		icon: Type
	},
	{
		id: "prefs",
		label: "Preferences",
		icon: Pin
	}
];
var MEDIA = [
	{
		key: "brand_logo",
		label: "Header Logo",
		hint: "Square PNG, at least 256 × 256 px"
	},
	{
		key: "brand_footer_logo",
		label: "Footer Logo",
		hint: "Leave blank to use the header logo."
	},
	{
		key: "brand_favicon",
		label: "Favicon",
		hint: "Browser tab icon, 64 × 64 px PNG"
	},
	{
		key: "brand_placeholder",
		label: "Default Post Image",
		hint: "Used for posts without an image; 16:9 ratio."
	},
	{
		key: "brand_og_image",
		label: "Social Share Image",
		hint: "Default Facebook/X share image, 1200 × 630 px"
	}
];
/** Uploads into the private branding folder and returns a long-lived link. */
async function uploadSiteAsset(file, key) {
	if (!file.type.startsWith("image/")) throw new Error("Upload an image file only.");
	if (file.size > 5242880) throw new Error("File must be no larger than 5 MB.");
	const path = `${key}/${Date.now()}.${file.name.split(".").pop() || "png"}`;
	const { error } = await supabase.storage.from("site-assets").upload(path, file, {
		upsert: true,
		contentType: file.type
	});
	if (error) throw error;
	const { data, error: e2 } = await supabase.storage.from("site-assets").createSignedUrl(path, 31536e4);
	if (e2 || !data) throw e2 ?? /* @__PURE__ */ new Error("Unable to create the file URL.");
	return data.signedUrl;
}
var Field = ({ label, hint, children }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
	className: "block space-y-1.5",
	children: [
		/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "text-sm font-semibold text-foreground",
			children: label
		}),
		children,
		hint && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
			className: "block text-xs text-muted-foreground",
			children: hint
		})
	]
});
var Switch = ({ on, onChange, label }) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
	type: "button",
	role: "switch",
	"aria-checked": on,
	"aria-label": label,
	onClick: () => onChange(!on),
	className: `relative h-7 w-12 shrink-0 rounded-full transition-colors ${on ? "bg-accent" : "bg-muted"}`,
	children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: `absolute left-1 top-1 h-5 w-5 rounded-full bg-background shadow-sm transition-transform ${on ? "translate-x-5" : ""}` })
});
var AdminSettings = () => {
	const { sticky, setSticky } = useStickyMenu();
	const { isAdmin, can, loading: authLoading } = useAuth();
	const { data: settings = EMPTY_SETTINGS, isLoading } = useSiteSettings();
	const save = useSaveSettings();
	const [tab, setTab] = (0, import_react.useState)("general");
	const [form, setForm] = (0, import_react.useState)({});
	const [uploading, setUploading] = (0, import_react.useState)(null);
	const [part, setPart] = (0, import_react.useState)("header");
	const [preview, setPreview] = (0, import_react.useState)(null);
	(0, import_react.useEffect)(() => setForm(settings), [settings]);
	const set = (k, v) => setForm((f) => ({
		...f,
		[k]: v
	}));
	const brand = resolveBrand(form);
	parseLayoutOptions(form[LAYOUT_OPTIONS_KEY]);
	const dirty = Object.keys({
		...settings,
		...form
	}).some((k) => (form[k] ?? "") !== (settings[k] ?? ""));
	const changes = Object.keys({
		...settings,
		...form
	}).filter((k) => (form[k] ?? "") !== (settings[k] ?? "")).length;
	const submit = () => save.mutate(Object.fromEntries(Object.entries(form).filter(([key, value]) => value !== settings[key])), {
		onSuccess: () => toast.success("Settings saved and applied to the website."),
		onError: (e) => toast.error(e.message)
	});
	(0, import_react.useEffect)(() => {
		const onKey = (e) => {
			if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "s") {
				e.preventDefault();
				if (dirty && !save.isPending) submit();
			}
		};
		const onLeave = (e) => {
			if (dirty) e.preventDefault();
		};
		window.addEventListener("keydown", onKey);
		window.addEventListener("beforeunload", onLeave);
		return () => {
			window.removeEventListener("keydown", onKey);
			window.removeEventListener("beforeunload", onLeave);
		};
	});
	const onUpload = async (key, file) => {
		if (!file) return;
		setUploading(key);
		try {
			set(key, await uploadSiteAsset(file, key));
			toast.success("Image uploaded. Save Changes to apply it.");
		} catch (e) {
			toast.error(e.message);
		} finally {
			setUploading(null);
		}
	};
	if (!authLoading && !isAdmin && !can("settings.manage")) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "ok-surface mx-auto max-w-md p-10 text-center",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
			className: "text-xl font-bold text-foreground",
			children: "Settings are for administrators"
		}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
			className: "mt-2 text-sm text-muted-foreground",
			children: "Your role can't change website settings. Ask an Admin if you need access."
		})]
	});
	if (isLoading) return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-4 p-6",
		role: "status",
		"aria-label": "Loading",
		children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-8 w-48 animate-pulse rounded-sm bg-muted" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-64 animate-pulse rounded-lg bg-muted" })]
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6 pb-24",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h1", {
					className: "text-2xl font-extrabold text-foreground",
					children: "Settings"
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "mt-1 text-sm text-muted-foreground",
					children: "Manage site identity, images, social links and Google integrations."
				})] })
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-[220px_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("nav", {
					className: "flex gap-1 overflow-x-auto lg:flex-col",
					"aria-label": "Settings sections",
					children: TABS.map((t) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
						onClick: () => setTab(t.id),
						className: `flex shrink-0 items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm font-semibold transition-colors ${tab === t.id ? "bg-accent/10 text-accent" : "text-muted-foreground hover:bg-secondary hover:text-foreground"}`,
						children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(t.icon, { className: "h-4 w-4" }),
							" ",
							t.label
						]
					}, t.id))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "ok-surface min-w-0 space-y-5 p-5 sm:p-6",
					children: [
						tab === "general" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Site Title",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: field,
										value: form["brand_name"] ?? "",
										placeholder: brand.name,
										onChange: (e) => set("brand_name", e.target.value)
									})
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
									label: "Full Name / Tagline",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: field,
										value: form["brand_full_name"] ?? "",
										placeholder: brand.fullName,
										onChange: (e) => set("brand_full_name", e.target.value)
									})
								})]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
								label: "Description",
								hint: "Shown in search and social previews; aim for 160 characters or fewer.",
								children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
									rows: 3,
									className: field,
									value: form["brand_description"] ?? "",
									placeholder: brand.description,
									onChange: (e) => set("brand_description", e.target.value)
								})
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "grid gap-4 sm:grid-cols-2",
								children: [
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Phone",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: field,
											value: form["brand_phone"] ?? "",
											placeholder: brand.phone,
											onChange: (e) => set("brand_phone", e.target.value)
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Email",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "email",
											className: field,
											value: form["brand_email"] ?? "",
											placeholder: "info@example.com",
											onChange: (e) => set("brand_email", e.target.value)
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Website",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: field,
											value: form["brand_website"] ?? "",
											placeholder: brand.website,
											onChange: (e) => set("brand_website", e.target.value)
										})
									}),
									/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Address",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: field,
											value: form["brand_address"] ?? "",
											placeholder: "Kathmandu, Nepal",
											onChange: (e) => set("brand_address", e.target.value)
										})
									})
								]
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
								className: "text-xs text-muted-foreground",
								children: "Blank fields use the current default details."
							})
						] }),
						tab === "media" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "grid gap-4 sm:grid-cols-2",
							children: MEDIA.map((m) => {
								const current = {
									brand_logo: brand.logo,
									brand_footer_logo: brand.footerLogo,
									brand_favicon: brand.favicon,
									brand_placeholder: brand.placeholder,
									brand_og_image: brand.ogImage
								}[m.key];
								return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "rounded-lg border border-border p-4",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-sm font-semibold text-foreground",
											children: m.label
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
											className: "text-xs text-muted-foreground",
											children: m.hint
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "mt-3 h-32 overflow-hidden rounded-md bg-secondary",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												src: current,
												alt: "",
												className: "h-full w-full object-contain p-3"
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "mt-3 flex gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
												className: "inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:bg-secondary",
												children: [
													uploading === m.key ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }),
													" Replace",
													/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
														type: "file",
														accept: "image/*",
														className: "sr-only",
														onChange: (e) => onUpload(m.key, e.target.files?.[0])
													})
												]
											}), form[m.key] && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
												onClick: () => set(m.key, ""),
												className: "rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary",
												children: "Restore Default"
											})]
										})
									]
								}, m.key);
							})
						}),
						tab === "social" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FooterDetailsPanel, {}),
						tab === "google" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "space-y-6",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "space-y-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center justify-between gap-3",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
											className: "flex items-center gap-2 font-bold text-foreground",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "h-4 w-4 text-accent" }), " Google Analytics (GA4)"]
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
											label: "Google Analytics",
											on: form["ga_enabled"] === "true",
											onChange: (v) => set("ga_enabled", String(v))
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Measurement ID",
										hint: "Find this in Analytics → Admin → Data streams, e.g. G-AB12CD34EF.",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: field,
											value: form["ga_id"] ?? "",
											placeholder: "G-XXXXXXXXXX",
											onChange: (e) => set("ga_id", e.target.value.trim())
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "space-y-3 border-t border-border pt-5",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
										className: "flex items-center gap-2 font-bold text-foreground",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Search, { className: "h-4 w-4 text-accent" }), " Google Search Console"]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
										label: "Verification code",
										hint: "Paste the HTML tag content value or full verification meta tag from Search Console.",
										children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											className: field,
											value: form["gsc_verification"] ?? "",
											placeholder: "<meta name=\"google-site-verification\" content=\"…\">",
											onChange: (e) => set("gsc_verification", e.target.value)
										})
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("section", {
									className: "space-y-3 border-t border-border pt-5",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-3",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
												className: "flex items-center gap-2 font-bold text-foreground",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plug, { className: "h-4 w-4 text-accent" }), " Google AdSense"]
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
												label: "Google AdSense",
												on: form["adsense_enabled"] === "true",
												onChange: (v) => set("adsense_enabled", String(v))
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
											label: "Publisher ID",
											hint: "Find this in AdSense → Account, e.g. ca-pub-1234567890123456.",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
												className: field,
												value: form["adsense_client"] ?? "",
												placeholder: "ca-pub-XXXXXXXXXXXXXXXX",
												onChange: (e) => set("adsense_client", e.target.value.trim())
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("details", {
											className: "rounded-lg border border-border p-3",
											children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("summary", {
													className: "cursor-pointer text-sm font-semibold",
													children: "Ad Unit IDs by Placement"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
													className: "mt-2 text-xs text-muted-foreground",
													children: "AdSense appears only in placements without a custom ad."
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
													className: "mt-3 grid gap-3 sm:grid-cols-2",
													children: AD_SLOTS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Field, {
														label: s.label,
														children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
															className: field,
															value: form[adsenseSlotKey(s.key)] ?? "",
															placeholder: "1234567890",
															onChange: (e) => set(adsenseSlotKey(s.key), e.target.value.trim())
														})
													}, s.key))
												})
											]
										})
									]
								})
							]
						}),
						tab === "layout" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AppearanceManager, {
							menus: form["site_menus"] ?? "",
							menuEditor: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(MenuLibrary, {
								value: form["site_menus"] ?? "",
								onChange: (v) => set("site_menus", v)
							})
						}),
						tab === "fonts" && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(FontsPanel, {
							value: form["custom_fonts"] ?? "",
							onChange: (v) => set("custom_fonts", v)
						}),
						tab === "prefs" && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex items-center gap-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0 flex-1",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "font-semibold text-foreground",
									children: "Sticky Navigation"
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
									className: "text-sm text-muted-foreground",
									children: "Keep the main navigation at the top while scrolling."
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
								label: "Sticky Navigation",
								on: sticky,
								onChange: setSticky
							})]
						})
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "fixed bottom-4 right-4 z-40 flex justify-end",
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: `flex items-center gap-3 rounded-xl border bg-card/95 px-4 py-3 shadow-lg backdrop-blur ${dirty ? "border-accent" : "border-border"}`,
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: `hidden text-sm sm:inline ${dirty ? "font-semibold text-foreground" : "text-muted-foreground"}`,
							children: [dirty ? `${changes} unsaved change${changes > 1 ? "s" : ""}` : "All changes saved", dirty && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
								className: "ml-2 hidden text-xs font-normal text-muted-foreground lg:inline",
								children: "Ctrl+S"
							})]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: () => setForm(settings),
							disabled: !dirty || save.isPending,
							className: "inline-flex items-center gap-2 rounded-lg border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary disabled:opacity-40",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(RotateCcw, { className: "h-4 w-4" }), " Cancel"]
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
							type: "button",
							onClick: submit,
							disabled: !dirty || save.isPending,
							className: "inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-bold text-accent-foreground hover:bg-accent/90 disabled:opacity-40",
							children: [save.isPending ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Save, { className: "h-4 w-4" }), " Save Changes"]
						})
					]
				})
			})
		]
	});
};
var SplitComponent = AdminSettings;
//#endregion
export { SplitComponent as component };
