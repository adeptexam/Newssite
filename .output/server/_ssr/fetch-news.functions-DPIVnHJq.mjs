import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/fetch-news.functions-DPIVnHJq.js
var fetchNews_createServerFn_handler = createServerRpc({
	id: "fe56ec257b05164d0b2d96ab51b5c617129889ba307bdc010f00a02802e38c1c",
	name: "fetchNews",
	filename: "src/lib/fetch-news.functions.ts"
}, (opts) => fetchNews.__executeServer(opts));
var fetchNews = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(fetchNews_createServerFn_handler, async ({ data }) => {
	const [{ handle }, { runEdge }] = await Promise.all([import("./fetch-news.server-CmlP_-IH.mjs"), import("./run.server-D7s0Lmba.mjs")]);
	return runEdge(handle, data);
});
//#endregion
export { fetchNews_createServerFn_handler };
