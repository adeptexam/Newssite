import { n as getRequestHeader } from "./request-response-ClEcl_9u.mjs";
//#region node_modules/.nitro/vite/services/ssr/assets/run.server-D7s0Lmba.js
/** Runs a ported request handler with the caller's auth, origin and client IP, returning its JSON body and status. */
async function runEdge(handle, data) {
	const headers = new Headers({ "Content-Type": "application/json" });
	const copy = (name, value) => {
		if (value) headers.set(name, value);
	};
	copy("Authorization", getRequestHeader("authorization"));
	copy("origin", getRequestHeader("origin"));
	copy("x-forwarded-for", getRequestHeader("cf-connecting-ip") ?? getRequestHeader("x-forwarded-for"));
	copy("X-Lovable-AIG-Run-ID", getRequestHeader("x-lovable-aig-run-id"));
	const res = await handle(new Request("http://internal/fn", {
		method: "POST",
		headers,
		body: JSON.stringify(data ?? {})
	}));
	const text = await res.text();
	let body = {};
	try {
		body = text ? JSON.parse(text) : {};
	} catch {
		body = { error: text || "Request failed" };
	}
	return {
		status: res.status,
		body
	};
}
//#endregion
export { runEdge };
