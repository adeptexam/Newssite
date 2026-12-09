import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/delete-account.functions-BLlsRllH.js
var deleteAccount_createServerFn_handler = createServerRpc({
	id: "7c9887f93bc960ffc249c7ce7c85e8bcd389d30f99c961e0a0233ab9054e8729",
	name: "deleteAccount",
	filename: "src/lib/delete-account.functions.ts"
}, (opts) => deleteAccount.__executeServer(opts));
var deleteAccount = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(deleteAccount_createServerFn_handler, async ({ data }) => {
	const [{ handle }, { runEdge }] = await Promise.all([import("./delete-account.server-Dgrhxlky.mjs"), import("./run.server-D7s0Lmba.mjs")]);
	return runEdge(handle, data);
});
//#endregion
export { deleteAccount_createServerFn_handler };
