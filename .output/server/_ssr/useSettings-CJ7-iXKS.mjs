import { n as supabase } from "./client-Bp921tmq.mjs";
import { i as useQueryClient, n as useQuery, t as useMutation } from "../_libs/tanstack__react-query.mjs";
import { h as isSafeMenuUrl, v as parseMenus } from "./appearance-CuBENiB0.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useSettings-CJ7-iXKS.js
function parseMenuCatalogue(raw) {
	try {
		const v = JSON.parse(raw ?? "null");
		if (v?.version === 2 && Array.isArray(v.menus)) return {
			version: 2,
			primary: typeof v.primary === "string" ? v.primary : "primary",
			footer: typeof v.footer === "string" ? v.footer : "footer",
			menus: v.menus.flatMap((m) => {
				if (!m || typeof m !== "object") return [];
				const r = m;
				if (typeof r["id"] !== "string" || typeof r["name"] !== "string") return [];
				return [{
					id: r["id"],
					name: r["name"],
					items: parseMenus(JSON.stringify({ primary: r["items"] })).primary
				}];
			})
		};
	} catch {}
	const legacy = parseMenus(raw);
	return {
		version: 2,
		primary: "primary",
		footer: "footer",
		menus: [{
			id: "primary",
			name: "Header menu",
			items: legacy.primary
		}, {
			id: "footer",
			name: "Footer menu",
			items: legacy.footer
		}]
	};
}
function catalogueMenus(raw, headerId, footerId) {
	const c = parseMenuCatalogue(raw);
	return {
		primary: c.menus.find((m) => m.id === (headerId ?? c.primary))?.items ?? [],
		footer: c.menus.find((m) => m.id === (footerId ?? c.footer))?.items ?? []
	};
}
/** Site-wide settings (AdSense IDs, estimated rates). Public read. */
function useSiteSettings() {
	return useQuery({
		queryKey: ["site-settings"],
		queryFn: async () => {
			const { data, error } = await supabase.from("site_settings").select("key,value");
			if (error) throw error;
			return Object.fromEntries((data ?? []).map((r) => [r.key, r.value ?? ""]));
		},
		staleTime: 3e5
	});
}
function useSaveSettings() {
	const qc = useQueryClient();
	return useMutation({
		mutationFn: async (values) => {
			if (values["site_menus"]) {
				const catalogue = parseMenuCatalogue(values["site_menus"]);
				for (const menu of catalogue.menus) for (const item of menu.items) for (const link of [item, ...item.children]) if (!link.label.trim() || !isSafeMenuUrl(link.url)) throw new Error("Every menu link needs a label and a safe site path or http(s) address.");
			}
			const rows = Object.entries(values).map(([key, value]) => ({
				key,
				value
			}));
			const { error } = await supabase.from("site_settings").upsert(rows, { onConflict: "key" });
			if (error) throw error;
		},
		onSuccess: () => qc.invalidateQueries({ queryKey: ["site-settings"] })
	});
}
/** AdSense unit id key for one placement. */
var adsenseSlotKey = (slot) => `adsense_unit_${slot}`;
//#endregion
export { useSiteSettings as a, useSaveSettings as i, catalogueMenus as n, parseMenuCatalogue as r, adsenseSlotKey as t };
