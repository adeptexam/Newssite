import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { a as removeAdImage, c as useAllAds, l as useDeleteAd, n as SLOT_INFO, o as slotOffKey, s as uploadAdImage, t as AD_SLOTS, u as useSaveAd } from "./usePromoSlots-CsODWja2.mjs";
import { a as useSiteSettings, i as useSaveSettings } from "./useSettings-CJ7-iXKS.mjs";
import { $ as Power, A as Tablet, Bt as Image, C as Trash2, Dn as ChartColumn, Dt as LoaderCircle, R as Smartphone, at as Pencil, bt as Megaphone, et as Plus, m as Upload, pt as Monitor, un as Download } from "../_libs/lucide-react.mjs";
import { t as Button } from "./button-WzBdf3Qo.mjs";
import { o as useAuth } from "./useAuth-aZMc60ul.mjs";
import { a as DialogHeader, c as DialogTitle, n as DialogContent, r as DialogDescription, t as Dialog } from "./dialog-B02hUz8C.mjs";
import { n as confirmDialog } from "./ConfirmDialog-D3bylMCP.mjs";
import { n as adminNumber } from "./adminLanguage-C41suL37.mjs";
import { t as toast } from "./use-toast-CSP3DBnY.mjs";
import { t as Switch } from "./switch-BLmSq2t7.mjs";
import { a as SheetTitle, i as SheetHeader, n as SheetContent, r as SheetDescription, t as Sheet } from "./sheet-B6KxOgj9.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ads-TNd5yubC.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var AD_STATUS_LABEL = {
	active: "Active",
	scheduled: "Scheduled",
	expired: "Expired",
	inactive: "Inactive"
};
function adStatus(ad, now = /* @__PURE__ */ new Date()) {
	if (ad.ends_at && new Date(ad.ends_at) < now) return "expired";
	if (!ad.is_active) return "inactive";
	if (ad.starts_at && new Date(ad.starts_at) > now) return "scheduled";
	return "active";
}
/** When the ad ran: start (schedule or creation) to end (schedule end, last change if switched off, or now). */
function runPeriod(ad, now = /* @__PURE__ */ new Date()) {
	const start = new Date(ad.starts_at ?? ad.created_at);
	const status = adStatus(ad, now);
	const ongoing = status === "active" && !ad.ends_at;
	const end = ad.ends_at ? new Date(Math.min(+new Date(ad.ends_at), +now)) : status === "inactive" && ad.updated_at ? new Date(ad.updated_at) : now;
	const days = Math.max(1, Math.ceil((+end - +start) / 864e5));
	return {
		start,
		end,
		days: status === "scheduled" ? 0 : days,
		ongoing
	};
}
var RANGES = [
	{
		days: 7,
		label: "7 Days"
	},
	{
		days: 30,
		label: "30 Days"
	},
	{
		days: 90,
		label: "90 Days"
	},
	{
		days: 0,
		label: "All"
	}
];
var fmtDate = (d) => d.toLocaleDateString("en-GB", {
	year: "numeric",
	month: "short",
	day: "numeric"
});
var n = (v) => adminNumber(v.toLocaleString("en-IN"));
var pct = (a, b) => b ? (a / b * 100).toFixed(2) : "0.00";
var AdSlotReport = ({ slot, label, ads, open, onOpenChange, inline = false }) => {
	const [days, setDays] = (0, import_react.useState)(30);
	const { data: events = [], isLoading, error } = useQuery({
		queryKey: [
			"ad-slot-report",
			slot,
			days
		],
		enabled: open,
		queryFn: async () => {
			const events = [];
			for (let offset = 0;; offset += 1e3) {
				let q = supabase.from("ad_events").select("ad_id,kind,device,created_at").eq("slot", slot).order("created_at", { ascending: false }).order("id").range(offset, offset + 999);
				if (days) q = q.gte("created_at", (/* @__PURE__ */ new Date(Date.now() - days * 864e5)).toISOString());
				const { data, error } = await q;
				if (error) throw error;
				events.push(...data ?? []);
				if (!data || data.length < 1e3) break;
			}
			return events;
		}
	});
	const rows = (0, import_react.useMemo)(() => {
		const now = /* @__PURE__ */ new Date();
		return ads.map((ad) => {
			const ev = events.filter((e) => e.ad_id === ad.id);
			const views = ev.filter((e) => e.kind === "impression").length;
			const clicks = ev.filter((e) => e.kind === "click").length;
			const dev = {
				mobile: 0,
				tablet: 0,
				desktop: 0
			};
			ev.forEach((e) => {
				if (e.kind === "impression") dev[e.device] = (dev[e.device] ?? 0) + 1;
			});
			return {
				ad,
				status: adStatus(ad, now),
				period: runPeriod(ad, now),
				views,
				clicks,
				dev
			};
		}).sort((a, b) => (a.status === "active" ? 0 : 1) - (b.status === "active" ? 0 : 1) || +new Date(b.ad.created_at) - +new Date(a.ad.created_at));
	}, [ads, events]);
	const total = rows.reduce((t, r) => ({
		v: t.v + r.views,
		c: t.c + r.clicks,
		m: t.m + (r.dev["mobile"] ?? 0),
		tb: t.tb + (r.dev["tablet"] ?? 0),
		d: t.d + (r.dev["desktop"] ?? 0)
	}), {
		v: 0,
		c: 0,
		m: 0,
		tb: 0,
		d: 0
	});
	const daily = (0, import_react.useMemo)(() => {
		const span = days || 30;
		const map = /* @__PURE__ */ new Map();
		events.forEach((e) => e.kind === "impression" && map.set(e.created_at.slice(0, 10), (map.get(e.created_at.slice(0, 10)) ?? 0) + 1));
		return Array.from({ length: span }, (_, i) => {
			const d = (/* @__PURE__ */ new Date(Date.now() - (span - 1 - i) * 864e5)).toISOString().slice(0, 10);
			return {
				d,
				v: map.get(d) ?? 0
			};
		});
	}, [events, days]);
	const max = Math.max(1, ...daily.map((x) => x.v));
	const exportCsv = () => {
		const csv = [[
			"Ad",
			"Status",
			"Start",
			"End",
			"Days",
			"Views",
			"Clicks",
			"CTR %",
			"Mobile",
			"Tablet",
			"Desktop"
		], ...rows.map((r) => [
			r.ad.name,
			r.status,
			r.period.start.toISOString().slice(0, 10),
			r.period.end.toISOString().slice(0, 10),
			r.period.days,
			r.views,
			r.clicks,
			pct(r.clicks, r.views),
			r.dev["mobile"],
			r.dev["tablet"],
			r.dev["desktop"]
		])].map((l) => l.map((c) => `"${String(c).replace(/"/g, "\"\"")}"`).join(",")).join("\n");
		const a = document.createElement("a");
		a.href = URL.createObjectURL(new Blob(["﻿" + csv], { type: "text/csv;charset=utf-8" }));
		a.download = `ad-report-${slot}-${(/* @__PURE__ */ new Date()).toISOString().slice(0, 10)}.csv`;
		a.click();
		URL.revokeObjectURL(a.href);
	};
	const content = /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-5",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h2", {
				className: "text-lg font-bold",
				children: [label, " — History & Reports"]
			}),
			error && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				role: "alert",
				className: "text-destructive",
				children: "Statistics could not be loaded. Try again."
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-center justify-between gap-2",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "flex gap-1 rounded-lg bg-secondary p-1",
					children: RANGES.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
						variant: "ghost",
						onClick: () => setDays(r.days),
						className: `rounded-md px-3 py-1.5 text-xs font-semibold ${days === r.days ? "bg-card text-accent shadow-xs" : "text-muted-foreground"}`,
						children: r.label
					}, r.days))
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: exportCsv,
					disabled: isLoading || !rows.length,
					className: "inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:bg-secondary disabled:opacity-40",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Download, { className: "h-4 w-4" }), " Export CSV"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "grid grid-cols-2 gap-3 sm:grid-cols-4",
				children: [
					{
						k: "Total Impressions",
						v: n(total.v)
					},
					{
						k: "Total Clicks",
						v: n(total.c)
					},
					{
						k: "CTR",
						v: `${adminNumber(pct(total.c, total.v))}%`
					},
					{
						k: "Ad Count",
						v: n(rows.length)
					}
				].map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-b border-border p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs text-muted-foreground",
						children: s.k
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mt-1 text-xl font-extrabold text-foreground",
						children: s.v
					})]
				}, s.k))
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-3 lg:grid-cols-[1fr_260px]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "border-b border-border p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "mb-2 text-xs font-semibold text-muted-foreground",
						children: "Daily Impressions"
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "flex h-28 items-end gap-0.5",
						children: daily.map((x) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							title: `${x.d}: ${x.v}`,
							className: "flex-1 rounded-t bg-accent/70",
							style: { height: `${Math.max(2, x.v / max * 100)}%` }
						}, x.d))
					})]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "space-y-2 border-b border-border p-3",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
						className: "text-xs font-semibold text-muted-foreground",
						children: "Impressions by Device"
					}), [
						{
							k: "Mobile",
							v: total.m,
							I: Smartphone
						},
						{
							k: "Tablet",
							v: total.tb,
							I: Tablet
						},
						{
							k: "Desktop",
							v: total.d,
							I: Monitor
						}
					].map(({ k, v, I }) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
						className: "flex items-center justify-between text-sm",
						children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "flex items-center gap-1.5",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(I, { className: "h-3.5 w-3.5" }), k]
						}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
							className: "font-semibold",
							children: [adminNumber(pct(v, total.v)), "%"]
						})]
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
						className: "mt-1 h-1.5 rounded-full bg-secondary",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
							className: "h-full rounded-full bg-accent",
							style: { width: `${total.v ? v / total.v * 100 : 0}%` }
						})
					})] }, k))]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
				className: "overflow-x-auto rounded-lg border border-border",
				children: isLoading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
					className: "grid place-items-center p-8",
					children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-5 w-5 animate-spin text-accent" })
				}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
					className: "w-full min-w-[760px] text-sm",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
						className: "bg-secondary/60 text-left text-xs text-muted-foreground",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2",
								children: "Ads"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2",
								children: "Status"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2",
								children: "Run Period"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 text-right",
								children: "Days"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 text-right",
								children: "Impressions"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 text-right",
								children: "Clicks"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 text-right",
								children: "CTR"
							}),
							/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
								className: "px-3 py-2 text-right",
								children: "Mobile / Desktop"
							})
						] })
					}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
						className: "divide-y divide-border",
						children: [rows.map((r) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", {
							className: r.status === "active" ? "" : "text-muted-foreground",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2.5",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
										className: "flex items-center gap-2",
										children: [r.ad.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
											src: r.ad.image_url,
											alt: "",
											className: "h-8 w-12 shrink-0 rounded-sm object-cover"
										}) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", { className: "h-8 w-12 shrink-0 rounded-sm bg-secondary" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "font-semibold text-foreground",
											children: r.ad.name
										})]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2.5",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `rounded-sm px-2 py-0.5 text-xs font-bold ${r.status === "active" ? "bg-accent/15 text-accent" : "bg-secondary"}`,
										children: AD_STATUS_LABEL[r.status]
									})
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "whitespace-nowrap px-3 py-2.5",
									children: [
										fmtDate(r.period.start),
										" – ",
										r.period.ongoing ? "Present" : fmtDate(r.period.end)
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2.5 text-right",
									children: n(r.period.days)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2.5 text-right font-semibold",
									children: n(r.views)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
									className: "px-3 py-2.5 text-right",
									children: n(r.clicks)
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-3 py-2.5 text-right",
									children: [adminNumber(pct(r.clicks, r.views)), "%"]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
									className: "px-3 py-2.5 text-right",
									children: [
										n((r.dev["mobile"] ?? 0) + (r.dev["tablet"] ?? 0)),
										" / ",
										n(r.dev["desktop"] ?? 0)
									]
								})
							]
						}, r.ad.id)), !rows.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
							colSpan: 8,
							className: "p-6 text-center text-muted-foreground",
							children: "No ads have run in this placement yet."
						}) })]
					})]
				})
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
				className: "text-xs text-muted-foreground",
				children: "Website-tracked impressions and clicks only; these are not AdSense earnings or unique-reader counts."
			})
		]
	});
	if (inline) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
		className: "border-t border-border py-6",
		children: content
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Dialog, {
		open,
		onOpenChange,
		children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogContent, {
			className: "max-h-[92vh] max-w-5xl overflow-y-auto",
			children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(DialogHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogTitle, { children: label }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(DialogDescription, { children: "Website-tracked advertising activity." })] }), content]
		})
	});
};
var EMPTY = {
	name: "",
	slot: AD_SLOTS[0].key,
	image_url: "",
	image_path: "",
	image_width: 0,
	image_height: 0,
	link_url: "",
	html: "",
	is_active: true,
	sort_order: 0,
	starts_at: "",
	ends_at: ""
};
var fmtD = (d) => d.toLocaleDateString("en-GB", {
	day: "numeric",
	month: "short",
	year: "numeric"
});
var toLocalInput = (v) => v ? new Date(v).toISOString().slice(0, 16) : "";
var AdminAds = () => {
	const { can: canPerm, isAdmin, loading: authLoading } = useAuth();
	const can = (perm) => isAdmin && canPerm(perm);
	const { data: ads = [], isLoading } = useAllAds();
	const save = useSaveAd();
	const remove = useDeleteAd();
	const { data: settings = {} } = useSiteSettings();
	const saveSettings = useSaveSettings();
	const toggleSlot = async (key, on) => {
		try {
			await saveSettings.mutateAsync({ [slotOffKey(key)]: on ? "false" : "true" });
			toast({ title: on ? "Ad placement enabled." : "Ad placement disabled." });
		} catch (e) {
			toast({
				title: "Unable to save.",
				description: e.message,
				variant: "destructive"
			});
		}
	};
	const [draft, setDraft] = (0, import_react.useState)(null);
	const [report, setReport] = (0, import_react.useState)(AD_SLOTS[0].key);
	const [tab, setTab] = (0, import_react.useState)("all");
	const [reportAd, setReportAd] = (0, import_react.useState)(null);
	const [uploading, setUploading] = (0, import_react.useState)(false);
	const fileRef = (0, import_react.useRef)(null);
	/** Image uploaded in this edit session, removed again if the edit is cancelled. */
	const freshPath = (0, import_react.useRef)(null);
	const originalPath = (0, import_react.useRef)(null);
	const onFile = async (file) => {
		if (!file || !draft) return;
		setUploading(true);
		try {
			if (freshPath.current) await removeAdImage(freshPath.current);
			const { url, path, width, height } = await uploadAdImage(file);
			freshPath.current = path;
			setDraft((d) => d ? {
				...d,
				image_url: url,
				image_path: path,
				image_width: width,
				image_height: height
			} : d);
			toast({ description: "Image uploaded." });
		} catch (err) {
			toast({
				description: err.message,
				variant: "destructive"
			});
		} finally {
			setUploading(false);
			if (fileRef.current) fileRef.current.value = "";
		}
	};
	const closeDraft = async () => {
		if (freshPath.current) await removeAdImage(freshPath.current);
		freshPath.current = null;
		setDraft(null);
	};
	const toggleActive = async (ad) => {
		try {
			await save.mutateAsync({
				...ad,
				is_active: !ad.is_active
			});
		} catch (err) {
			toast({
				description: err.message,
				variant: "destructive"
			});
		}
	};
	const bySlot = (0, import_react.useMemo)(() => {
		const map = /* @__PURE__ */ new Map();
		ads.forEach((a) => map.set(a.slot, [...map.get(a.slot) ?? [], a]));
		const rank = (a) => ({
			active: 0,
			scheduled: 1,
			inactive: 2,
			expired: 3
		})[adStatus(a)];
		map.forEach((list) => list.sort((a, b) => rank(a) - rank(b) || +new Date(b.created_at) - +new Date(a.created_at)));
		return map;
	}, [ads]);
	const openNew = (slot) => {
		freshPath.current = null;
		originalPath.current = null;
		setDraft({
			...EMPTY,
			slot
		});
	};
	const openEdit = (ad) => {
		freshPath.current = null;
		originalPath.current = ad.image_path ?? null;
		setDraft({
			id: ad.id,
			name: ad.name,
			slot: ad.slot,
			image_url: ad.image_url ?? "",
			image_path: ad.image_path ?? "",
			image_width: ad.image_width ?? 0,
			image_height: ad.image_height ?? 0,
			link_url: ad.link_url ?? "",
			html: ad.html ?? "",
			is_active: ad.is_active,
			sort_order: ad.sort_order,
			starts_at: toLocalInput(ad.starts_at),
			ends_at: toLocalInput(ad.ends_at)
		});
	};
	const submit = async (e) => {
		e.preventDefault();
		if (!draft) return;
		if (!draft.name.trim()) {
			toast({
				description: "Enter an ad name.",
				variant: "destructive"
			});
			return;
		}
		if (!draft.image_url.trim() && !draft.html.trim()) {
			toast({
				description: "Upload an image or enter HTML code.",
				variant: "destructive"
			});
			return;
		}
		try {
			await save.mutateAsync({
				...draft,
				starts_at: draft.starts_at ? new Date(draft.starts_at).toISOString() : null,
				ends_at: draft.ends_at ? new Date(draft.ends_at).toISOString() : null
			});
			if (originalPath.current && originalPath.current !== draft.image_path) await removeAdImage(originalPath.current);
			freshPath.current = null;
			toast({ description: "Ad saved." });
			setDraft(null);
		} catch (err) {
			toast({
				description: err.message,
				variant: "destructive"
			});
		}
	};
	const del = async (ad) => {
		if (!await confirmDialog(`"${ad.name}" Delete permanently?`)) return;
		try {
			await remove.mutateAsync({
				id: ad.id,
				image_path: ad.image_path
			});
			toast({ description: "Ad deleted." });
		} catch (err) {
			toast({
				description: err.message,
				variant: "destructive"
			});
		}
	};
	const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";
	if (!authLoading && !isAdmin) return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
		className: "p-10 text-center text-muted-foreground",
		children: "Only administrators can manage ads."
	});
	return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
		className: "space-y-6",
		children: [
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "flex flex-wrap items-end justify-between gap-3",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("h1", {
					className: "text-2xl font-extrabold text-foreground flex items-center gap-2",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Megaphone, { className: "w-6 h-6 text-accent" }), " Ads Management"]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
					className: "text-sm text-muted-foreground mt-1",
					children: "Manage images and HTML creatives for website ad placements."
				})] }), can("ads.create") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
					onClick: () => openNew(AD_SLOTS[0].key),
					className: "inline-flex items-center gap-2 px-4 py-2.5 rounded-lg bg-accent text-accent-foreground text-sm font-semibold hover:bg-accent/90",
					children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "w-4 h-4" }), " Add New Ad"]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
				className: "grid gap-6 lg:grid-cols-[260px_minmax(0,1fr)]",
				children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("nav", {
					"aria-label": "Placements",
					className: "lg:sticky lg:top-20 lg:self-start",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("p", {
							className: "mb-2 text-xs font-bold uppercase tracking-wide text-muted-foreground",
							children: "Placements"
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
							"aria-label": "Placement",
							className: `${field} lg:hidden`,
							value: report,
							onChange: (e) => setReport(e.target.value),
							children: AD_SLOTS.map((slot) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
								value: slot.key,
								children: slot.label
							}, slot.key))
						}),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)("ul", {
							className: "hidden space-y-1 lg:block",
							children: AD_SLOTS.map((slot) => {
								const list = bySlot.get(slot.key) ?? [];
								const live = list.filter((a) => adStatus(a) === "active").length;
								const off = settings[slotOffKey(slot.key)] === "true";
								return /* @__PURE__ */ (0, import_jsx_runtime.jsx)("li", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
									type: "button",
									onClick: () => setReport(slot.key),
									className: `flex w-full items-center justify-between gap-2 rounded-lg px-3 py-2 text-left text-sm transition-colors ${report === slot.key ? "bg-accent text-accent-foreground" : "hover:bg-secondary text-foreground"}`,
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "min-w-0 truncate font-semibold",
										children: slot.label
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: `shrink-0 rounded-full px-2 text-[11px] font-bold ${report === slot.key ? "bg-accent-foreground/20" : off ? "bg-muted text-muted-foreground" : "bg-secondary text-accent"}`,
										children: off ? "Off" : `${live}/${list.length}`
									})]
								}) }, slot.key);
							})
						})
					]
				}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
					className: "min-w-0 space-y-6",
					children: [
						/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
							className: "flex flex-wrap items-center justify-between gap-3 rounded-lg border border-border bg-card p-4",
							children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "min-w-0",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("h2", {
									className: "text-lg font-extrabold text-foreground",
									children: SLOT_INFO[report]?.label ?? report
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("p", {
									className: "text-xs text-muted-foreground",
									children: [
										"Recommended size ",
										SLOT_INFO[report]?.size,
										" px"
									]
								})]
							}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "flex flex-wrap items-center gap-3",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "flex items-center gap-2 text-sm",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Switch, {
										"aria-label": "Placement enabled",
										checked: settings[slotOffKey(report)] !== "true",
										disabled: !can("settings.edit"),
										onCheckedChange: (v) => toggleSlot(report, v)
									}), "Placement on"]
								}), can("ads.create") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
									onClick: () => openNew(report),
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Plus, { className: "h-4 w-4" }), "New ad here"]
								})]
							})]
						}),
						(() => {
							const list = bySlot.get(report) ?? [];
							const group = (a) => {
								const s = adStatus(a);
								return s === "active" ? "active" : s === "scheduled" ? "scheduled" : "past";
							};
							const count = (t) => t === "all" ? list.length : list.filter((a) => group(a) === t).length;
							const shown = tab === "all" ? list : list.filter((a) => group(a) === tab);
							const tone = {
								active: "bg-accent/15 text-accent",
								scheduled: "bg-secondary text-foreground",
								expired: "bg-muted text-muted-foreground",
								inactive: "bg-muted text-muted-foreground"
							};
							return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
								className: "rounded-lg border border-border bg-card",
								children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									role: "tablist",
									className: "flex gap-1 overflow-x-auto border-b border-border p-2",
									children: [
										["all", "All"],
										["active", "Live now"],
										["scheduled", "Upcoming"],
										["past", "Past & stopped"]
									].map(([k, l]) => /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("button", {
										role: "tab",
										"aria-selected": tab === k,
										type: "button",
										onClick: () => setTab(k),
										className: `shrink-0 rounded-md px-3 py-1.5 text-sm font-semibold ${tab === k ? "bg-accent text-accent-foreground" : "text-muted-foreground hover:bg-secondary"}`,
										children: [
											l,
											" ",
											/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "opacity-70",
												children: [
													"(",
													count(k),
													")"
												]
											})
										]
									}, k))
								}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
									className: "overflow-x-auto",
									children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("table", {
										className: "w-full text-sm",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("thead", {
											className: "border-b border-border text-left text-xs text-muted-foreground",
											children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "px-4 py-3",
													children: "Ad"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "px-3",
													children: "Status"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "hidden px-3 md:table-cell",
													children: "Run period"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "hidden px-3 sm:table-cell",
													children: "Size"
												}),
												/* @__PURE__ */ (0, import_jsx_runtime.jsx)("th", {
													className: "px-4 text-right",
													children: "Actions"
												})
											] })
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tbody", {
											className: "divide-y divide-border",
											children: [
												shown.map((ad) => {
													const st = adStatus(ad);
													const p = runPeriod(ad);
													return /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("tr", { children: [
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "px-4 py-3",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex items-center gap-3",
																children: [ad.image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
																	loading: "lazy",
																	decoding: "async",
																	src: ad.image_url,
																	alt: "",
																	className: "hidden h-10 w-20 rounded-sm object-contain sm:block"
																}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																	className: "max-w-40 break-words font-semibold sm:max-w-none",
																	children: ad.name
																})]
															})
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "px-3",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
																className: `rounded-full px-2 py-0.5 text-xs font-semibold ${tone[st]}`,
																children: AD_STATUS_LABEL[st]
															})
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "hidden px-3 text-muted-foreground md:table-cell",
															children: st === "scheduled" ? `Starts ${fmtD(p.start)}` : `${fmtD(p.start)} – ${p.ongoing ? "Present" : fmtD(p.end)}`
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "hidden px-3 text-muted-foreground sm:table-cell",
															children: ad.image_width && ad.image_height ? `${ad.image_width} × ${ad.image_height}` : "HTML"
														}),
														/* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
															className: "px-4",
															children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
																className: "flex justify-end gap-1",
																children: [
																	/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																		variant: "ghost",
																		size: "icon",
																		"aria-label": `Report for ${ad.name}`,
																		title: "Report",
																		onClick: () => setReportAd(ad),
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(ChartColumn, { className: "h-4 w-4" })
																	}),
																	can("ads.edit") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																		variant: "ghost",
																		size: "icon",
																		title: ad.is_active ? "Stop ad" : "Start ad",
																		"aria-label": ad.is_active ? "Stop ad" : "Start ad",
																		onClick: () => toggleActive(ad),
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Power, { className: `h-4 w-4 ${ad.is_active ? "text-accent" : "text-muted-foreground"}` })
																	}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																		variant: "outline",
																		size: "icon",
																		"aria-label": `Edit ${ad.name}`,
																		onClick: () => openEdit(ad),
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Pencil, { className: "h-4 w-4" })
																	})] }),
																	can("ads.delete") && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
																		variant: "ghost",
																		size: "icon",
																		"aria-label": `Delete ${ad.name}`,
																		onClick: () => del(ad),
																		children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4 text-destructive" })
																	})
																]
															})
														})
													] }, ad.id);
												}),
												isLoading && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("td", {
													colSpan: 5,
													className: "p-4",
													children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", { className: "h-10 animate-pulse rounded-sm bg-muted" })
												}) }),
												!isLoading && !shown.length && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("tr", { children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("td", {
													colSpan: 5,
													className: "py-10 text-center text-muted-foreground",
													children: ["No ads here yet.", can("ads.create") && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(import_jsx_runtime.Fragment, { children: [" ", /* @__PURE__ */ (0, import_jsx_runtime.jsx)("button", {
														type: "button",
														className: "font-semibold text-accent underline",
														onClick: () => openNew(report),
														children: "Create one"
													})] })]
												}) })
											]
										})]
									})
								})]
							});
						})(),
						/* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdSlotReport, {
							slot: report,
							label: SLOT_INFO[report]?.label ?? report,
							ads: bySlot.get(report) ?? [],
							open: true,
							inline: true,
							onOpenChange: () => {}
						}, report)
					]
				})]
			}),
			/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Sheet, {
				open: !!draft,
				onOpenChange: (o) => {
					if (!o) closeDraft();
				},
				children: /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetContent, {
					side: "right",
					className: "w-full overflow-y-auto sm:max-w-xl",
					children: draft && /* @__PURE__ */ (0, import_jsx_runtime.jsx)("section", {
						"aria-label": "Creative editor",
						children: /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("form", {
							onSubmit: submit,
							className: "w-full space-y-4",
							children: [
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(SheetHeader, { children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetTitle, { children: draft.id ? "Edit Ad" : "Add New Ad" }), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(SheetDescription, { children: SLOT_INFO[draft.slot]?.label ?? draft.slot })] }),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-foreground",
										children: "Name"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: field,
										value: draft.name,
										onChange: (e) => setDraft({
											...draft,
											name: e.target.value
										}),
										placeholder: "e.g. Bank Banner"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-foreground",
										children: "Placement"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("select", {
										className: field,
										value: draft.slot,
										onChange: (e) => setDraft({
											...draft,
											slot: e.target.value
										}),
										children: AD_SLOTS.map((s) => /* @__PURE__ */ (0, import_jsx_runtime.jsx)("option", {
											value: s.key,
											children: s.label
										}, s.key))
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "space-y-2",
									children: [
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex items-center justify-between gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
												className: "text-xs font-bold text-foreground",
												children: "Ad Image"
											}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "text-[11px] text-muted-foreground",
												children: [
													"Recommended: ",
													SLOT_INFO[draft.slot]?.size,
													" px · Up to 5 MB"
												]
											})]
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("div", {
											className: "grid w-full place-items-center overflow-hidden rounded-lg border border-dashed border-border bg-secondary",
											style: {
												aspectRatio: SLOT_INFO[draft.slot]?.aspect,
												maxHeight: 260
											},
											children: draft.image_url ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)("img", {
												loading: "lazy",
												decoding: "async",
												src: draft.image_url,
												alt: "Preview",
												className: "h-full w-full object-contain"
											}) : /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("span", {
												className: "flex flex-col items-center gap-1 p-3 text-xs text-muted-foreground",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Image, { className: "h-5 w-5" }), " No image"]
											})
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											ref: fileRef,
											type: "file",
											accept: "image/*",
											className: "hidden",
											onChange: (e) => onFile(e.target.files?.[0])
										}),
										/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
											className: "flex flex-wrap gap-2",
											children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												type: "button",
												variant: "outline",
												disabled: uploading,
												onClick: () => fileRef.current?.click(),
												className: "inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold text-foreground hover:bg-secondary disabled:opacity-60",
												children: [uploading ? /* @__PURE__ */ (0, import_jsx_runtime.jsx)(LoaderCircle, { className: "h-4 w-4 animate-spin" }) : /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Upload, { className: "h-4 w-4" }), draft.image_url ? "Replace Image" : "Upload Image"]
											}), draft.image_url && /* @__PURE__ */ (0, import_jsx_runtime.jsxs)(Button, {
												type: "button",
												variant: "outline",
												onClick: () => setDraft({
													...draft,
													image_url: "",
													image_path: "",
													image_width: 0,
													image_height: 0
												}),
												className: "inline-flex items-center gap-2 rounded-lg border border-destructive/40 px-3 py-2 text-sm font-semibold text-destructive hover:bg-destructive/10",
												children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Trash2, { className: "h-4 w-4" }), " Remove"]
											})]
										})
									]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-foreground",
										children: "Destination URL"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
										className: field,
										value: draft.link_url,
										onChange: (e) => setDraft({
											...draft,
											link_url: e.target.value
										}),
										placeholder: "https://..."
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
									className: "block space-y-1",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
										className: "text-xs font-bold text-foreground",
										children: "Or Ad Code (HTML)"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("textarea", {
										className: `${field} font-mono text-xs min-h-[90px]`,
										value: draft.html,
										onChange: (e) => setDraft({
											...draft,
											html: e.target.value
										}),
										placeholder: "Sanitized HTML or iframe (scripts are removed)"
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-bold text-foreground",
											children: "Start Date"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "datetime-local",
											className: field,
											value: draft.starts_at,
											onChange: (e) => setDraft({
												...draft,
												starts_at: e.target.value
											})
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-bold text-foreground",
											children: "End Date"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "datetime-local",
											className: field,
											value: draft.ends_at,
											onChange: (e) => setDraft({
												...draft,
												ends_at: e.target.value
											})
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "grid grid-cols-2 gap-3 items-end",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "block space-y-1",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-xs font-bold text-foreground",
											children: "Order"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "number",
											className: field,
											value: draft.sort_order,
											onChange: (e) => setDraft({
												...draft,
												sort_order: Number(e.target.value)
											})
										})]
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsxs)("label", {
										className: "flex items-center gap-2 pb-2",
										children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)("input", {
											type: "checkbox",
											checked: draft.is_active,
											onChange: (e) => setDraft({
												...draft,
												is_active: e.target.checked
											}),
											className: "w-4 h-4 accent-[hsl(var(--accent))]"
										}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)("span", {
											className: "text-sm font-semibold text-foreground",
											children: "Active"
										})]
									})]
								}),
								/* @__PURE__ */ (0, import_jsx_runtime.jsxs)("div", {
									className: "flex gap-2 pt-2",
									children: [/* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "submit",
										disabled: save.isPending,
										className: "flex-1 px-4 py-2.5 rounded-lg bg-accent text-accent-foreground text-sm font-bold disabled:opacity-60",
										children: save.isPending ? "Saving…" : "Save Changes"
									}), /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Button, {
										type: "button",
										variant: "outline",
										onClick: closeDraft,
										className: "px-4 py-2.5 rounded-lg border border-border text-sm font-semibold text-foreground",
										children: "Cancel"
									})]
								})
							]
						})
					})
				})
			}),
			reportAd && /* @__PURE__ */ (0, import_jsx_runtime.jsx)(AdSlotReport, {
				slot: reportAd.slot,
				label: reportAd.name,
				ads: [reportAd],
				open: true,
				onOpenChange: (o) => {
					if (!o) setReportAd(null);
				}
			}, reportAd.id)
		]
	});
};
var SplitComponent = AdminAds;
//#endregion
export { SplitComponent as component };
