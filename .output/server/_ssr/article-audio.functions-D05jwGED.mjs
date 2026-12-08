import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/article-audio.functions-D05jwGED.js
var articleAudio_createServerFn_handler = createServerRpc({
	id: "b62a8c12a1862c6f9be743745c07dcd14d3aa35f523c6b212b2af1b5a91ce3f2",
	name: "articleAudio",
	filename: "src/lib/article-audio.functions.ts"
}, (opts) => articleAudio.__executeServer(opts));
var articleAudio = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(articleAudio_createServerFn_handler, async ({ data }) => {
	const [{ handle }, { runEdge }] = await Promise.all([import("./article-audio.server-7lOr9TJQ.mjs"), import("./run.server-D7s0Lmba.mjs")]);
	return runEdge(handle, data);
});
//#endregion
export { articleAudio_createServerFn_handler };
