import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/ai-article-assist.functions-C9UnPjDV.js
var aiArticleAssist_createServerFn_handler = createServerRpc({
	id: "4115a6267faa024c009053c995f1cd9d4c3109f5aad2c63f6b8da1101fd0b154",
	name: "aiArticleAssist",
	filename: "src/lib/ai-article-assist.functions.ts"
}, (opts) => aiArticleAssist.__executeServer(opts));
var aiArticleAssist = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(aiArticleAssist_createServerFn_handler, async ({ data }) => {
	const [{ handle }, { runEdge }] = await Promise.all([import("./ai-article-assist.server-YlGybZ8M.mjs"), import("./run.server-D7s0Lmba.mjs")]);
	return runEdge(handle, data);
});
//#endregion
export { aiArticleAssist_createServerFn_handler };
