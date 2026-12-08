import { TableRowsSkeleton } from "@/components/Skeletons";
import { manageUserFn } from "@/lib/manage-user.functions";
import { invokeServerFn } from "@/lib/invokeServerFn";
import { adminNumber } from "@/lib/adminLanguage";
import { Link } from "@/lib/router-compat";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { KeyRound, Loader2, Pencil, RotateCcw, Search, Trash2, UserPlus, Users, XCircle } from "lucide-react";
import { useCustomRoles } from "@/components/admin/RolePermissionsPanel";
import DeleteUserDialog from "@/components/admin/DeleteUserDialog";
import CreateUserDialog from "@/components/admin/CreateUserDialog";
import EditUserSheet, { type ManagedUser } from "@/components/admin/EditUserSheet";
import { confirmDialog } from "@/components/ConfirmDialog";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";

export type Role = "superadmin" | "admin" | "editor" | "writer" | "reporter" | "user";

export const ROLES: { key: Role; label: string; desc: string; tone: string }[] = [
  { key: "superadmin", label: "Super Admin", desc: "All permissions, including role management", tone: "bg-destructive/10 text-destructive" },
  { key: "admin", label: "Administrator", desc: "Manage content, ads, settings and deletions", tone: "bg-accent/15 text-accent" },
  { key: "editor", label: "Editor", desc: "Write, edit and publish posts; moderate comments", tone: "bg-primary/10 text-primary" },
  { key: "writer", label: "Writer", desc: "Write, edit and publish own stories directly", tone: "bg-accent-soft text-accent" },
  { key: "reporter", label: "Reporter", desc: "Save own drafts or submit posts for review", tone: "bg-secondary text-primary" },
  { key: "user", label: "Reader", desc: "Comment, follow categories and receive search alerts", tone: "bg-secondary text-muted-foreground" },
];

const RANK: Record<Role, number> = { superadmin: 0, admin: 1, editor: 2, writer: 3, reporter: 4, user: 5 };
export const ADMIN_ASSIGNABLE: Role[] = ["editor", "writer", "reporter", "user"];
const primaryRole = (roles: Role[]): Role => [...roles].sort((a, b) => RANK[a] - RANK[b])[0] ?? "user";

/** Calls the server-side user manager, which re-checks the caller's role. */
export async function manageUser(body: Record<string, unknown>) {
  const { data, error } = await invokeServerFn(manageUserFn, body);
  const msg = (data as { error?: string | undefined } | null)?.error;
  if (error || msg) throw new Error(msg || "The account couldn't be updated.");
}

