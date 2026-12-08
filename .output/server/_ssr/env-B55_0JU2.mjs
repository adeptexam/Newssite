import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/env-B55_0JU2.js
/** Server-side env lookup for the ported backend services (falls back to the public Vite names for URL/key). */
var FALLBACKS = {
	SUPABASE_URL: ["SUPABASE_URL", "VITE_SUPABASE_URL"],
	SUPABASE_ANON_KEY: [
		"SUPABASE_ANON_KEY",
		"SUPABASE_PUBLISHABLE_KEY",
		"VITE_SUPABASE_PUBLISHABLE_KEY"
	]
};
function env(name) {
	for (const key of FALLBACKS[name] ?? [name]) {
		const v = processModule.env[key];
		if (v) return v;
	}
}
//#endregion
export { env as t };
