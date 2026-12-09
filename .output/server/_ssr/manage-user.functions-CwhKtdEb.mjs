import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/manage-user.functions-CwhKtdEb.js
var manageUserFn_createServerFn_handler = createServerRpc({
	id: "91c8de78ab25542368df8daa7b49b631dab7a622c6afff81578a0164f52826cf",
	name: "manageUserFn",
	filename: "src/lib/manage-user.functions.ts"
}, (opts) => manageUserFn.__executeServer(opts));
var manageUserFn = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(manageUserFn_createServerFn_handler, async ({ data }) => {
	const [{ handle }, { runEdge }] = await Promise.all([import("./manage-user.server-6rrd_izn.mjs"), import("./run.server-D7s0Lmba.mjs")]);
	return runEdge(handle, data);
});
//#endregion
export { manageUserFn_createServerFn_handler };