const AdminUsers = () => {
  const { user: me, isSuperadmin } = useAuth();
  const qc = useQueryClient();
  const [q, setQ] = useState("");
  const [tab, setTab] = useState<Role | "all" | "trash">("all");
  const [creating, setCreating] = useState(false);
  const [editing, setEditing] = useState<ManagedUser | null>(null);
  const [deleting, setDeleting] = useState<ManagedUser | null>(null);
  const { data: customRoles = [] } = useCustomRoles();

  const { data: rows = [], isLoading } = useQuery({
    queryKey: ["admin", "users"],
    queryFn: async (): Promise<ManagedUser[]> => {
      const [{ data: profiles, error }, { data: roles }, { data: status }, { data: grants }] = await Promise.all([
        supabase.from("profiles").select("id, full_name, email, phone, avatar_url, created_at").order("created_at"),
        supabase.from("user_roles").select("user_id, role"),
        supabase.from("user_account_status").select("user_id, status"),
        supabase.from("user_custom_roles").select("user_id, role_id"),
      ]);
      if (error) throw error;
      return (profiles ?? []).map((p) => {
        const rs = (roles ?? []).filter((r) => r.user_id === p.id).map((r) => r.role as Role);
        return {
          ...p,
          role: primaryRole(rs),
          trashed: (status ?? []).some((s) => s.user_id === p.id && s.status === "trash"),
          custom_role_id: (grants ?? []).find((g) => g.user_id === p.id)?.role_id ?? "",
        };
      });
    },
  });

  const act = useMutation({
    mutationFn: manageUser,
    onSuccess: (_d, v) => {
      toast.success(v["action"] === "trash" ? "User moved to Trash." : v["action"] === "restore" ? "User restored." : "User deleted permanently.");
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
      if (v["action"] === "delete") { setDeleting(null); qc.invalidateQueries({ queryKey: ["admin"] }); qc.invalidateQueries({ queryKey: ["posts"] }); }
    },
    onError: (e) => toast.error((e as Error).message),
  });

  const canManage = (u: ManagedUser) => u.id !== me?.id && (isSuperadmin || ADMIN_ASSIGNABLE.includes(u.role));

  const shown = useMemo(() => {
    const t = q.trim().toLowerCase();
    return rows.filter((u) =>
      (tab === "trash" ? u.trashed : !u.trashed && (tab === "all" || u.role === tab)) &&
      (!t || `${u.full_name ?? ""} ${u.email ?? ""} ${u.phone ?? ""}`.toLowerCase().includes(t)));
  }, [rows, q, tab]);

  const count = (k: typeof tab) => rows.filter((u) => (k === "trash" ? u.trashed : !u.trashed && (k === "all" || u.role === k))).length;
  const tabs: { key: typeof tab; label: string }[] = [{ key: "all", label: "All" }, ...ROLES.map((r) => ({ key: r.key, label: r.label })), { key: "trash", label: "Trash" }];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Users</h1>
          <p className="mt-1 text-sm text-muted-foreground">Add, edit, trash or delete team members and readers. Open a user to change their role.</p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/roles" className="inline-flex items-center gap-2 rounded-lg border border-border bg-card px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary">
            <KeyRound className="h-4 w-4" /> Roles & Permissions
          </Link>
          <button onClick={() => setCreating(true)} className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2.5 text-sm font-bold text-accent-foreground hover:bg-accent/90">
            <UserPlus className="h-4 w-4" /> Add New User
          </button>
        </div>
      </div>

      <div className="ok-surface overflow-hidden">
        <div className="flex flex-wrap items-center gap-x-1 gap-y-2 border-b border-border px-4 pt-3">
          {tabs.map((t) => (
            <button key={t.key} onClick={() => setTab(t.key)}
              className={`-mb-px border-b-2 px-3 pb-2.5 text-sm font-semibold transition-colors ${tab === t.key ? "border-accent text-accent" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
              {t.label} <span className="ml-1 rounded-full bg-secondary px-1.5 py-0.5 text-[11px] tabular-nums">{adminNumber(count(t.key))}</span>
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-3 border-b border-border p-4">
          <div className="relative min-w-[220px] flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by name, email or phone"
              className="w-full rounded-lg border border-border bg-background py-2 pl-9 pr-3 text-sm outline-hidden focus:border-accent" />
          </div>
          <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><Users className="h-4 w-4" /> {adminNumber(shown.length)} users</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="bg-secondary/60 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-3 py-3">Email</th>
                <th className="px-3 py-3">Contact Number</th>
                <th className="px-3 py-3">Role</th>
                <th className="px-3 py-3">Joined</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && <TableRowsSkeleton cols={6} />}
              {!isLoading && !shown.length && <tr><td colSpan={6} className="p-10 text-center text-muted-foreground">No users found.</td></tr>}
              {shown.map((u) => {
                const self = u.id === me?.id;
                const manage = canManage(u);
                const r = ROLES.find((x) => x.key === u.role)!;
                const custom = customRoles.find((c) => c.id === u.custom_role_id);
                return (
                  <tr key={u.id} className={`transition-colors hover:bg-secondary/40 ${u.trashed ? "opacity-70" : ""}`}>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-3">
                        {u.avatar_url ? (
                          <img loading="lazy" decoding="async" src={u.avatar_url} alt="" className="h-10 w-10 shrink-0 rounded-full object-cover ring-2 ring-border" />
                        ) : (
                          <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-accent-soft font-bold text-accent">{(u.full_name || u.email || "?").slice(0, 1).toUpperCase()}</span>
                        )}
                        <div className="min-w-0">
                          <button disabled={!manage} onClick={() => setEditing(u)} className="truncate text-left font-semibold text-foreground enabled:hover:text-accent">
                            {u.full_name || u.email?.split("@")[0] || "—"}
                          </button>
                          {self && <span className="ml-1.5 text-xs text-muted-foreground">(you)</span>}
                          <p className="text-xs text-muted-foreground">@{u.email?.split("@")[0] ?? "user"}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-muted-foreground">{u.email ?? "—"}</td>
                    <td className="px-3 py-3 tabular-nums text-muted-foreground">{u.phone || "—"}</td>
                    <td className="px-3 py-3">
                      <div className="flex flex-wrap gap-1">
                        <span className={`rounded-sm px-2 py-0.5 text-xs font-bold ${r.tone}`}>{r.label}</span>
                        {custom && <span className="rounded-sm border border-border px-2 py-0.5 text-xs font-semibold text-foreground">{custom.name}</span>}
                        {u.trashed && <span className="rounded-sm bg-destructive/10 px-2 py-0.5 text-xs font-bold text-destructive">Trashed</span>}
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-3 py-3 text-muted-foreground">{new Date(u.created_at).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        {!u.trashed ? (
                          <>
                            <button disabled={!manage} onClick={() => setEditing(u)} title={manage ? "Edit" : self ? "Edit your account from your profile page" : "Only a Super Admin can edit this user"} aria-label="Edit"
                              className="rounded-md p-2 text-muted-foreground hover:bg-secondary hover:text-accent disabled:opacity-30"><Pencil className="h-4 w-4" /></button>
                            <button disabled={!manage || act.isPending} title="Move to Trash" aria-label="Move to Trash"
                              onClick={async () => { if (await confirmDialog(`${u.full_name || u.email} won't be able to sign in until restored.`, { title: "Move user to Trash?", confirmLabel: "Move to Trash" })) act.mutate({ action: "trash", user_id: u.id }); }}
                              className="rounded-md p-2 text-muted-foreground hover:bg-destructive/10 hover:text-destructive disabled:opacity-30"><Trash2 className="h-4 w-4" /></button>
                          </>
                        ) : (
                          <>
                            <button disabled={!manage || act.isPending} onClick={() => act.mutate({ action: "restore", user_id: u.id })} title="Restore" aria-label="Restore"
                              className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-accent hover:bg-accent-soft disabled:opacity-30"><RotateCcw className="h-3.5 w-3.5" /> Restore</button>
                            <button disabled={!manage || act.isPending} title="Delete permanently" aria-label="Delete permanently"
                              onClick={() => setDeleting(u)}
                              className="inline-flex items-center gap-1 rounded-md px-2 py-1.5 text-xs font-semibold text-destructive hover:bg-destructive/10 disabled:opacity-30"><XCircle className="h-3.5 w-3.5" /> Delete</button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      <DeleteUserDialog user={deleting} users={rows} defaultOwner={me?.id} pending={act.isPending}
        onClose={() => setDeleting(null)} onConfirm={(to) => deleting && act.mutate({ action: "delete", user_id: deleting.id, reassign_to: to })} />
      <EditUserSheet user={editing} onClose={() => setEditing(null)} customRoles={isSuperadmin ? customRoles : []} />
      <CreateUserDialog open={creating} onOpenChange={setCreating} roles={ROLES.filter((r) => isSuperadmin || ADMIN_ASSIGNABLE.includes(r.key))} customRoles={isSuperadmin ? customRoles : []} />
    </div>
  );
};

export default AdminUsers;
