import { r as __toESM } from "../_runtime.mjs";
import { n as supabase } from "./client-Bp921tmq.mjs";
import { u as require_react } from "../_libs/@floating-ui/react-dom+[...].mjs";
import { n as useQuery } from "../_libs/tanstack__react-query.mjs";
import { z as require_jsx_runtime } from "../_libs/@radix-ui/react-alert-dialog+[...].mjs";
import { d as contextFromPath, l as appearanceConfigSchema, y as resolveAppearance } from "./appearance-CuBENiB0.mjs";
import { a as useLocation$1 } from "./router-compat-C4G70BxG.mjs";
import { o as useAuth } from "./useAuth-aZMc60ul.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/useAppearance-ADHNlZdQ.js
var import_react = /* @__PURE__ */ __toESM(require_react());
var import_jsx_runtime = require_jsx_runtime();
var APPEARANCE_PREVIEW_KEY = "ronb:appearance-preview";
var Context = (0, import_react.createContext)({
	header: void 0,
	footer: void 0
});
function useResolvedAppearance(kind) {
	return (0, import_react.useContext)(Context)[kind];
}
function AppearanceProvider({ children, content }) {
	const location = useLocation$1();
	const { data } = useQuery({
		queryKey: ["published-appearance"],
		queryFn: async () => {
			const [templates, rules] = await Promise.all([supabase.rpc("published_appearance"), supabase.from("appearance_rules").select("*").eq("active", true)]);
			if (templates.error || rules.error) throw templates.error ?? rules.error;
			return {
				templates: (templates.data ?? []).flatMap((t) => {
					const parsed = appearanceConfigSchema.safeParse(t.config);
					return parsed.success && t.id && t.kind ? [{
						id: t.id,
						kind: t.kind,
						config: parsed.data
					}] : [];
				}),
				rules: rules.data ?? []
			};
		},
		staleTime: 6e4
	});
	const [preview, setPreview] = (0, import_react.useState)(null);
	const { isAdmin } = useAuth();
	(0, import_react.useEffect)(() => {
		if (!isAdmin || !new URLSearchParams(window.location.search).has("appearancePreview")) {
			setPreview(null);
			return;
		}
		let last = "";
		const read = () => {
			const raw = sessionStorage.getItem("ronb:appearance-preview") ?? "";
			if (raw === last) return;
			last = raw;
			try {
				const value = JSON.parse(raw || "null");
				const parsed = appearanceConfigSchema.safeParse(value?.config);
				setPreview(parsed.success && (value.kind === "header" || value.kind === "footer") ? {
					kind: value.kind,
					config: parsed.data
				} : null);
			} catch {
				setPreview(null);
			}
		};
		read();
		const timer = window.setInterval(read, 500);
		return () => window.clearInterval(timer);
	}, [isAdmin, location.pathname]);
	const resolved = resolveAppearance({
		...contextFromPath(location.pathname),
		...content
	}, data?.rules ?? [], data?.templates ?? []);
	return /* @__PURE__ */ (0, import_jsx_runtime.jsx)(Context.Provider, {
		value: {
			header: preview?.kind === "header" ? preview.config : resolved.header?.config,
			footer: preview?.kind === "footer" ? preview.config : resolved.footer?.config
		},
		children
	});
}
//#endregion
export { AppearanceProvider as n, useResolvedAppearance as r, APPEARANCE_PREVIEW_KEY as t };
