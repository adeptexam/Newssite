export type Role = "superadmin" | "admin" | "editor" | "writer" | "reporter" | "user";

export type Action = "view" | "create" | "edit" | "delete" | "publish";

export const ACTION_LABELS: Record<Action, string> = {
  view: "View",
  create: "Create",
  edit: "Edit",
  delete: "Delete",
  publish: "Publish",
};

/** Features and the CRUD actions each supports; keys are `${module}.${action}` and match the database checks. */
export const MODULES = [
  { key: "posts", label: "Posts", legacy: ["posts.write", "posts.edit_all"],
    actions: { view: "View all posts and drafts", create: "Create own drafts and submit for review", edit: "Edit other authors’ posts", delete: "Delete posts", publish: "Publish and schedule posts" } },
  { key: "categories", label: "Categories", legacy: ["categories.manage"],
    actions: { create: "Add categories", edit: "Edit and reorder categories", delete: "Delete categories" } },
  { key: "comments", label: "Comments", legacy: ["comments.moderate"],
    actions: { view: "View all comments", edit: "Approve, reject and reply", delete: "Delete comments" } },
  { key: "ads", label: "Ads", legacy: ["ads.manage"],
    actions: { view: "View ads and reports", create: "Create ads", edit: "Edit, activate and deactivate ads", delete: "Delete ads" } },
  { key: "analytics", label: "Analytics", legacy: [],
    actions: { view: "View analytics" } },
  { key: "settings", label: "Settings", legacy: ["settings.manage"],
    actions: { edit: "Edit and save settings" } },
] as const satisfies readonly { key: string; label: string; legacy: readonly string[]; actions: Partial<Record<Action, string>> }[];

export const ACTIONS: Action[] = ["view", "create", "edit", "delete", "publish"];

export const ALL_PERMISSIONS: string[] = MODULES.flatMap((m) => Object.keys(m.actions).map((a) => `${m.key}.${a}`));

/** Old umbrella keys stay valid: each one grants these granular rights. */
export const LEGACY_MAP: Record<string, string[]> = {
  "posts.write": ["posts.create"],
  "posts.edit_all": ["posts.view", "posts.edit", "posts.publish"],
  "posts.delete": ["posts.delete"],
  "categories.manage": ["categories.create", "categories.edit", "categories.delete"],
  "comments.moderate": ["comments.view", "comments.edit", "comments.delete"],
  "ads.manage": ["ads.view", "ads.create", "ads.edit", "ads.delete"],
  "analytics.view": ["analytics.view"],
  "settings.manage": ["settings.edit"],
};

/** Replace legacy keys with their granular equivalents. */
export function normalize(keys: string[]): string[] {
  const out = new Set<string>();
  keys.forEach((k) => (LEGACY_MAP[k] ?? [k]).forEach((x) => out.add(x)));
  return [...out];
}

/** Rights each built-in role always has (enforced by the database's base rules). */
export const BASE_PERMISSIONS: Record<Role, string[]> = {
  superadmin: ALL_PERMISSIONS,
  admin: ALL_PERMISSIONS,
  editor: normalize(["posts.write", "posts.edit_all", "comments.moderate", "analytics.view"]),
  // Writers also publish their own stories directly (database writer policies).
  writer: ["posts.create"],
  reporter: ["posts.create"],
  user: [],
};

/** Effective rights = built-in base + extras granted by the superadmin. */
export function effectivePermissions(roles: Role[], extras: string[]): Set<string> {
  const out = new Set<string>(normalize(extras));
  roles.forEach((r) => BASE_PERMISSIONS[r]?.forEach((p) => out.add(p)));
  return out;
}

/** True when `perm` is held; a legacy umbrella key (e.g. "ads.manage") means "any right in that feature". */
export function hasPerm(perms: Set<string>, perm: string): boolean {
  if (perms.has(perm)) return true;
  if (LEGACY_MAP[perm]) {
    const mod = perm.split(".")[0];
    return [...perms].some((p) => p.startsWith(mod + "."));
  }
  return false;
}
