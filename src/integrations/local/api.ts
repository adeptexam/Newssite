/** Browser and server client for the local Python + SQLite newsroom. */

import type { Database } from "@/integrations/supabase/types";

type TableName = keyof Database["public"]["Tables"] & string;
type RowOf<T extends TableName> = Database["public"]["Tables"][T]["Row"];

export type LocalUser = {
  id: string;
  email: string | null;
  aud: string;
  app_metadata: Record<string, unknown>;
  user_metadata: { full_name?: string | null };
};

export type LocalSession = {
  access_token: string;
  refresh_token: string;
  user: LocalUser;
};

type DbError = { message: string; code?: string } | null;
type DbResult<T> = { data: T; error: DbError; count: number | null };

type Filter = { op: string; col?: string | undefined; val?: unknown; inner?: string | undefined };

const API = (() => {
  const env = typeof import.meta !== "undefined" ? (import.meta as { env?: Record<string, string | undefined> }).env : undefined;
  const vite = env?.["VITE_LOCAL_API_URL"];
  const node = typeof process !== "undefined" ? process.env["LOCAL_API_URL"] : undefined;
  return (vite || node || "http://127.0.0.1:8000").replace(/\/$/, "");
})();

const SESSION_KEY = "sb-local-auth-token";

function storage(): Storage | null {
  try {
    return typeof localStorage === "undefined" ? null : localStorage;
  } catch {
    return null;
  }
}

function readSession(): LocalSession | null {
  const raw = storage()?.getItem(SESSION_KEY);
  if (!raw) return null;
  try {
    return JSON.parse(raw) as LocalSession;
  } catch {
    return null;
  }
}

function writeSession(session: LocalSession | null) {
  const box = storage();
  if (!box) return;
  if (!session) box.removeItem(SESSION_KEY);
  else box.setItem(SESSION_KEY, JSON.stringify(session));
}

type Listener = (event: string, session: LocalSession | null) => void;
const listeners = new Set<Listener>();

function emit(event: string, session: LocalSession | null) {
  listeners.forEach((fn) => fn(event, session));
}

async function request<T>(path: string, init: RequestInit, token?: string | null, service = false): Promise<T> {
  const headers = new Headers(init.headers);
  if (token) headers.set("Authorization", `Bearer ${token}`);
  if (service) headers.set("X-Local-Service", process.env["LOCAL_SERVICE_TOKEN"] || "local-dev-service");
  const response = await fetch(`${API}${path}`, { ...init, headers });
  const text = await response.text();
  const data = text ? (JSON.parse(text) as T) : ({} as T);
  return data;
}

class Query<T extends TableName> implements PromiseLike<DbResult<RowOf<T>[] | null>> {
  private filters: Filter[] = [];
  private orGroups: Filter[][] = [];
  private selectSpec = "*";
  private countMode: string | null = null;
  private head = false;
  private orders: { col: string; asc: boolean; nullsFirst: boolean }[] = [];
  private limitN: number | null = null;
  private rangePair: [number, number] | null = null;
  private operation: "select" | "insert" | "update" | "delete" | "upsert" = "select";
  private values: unknown = null;
  private onConflict: string | null = null;
  private ignoreDuplicates = false;
  private singleMode: "one" | "maybe" | null = null;
  private pending: Promise<DbResult<RowOf<T>[] | null>> | null = null;

  constructor(
    private table: string,
    private token: string | null,
    private service: boolean,
  ) {}

  select(columns = "*", options?: { count?: "exact"; head?: boolean }) {
    this.selectSpec = columns;
    this.countMode = options?.count ?? null;
    this.head = Boolean(options?.head);
    return this;
  }

