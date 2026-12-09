import processModule from "node:process";
//#region node_modules/.nitro/vite/services/ssr/assets/api-DD_daYmD.js
var API = (() => {
	const vite = (typeof import.meta !== "undefined" ? {
		"BASE_URL": "/",
		"DEV": false,
		"MODE": "production",
		"PROD": true,
		"SSR": true,
		"TSS_DEV_SERVER": "false",
		"TSS_DEV_SSR_STYLES_BASEPATH": "/",
		"TSS_DEV_SSR_STYLES_ENABLED": "true",
		"TSS_DISABLE_CSRF_MIDDLEWARE_WARNING": "false",
		"TSS_INLINE_CSS_ENABLED": "false",
		"TSS_ROUTER_BASEPATH": "",
		"TSS_SERVER_FN_BASE": "/_serverFn/"
	} : void 0)?.["VITE_LOCAL_API_URL"];
	const node = typeof processModule !== "undefined" ? processModule.env["LOCAL_API_URL"] : void 0;
	return (vite || node || "http://127.0.0.1:8000").replace(/\/$/, "");
})();
var SESSION_KEY = "sb-local-auth-token";
function storage() {
	try {
		return typeof localStorage === "undefined" ? null : localStorage;
	} catch {
		return null;
	}
}
function readSession() {
	const raw = storage()?.getItem(SESSION_KEY);
	if (!raw) return null;
	try {
		return JSON.parse(raw);
	} catch {
		return null;
	}
}
function writeSession(session) {
	const box = storage();
	if (!box) return;
	if (!session) box.removeItem(SESSION_KEY);
	else box.setItem(SESSION_KEY, JSON.stringify(session));
}
var listeners = /* @__PURE__ */ new Set();
function emit(event, session) {
	listeners.forEach((fn) => fn(event, session));
}
async function request(path, init, token, service = false) {
	const headers = new Headers(init.headers);
	if (token) headers.set("Authorization", `Bearer ${token}`);
	if (service) headers.set("X-Local-Service", processModule.env["LOCAL_SERVICE_TOKEN"] || "local-dev-service");
	const text = await (await fetch(`${API}${path}`, {
		...init,
		headers
	})).text();
	return text ? JSON.parse(text) : {};
}
var Query = class {
	table;
	token;
	service;
	filters = [];
	orGroups = [];
	selectSpec = "*";
	countMode = null;
	head = false;
	orders = [];
	limitN = null;
	rangePair = null;
	operation = "select";
	values = null;
	onConflict = null;
	ignoreDuplicates = false;
	singleMode = null;
	pending = null;
	constructor(table, token, service) {
		this.table = table;
		this.token = token;
		this.service = service;
	}
	select(columns = "*", options) {
		this.selectSpec = columns;
		this.countMode = options?.count ?? null;
		this.head = Boolean(options?.head);
		return this;
	}
	eq(col, val) {
		this.filters.push({
			op: "eq",
			col,
			val
		});
		return this;
	}
	neq(col, val) {
		this.filters.push({
			op: "neq",
			col,
			val
		});
		return this;
	}
	gt(col, val) {
		this.filters.push({
			op: "gt",
			col,
			val
		});
		return this;
	}
	gte(col, val) {
		this.filters.push({
			op: "gte",
			col,
			val
		});
		return this;
	}
	lt(col, val) {
		this.filters.push({
			op: "lt",
			col,
			val
		});
		return this;
	}
	lte(col, val) {
		this.filters.push({
			op: "lte",
			col,
			val
		});
		return this;
	}
	in(col, val) {
		this.filters.push({
			op: "in",
			col,
			val
		});
		return this;
	}
	is(col, val) {
		this.filters.push({
			op: "is",
			col,
			val
		});
		return this;
	}
	ilike(col, val) {
		this.filters.push({
			op: "ilike",
			col,
			val
		});
		return this;
	}
	like(col, val) {
		this.filters.push({
			op: "like",
			col,
			val
		});
		return this;
	}
	not(col, op, val) {
		this.filters.push({
			op: "not",
			col,
			inner: op,
			val
		});
		return this;
	}
	or(expr) {
		const group = expr.split(",").map(parseOrAtom).filter((item) => Boolean(item));
		if (group.length) this.orGroups.push(group);
		return this;
	}
	order(col, options) {
		this.orders.push({
			col,
			asc: options?.ascending !== false,
			nullsFirst: Boolean(options?.nullsFirst)
		});
		return this;
	}
	limit(n) {
		this.limitN = n;
		return this;
	}
	range(from, to) {
		this.rangePair = [from, to];
		return this;
	}
	maybeSingle() {
		this.singleMode = "maybe";
		return this.execute();
	}
	single() {
		this.singleMode = "one";
		return this.execute();
	}
	insert(values) {
		this.operation = "insert";
		this.values = values;
		return this;
	}
	update(values) {
		this.operation = "update";
		this.values = values;
		return this;
	}
	delete() {
		this.operation = "delete";
		return this;
	}
	upsert(values, options) {
		this.operation = "upsert";
		this.values = values;
		this.onConflict = options?.onConflict ?? null;
		this.ignoreDuplicates = Boolean(options?.ignoreDuplicates);
		return this;
	}
	then(onfulfilled, onrejected) {
		return this.execute().then(onfulfilled, onrejected);
	}
	execute() {
		if (!this.pending) this.pending = request("/db/query", {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({
				table: this.table,
				op: this.operation,
				select: this.selectSpec,
				filters: this.filters,
				or: this.orGroups,
				order: this.orders,
				limit: this.limitN,
				range: this.rangePair,
				single: this.singleMode,
				count: this.countMode,
				head: this.head,
				values: this.values,
				on_conflict: this.onConflict,
				ignore_duplicates: this.ignoreDuplicates
			})
		}, this.token, this.service).catch((error) => ({
			data: null,
			error: { message: error instanceof Error ? error.message : "Local database is unavailable" },
			count: null
		}));
		return this.pending;
	}
};
function parseOrAtom(atom) {
	const bits = atom.trim().split(".");
	if (bits.length < 3) return null;
	const col = bits[0];
	if (bits[1] === "not") return {
		op: "not",
		col,
		inner: bits[2],
		val: coerce(bits.slice(3).join("."))
	};
	return {
		op: bits[1],
		col,
		val: coerce(bits.slice(2).join("."))
	};
}
function coerce(raw) {
	if (raw === "null") return null;
	if (raw === "true") return true;
	if (raw === "false") return false;
	return raw;
}
var StorageBucket = class {
	bucket;
	token;
	service;
	constructor(bucket, token, service) {
		this.bucket = bucket;
		this.token = token;
		this.service = service;
	}
	async upload(path, file, options) {
		const form = new FormData();
		form.set("path", path);
		const mime = options?.contentType;
		const blob = file instanceof Blob ? file : new Blob([file], mime ? { type: mime } : void 0);
		form.set("file", blob, path.split("/").pop() || "upload");
		const result = await request(`/storage/${this.bucket}/upload`, {
			method: "POST",
			body: form
		}, this.token, this.service);
		return {
			data: result.data,
			error: result.error
		};
	}
	async createSignedUrl(path, _expires) {
		return {
			data: { signedUrl: `${API}/media/${this.bucket}/${path.split("/").map(encodeURIComponent).join("/")}?` },
			error: null
		};
	}
	async remove(paths) {
		return request(`/storage/${this.bucket}/remove`, {
			method: "POST",
			headers: { "Content-Type": "application/json" },
			body: JSON.stringify({ paths })
		}, this.token, this.service);
	}
	async list(prefix, _options) {
		const query = prefix ? `?prefix=${encodeURIComponent(prefix)}` : "";
		return request(`/storage/${this.bucket}/list${query}`, { method: "GET" }, this.token, this.service);
	}
};
var LocalClient = class {
	token;
	service;
	live;
	constructor(token = null, service = false, live = false) {
		this.token = token;
		this.service = service;
		this.live = live;
	}
	currentToken() {
		if (this.service) return null;
		if (this.live) return readSession()?.access_token ?? null;
		return this.token;
	}
	from(table) {
		return new Query(table, this.currentToken(), this.service);
	}
	async rpc(fn, args) {
		try {
			return await request("/db/rpc", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					fn,
					args: args ?? {}
				})
			}, this.currentToken(), this.service);
		} catch (error) {
			return {
				data: null,
				error: { message: error instanceof Error ? error.message : "RPC failed" },
				count: null
			};
		}
	}
	storage = { from: (bucket) => new StorageBucket(bucket, this.currentToken(), this.service) };
	auth = {
		getSession: async () => ({
			data: { session: this.token ? readSession() : readSession() },
			error: null
		}),
		getUser: async (jwt) => {
			const token = jwt || this.token || readSession()?.access_token || "";
			if (!token) return {
				data: { user: null },
				error: null
			};
			try {
				const result = await request(`/auth/me`, { method: "GET" }, token, false);
				return {
					data: { user: result.user },
					error: result.user ? null : { message: "Invalid session" }
				};
			} catch (error) {
				return {
					data: { user: null },
					error: { message: error instanceof Error ? error.message : "Auth unavailable" }
				};
			}
		},
		setSession: async ({ access_token, refresh_token }) => {
			const me = await request("/auth/me", { method: "GET" }, access_token, false);
			if (!me.user) return {
				data: { session: null },
				error: { message: "Invalid session" }
			};
			const session = {
				access_token,
				refresh_token,
				user: me.user
			};
			writeSession(session);
			emit("SIGNED_IN", session);
			return {
				data: { session },
				error: null
			};
		},
		signOut: async (options) => {
			if (options?.scope === "others") return { error: null };
			writeSession(null);
			emit("SIGNED_OUT", null);
			return { error: null };
		},
		onAuthStateChange: (callback) => {
			listeners.add(callback);
			const current = readSession();
			queueMicrotask(() => callback(current ? "INITIAL_SESSION" : "INITIAL_SESSION", current));
			return { data: { subscription: { unsubscribe: () => {
				listeners.delete(callback);
			} } } };
		},
		updateUser: async ({ password, current_password }) => {
			const token = this.currentToken() || readSession()?.access_token || "";
			return request("/auth/password", {
				method: "POST",
				headers: { "Content-Type": "application/json" },
				body: JSON.stringify({
					password,
					current_password
				})
			}, token, false);
		},
		admin: {
			createUser: async (input) => {
				return request("/auth/admin/users", {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(input)
				}, null, true);
			},
			updateUserById: async (id, patch) => {
				return request(`/auth/admin/users/${id}`, {
					method: "POST",
					headers: { "Content-Type": "application/json" },
					body: JSON.stringify(patch)
				}, null, true);
			},
			deleteUser: async (id) => {
				return request(`/auth/admin/users/${id}`, { method: "DELETE" }, null, true);
			}
		}
	};
};
function localBrowser() {
	return new LocalClient(null, false, true);
}
function localAdmin() {
	return new LocalClient(null, true);
}
function localUser(authorization) {
	return new LocalClient(authorization.replace(/^Bearer\s+/i, ""), false);
}
//#endregion
export { localBrowser as n, localUser as r, localAdmin as t };
