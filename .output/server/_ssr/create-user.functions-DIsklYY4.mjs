import { l as createServerFn } from "./createServerFn-DDDJMFWM.mjs";
import { t as createServerRpc } from "./createServerRpc-CxD4EZ5P.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/create-user.functions-DIsklYY4.js
var createUser_createServerFn_handler = createServerRpc({
	id: "cd9c460959269ea107e4b6323a9cfe88da18b0e56fd60590257a74751a467501",
	name: "createUser",
	filename: "src/lib/create-user.functions.ts"
}, (opts) => createUser.__executeServer(opts));
var createUser = createServerFn({ method: "POST" }).inputValidator((input) => input ?? {}).handler(createUser_createServerFn_handler, async ({ data }) => {
	const [{ handle }, { runEdge }] = await Promise.all([import("./create-user.server-BevPYk6D.mjs"), import("./run.server-D7s0Lmba.mjs")]);
	return runEdge(handle, data);
});
//#endregion
export { createUser_createServerFn_handler };