  eq(col: string, val: unknown) {
    this.filters.push({ op: "eq", col, val });
    return this;
  }
  neq(col: string, val: unknown) {
    this.filters.push({ op: "neq", col, val });
    return this;
  }
  gt(col: string, val: unknown) {
    this.filters.push({ op: "gt", col, val });
    return this;
  }
  gte(col: string, val: unknown) {
    this.filters.push({ op: "gte", col, val });
    return this;
  }
  lt(col: string, val: unknown) {
    this.filters.push({ op: "lt", col, val });
    return this;
  }
  lte(col: string, val: unknown) {
    this.filters.push({ op: "lte", col, val });
    return this;
  }
  in(col: string, val: unknown[]) {
    this.filters.push({ op: "in", col, val });
    return this;
  }
  is(col: string, val: unknown) {
    this.filters.push({ op: "is", col, val });
    return this;
  }
  ilike(col: string, val: string) {
    this.filters.push({ op: "ilike", col, val });
    return this;
  }
  like(col: string, val: string) {
    this.filters.push({ op: "like", col, val });
    return this;
  }
  not(col: string, op: string, val: unknown) {
    this.filters.push({ op: "not", col, inner: op, val });
    return this;
  }
  or(expr: string) {
    const group = expr.split(",").map(parseOrAtom).filter((item): item is Filter => Boolean(item));
    if (group.length) this.orGroups.push(group);
    return this;
  }
  order(col: string, options?: { ascending?: boolean; nullsFirst?: boolean }) {
    this.orders.push({ col, asc: options?.ascending !== false, nullsFirst: Boolean(options?.nullsFirst) });
    return this;
  }
  limit(n: number) {
    this.limitN = n;
    return this;
  }
  range(from: number, to: number) {
    this.rangePair = [from, to];
    return this;
  }
  maybeSingle(): Promise<DbResult<RowOf<T> | null>> {
    this.singleMode = "maybe";
    return this.execute() as Promise<DbResult<RowOf<T> | null>>;
  }
  single(): Promise<DbResult<RowOf<T>>> {
    this.singleMode = "one";
    return this.execute() as unknown as Promise<DbResult<RowOf<T>>>;
  }
  insert(values: unknown) {
    this.operation = "insert";
    this.values = values;
    return this;
  }
  update(values: unknown) {
    this.operation = "update";
    this.values = values;
    return this;
  }
  delete() {
    this.operation = "delete";
    return this;
  }
  upsert(values: unknown, options?: { onConflict?: string; ignoreDuplicates?: boolean }) {
    this.operation = "upsert";
    this.values = values;
    this.onConflict = options?.onConflict ?? null;
    this.ignoreDuplicates = Boolean(options?.ignoreDuplicates);
    return this;
  }

  then<TResult1 = DbResult<RowOf<T>[] | null>, TResult2 = never>(
    onfulfilled?: ((value: DbResult<RowOf<T>[] | null>) => TResult1 | PromiseLike<TResult1>) | null,
    onrejected?: ((reason: unknown) => TResult2 | PromiseLike<TResult2>) | null,
  ): Promise<TResult1 | TResult2> {
    return this.execute().then(onfulfilled, onrejected);
  }

  private execute(): Promise<DbResult<RowOf<T>[] | null>> {
    if (!this.pending) {
      this.pending = request<DbResult<RowOf<T>[] | null>>(
        "/db/query",
        {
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
            ignore_duplicates: this.ignoreDuplicates,
          }),
        },
        this.token,
        this.service,
      ).catch((error: unknown) => ({
        data: null,
        error: { message: error instanceof Error ? error.message : "Local database is unavailable" },
        count: null,
      }));
    }
    return this.pending;
  }
}

function parseOrAtom(atom: string): Filter | null {
  const bits = atom.trim().split(".");
  if (bits.length < 3) return null;
  const col = bits[0]!;
  if (bits[1] === "not") {
    return { op: "not", col, inner: bits[2], val: coerce(bits.slice(3).join(".")) };
  }
  return { op: bits[1]!, col, val: coerce(bits.slice(2).join(".")) };
}

function coerce(raw: string): unknown {
  if (raw === "null") return null;
  if (raw === "true") return true;
  if (raw === "false") return false;
  return raw;
}

class StorageBucket {
  constructor(
    private bucket: string,
    private token: string | null,
    private service: boolean,
  ) {}

  async upload(path: string, file: Blob | ArrayBuffer | Uint8Array, options?: { contentType?: string; upsert?: boolean; cacheControl?: string }) {
    const form = new FormData();
    form.set("path", path);
    const mime = options?.contentType;
    const blob = file instanceof Blob ? file : new Blob([file as BlobPart], mime ? { type: mime } : undefined);
    form.set("file", blob, path.split("/").pop() || "upload");
    const result = await request<{ data: { path: string; signedUrl?: string } | null; error: DbError }>(
      `/storage/${this.bucket}/upload`,
      { method: "POST", body: form },
      this.token,
      this.service,
    );
    return { data: result.data, error: result.error };
  }

  async createSignedUrl(path: string, _expires: number) {
    return {
      data: { signedUrl: `${API}/media/${this.bucket}/${path.split("/").map(encodeURIComponent).join("/")}?` },
      error: null as DbError,
    };
  }

