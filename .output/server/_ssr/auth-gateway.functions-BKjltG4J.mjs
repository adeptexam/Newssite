import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/auth-gateway.functions-BKjltG4J.js
var authGateway_createServerFn_handler = createServerRpc({
	id: "303da4fb4be6cae3077f04fca4c7ccb2bf595f64b96f7ce8edc11c0ee2bf76f6",
	name: "authGateway",
	filename: "src/lib/auth-gateway.functions.ts"
}, (opts) => authGateway.__executeServer(opts));
var authGateway = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(authGateway_createServerFn_handler, async ({ data }) => {
	const [{ handle }, { runEdge }] = await Promise.all([import("./auth-gateway.server-Db4e6wdN.mjs"), import("./run.server-D7s0Lmba.mjs")]);
	return runEdge(handle, data);
});
//#endregion
export { authGateway_createServerFn_handler };
