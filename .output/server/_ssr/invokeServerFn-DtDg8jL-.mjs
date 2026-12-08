//#region node_modules/.nitro/vite/services/ssr/assets/invokeServerFn-DtDg8jL-.js
/** Calls a server function and returns the same { data, error } shape the app used with backend function calls. */
async function invokeServerFn(fn, body = {}) {
	try {
		const { status, body: data } = await fn({ data: body });
		if (status >= 400) {
			const msg = typeof data["error"] === "string" ? data["error"] : `Request failed (${status})`;
			return {
				data,
				error: Object.assign(new Error(msg), { context: new Response(JSON.stringify(data), { status }) })
			};
		}
		return {
			data,
			error: null
		};
	} catch (e) {
		return {
			data: null,
			error: e instanceof Error ? e : new Error(String(e))
		};
	}
}
//#endregion
export { invokeServerFn as t };