  async remove(paths: string[]) {
    return request<{ data: unknown; error: DbError }>(
      `/storage/${this.bucket}/remove`,
      { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ paths }) },
      this.token,
      this.service,
    );
  }

  async list(prefix?: string, _options?: { limit?: number }) {
    const query = prefix ? `?prefix=${encodeURIComponent(prefix)}` : "";
    return request<{ data: { name: string }[] | null; error: DbError }>(
      `/storage/${this.bucket}/list${query}`,
      { method: "GET" },
      this.token,
      this.service,
    );
  }
}

export class LocalClient {
  constructor(
    private token: string | null = null,
    private service = false,
    private live = false,
  ) {}

  private currentToken() {
    if (this.service) return null;
    if (this.live) return readSession()?.access_token ?? null;
    return this.token;
  }

  from<T extends TableName>(table: T) {
    return new Query<T>(table, this.currentToken(), this.service);
  }

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  async rpc(fn: string, args?: Record<string, unknown>): Promise<DbResult<any>> {
    try {
      return await request<DbResult<any>>(
        "/db/rpc",
        { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ fn, args: args ?? {} }) },
        this.currentToken(),
        this.service,
      );
    } catch (error) {
      return { data: null, error: { message: error instanceof Error ? error.message : "RPC failed" }, count: null };
    }
  }

  storage = {
    from: (bucket: string) => new StorageBucket(bucket, this.currentToken(), this.service),
  };

  auth = {
    getSession: async () => ({ data: { session: this.token ? readSession() : readSession() }, error: null }),
    getUser: async (jwt?: string) => {
      const token = jwt || this.token || readSession()?.access_token || "";
      if (!token) return { data: { user: null }, error: null };
      try {
        const result = await request<{ user: LocalUser | null }>(`/auth/me`, { method: "GET" }, token, false);
        return { data: { user: result.user }, error: result.user ? null : { message: "Invalid session" } };
      } catch (error) {
        return { data: { user: null }, error: { message: error instanceof Error ? error.message : "Auth unavailable" } };
      }
    },
    setSession: async ({ access_token, refresh_token }: { access_token: string; refresh_token: string }) => {
      const me = await request<{ user: LocalUser | null }>("/auth/me", { method: "GET" }, access_token, false);
      if (!me.user) return { data: { session: null }, error: { message: "Invalid session" } };
      const session: LocalSession = { access_token, refresh_token, user: me.user };
      writeSession(session);
      emit("SIGNED_IN", session);
      return { data: { session }, error: null };
    },
    signOut: async (options?: { scope?: string }) => {
      if (options?.scope === "others") return { error: null };
      writeSession(null);
      emit("SIGNED_OUT", null);
      return { error: null };
    },
    onAuthStateChange: (callback: Listener) => {
      listeners.add(callback);
      const current = readSession();
      queueMicrotask(() => callback(current ? "INITIAL_SESSION" : "INITIAL_SESSION", current));
      return { data: { subscription: { unsubscribe: () => { listeners.delete(callback); } } } };
    },
    updateUser: async ({ password, current_password }: { password: string; current_password?: string }) => {
      const token = this.currentToken() || readSession()?.access_token || "";
      return request<{ data: { user: LocalUser | null }; error: DbError }>(
        "/auth/password",
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ password, current_password }),
        },
        token,
        false,
      );
    },
    admin: {
      createUser: async (input: { email: string; password: string; email_confirm?: boolean; user_metadata?: { full_name?: string | null | undefined } }) => {
        return request<{ data: { user: { id: string; email: string } | null }; error: DbError }>(
          "/auth/admin/users",
          { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(input) },
          null,
          true,
        );
      },
      updateUserById: async (id: string, patch: { ban_duration?: string }) => {
        return request<{ data: { user: { id: string } | null }; error: DbError }>(
          `/auth/admin/users/${id}`,
          { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(patch) },
          null,
          true,
        );
      },
      deleteUser: async (id: string) => {
        return request<{ data: { user: null }; error: DbError }>(`/auth/admin/users/${id}`, { method: "DELETE" }, null, true);
      },
    },
  };
}

export function localBrowser(): LocalClient {
  return new LocalClient(null, false, true);
}

export function localAdmin(): LocalClient {
  return new LocalClient(null, true);
}

export function localUser(authorization: string): LocalClient {
  const token = authorization.replace(/^Bearer\s+/i, "");
  return new LocalClient(token, false);
}
