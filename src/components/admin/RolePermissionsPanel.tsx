import { confirmDialog } from "@/components/ConfirmDialog";
import { Fragment, useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Loader2, Lock, Pencil, Plus, ShieldCheck, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { ACTION_LABELS, BASE_PERMISSIONS, MODULES, normalize, type Action, type Role } from "@/lib/permissions";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from "@/components/ui/dialog";

const BUILT_IN: { key: Role; label: string }[] = [
  { key: "superadmin", label: "Super Admin" },
  { key: "admin", label: "Administrator" },
  { key: "editor", label: "Editor" },
  { key: "writer", label: "Writer" },
  { key: "reporter", label: "Reporter" },
  { key: "user", label: "Reader" },
];

export type CustomRole = { id: string; name: string; description: string | null; permissions: string[] };

export function useCustomRoles() {
  return useQuery({
    queryKey: ["admin", "custom-roles"],
    queryFn: async () => {
      const { data, error } = await supabase.from("custom_roles").select("id,name,description,permissions").order("created_at");
      if (error) throw error;
      return (data ?? []) as CustomRole[];
    },
  });
}

const Tick = ({ on, locked, onClick, label }: { on: boolean; locked?: boolean | undefined; onClick?: (() => void) | undefined; label: string }) => (
  <button type="button" disabled={locked || !onClick} onClick={onClick} aria-pressed={on} aria-label={label}
    className={`mx-auto grid h-7 w-7 place-items-center rounded-md border transition-colors ${on ? "border-accent bg-accent text-accent-foreground" : "border-border bg-background text-transparent hover:border-accent"} ${locked ? "cursor-not-allowed opacity-70" : ""}`}>
    {locked && on ? <Lock className="h-3.5 w-3.5" /> : <Check className="h-4 w-4" />}
  </button>
);

const RolePermissionsPanel = ({ editable }: { editable: boolean }) => {
  const qc = useQueryClient();
  const { data: custom = [] } = useCustomRoles();
  const { data: extras = {} } = useQuery({
    queryKey: ["admin", "role-permissions"],
    queryFn: async () => {
      const { data } = await supabase.from("role_permissions").select("role,permissions");
      return Object.fromEntries((data ?? []).map((r) => [r.role, r.permissions as string[]])) as Record<string, string[]>;
    },
  });
  const [draft, setDraft] = useState<Record<string, string[]>>({});
  useEffect(() => setDraft(Object.fromEntries(Object.entries(extras).map(([k, v]) => [k, normalize(v)]))), [extras]);
  const dirty = JSON.stringify(draft) !== JSON.stringify(Object.fromEntries(Object.entries(extras).map(([k, v]) => [k, normalize(v)])));

  const toggleExtra = (role: Role, perm: string) =>
    setDraft((d) => {
      const cur = d[role] ?? [];
      return { ...d, [role]: cur.includes(perm) ? cur.filter((p) => p !== perm) : [...cur, perm] };
    });

  const saveMatrix = useMutation({
    mutationFn: async () => {
      const rows = (["editor", "writer", "reporter", "user"] as Role[]).map((role) => ({ role, permissions: draft[role] ?? [], updated_at: new Date().toISOString() }));
      const { error } = await supabase.from("role_permissions").upsert(rows);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Permissions updated."); qc.invalidateQueries({ queryKey: ["admin", "role-permissions"] }); },
    onError: (e) => toast.error((e as Error).message),
  });

  const [edit, setEdit] = useState<Partial<CustomRole> | null>(null);
  const saveRole = useMutation({
    mutationFn: async (r: Partial<CustomRole>) => {
      const row = { name: r.name!.trim(), description: r.description?.trim() || null, permissions: r.permissions ?? [], updated_at: new Date().toISOString() };
      const { error } = r.id ? await supabase.from("custom_roles").update(row).eq("id", r.id) : await supabase.from("custom_roles").insert(row);
      if (error) throw error;
    },
    onSuccess: () => { toast.success("Custom role saved."); setEdit(null); qc.invalidateQueries({ queryKey: ["admin"] }); },
    onError: (e) => toast.error((e as Error).message),
  });
  const delRole = useMutation({
    mutationFn: async (id: string) => { const { error } = await supabase.from("custom_roles").delete().eq("id", id); if (error) throw error; },
    onSuccess: () => { toast.success("Role deleted."); qc.invalidateQueries({ queryKey: ["admin"] }); },
    onError: (e) => toast.error((e as Error).message),
  });

  return (
    <>
      <div className="ok-surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
          <div>
            <h2 className="flex items-center gap-2 font-bold text-foreground"><ShieldCheck className="h-4 w-4 text-accent" /> Role Permissions</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {editable ? "Select extra permissions. Locked base permissions cannot be removed." : "Only a Super Admin can change permissions."}
            </p>
          </div>
          {editable && (
            <div className="flex gap-2">
              <button disabled={!dirty} onClick={() => setDraft(Object.fromEntries(Object.entries(extras).map(([k, v]) => [k, normalize(v)])))} className="rounded-lg border border-border px-3 py-2 text-sm font-semibold disabled:opacity-40">Cancel</button>
              <button disabled={!dirty || saveMatrix.isPending} onClick={() => saveMatrix.mutate()}
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-foreground disabled:opacity-40">
                {saveMatrix.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save Permissions
              </button>
            </div>
          )}
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[640px] text-sm">
            <thead>
              <tr className="text-left text-xs text-muted-foreground">
                <th className="px-4 py-2.5 font-semibold">Permissions</th>
                {BUILT_IN.map((r) => <th key={r.key} className="px-3 py-2.5 text-center font-semibold">{r.label}</th>)}
                {custom.map((r) => <th key={r.id} className="px-3 py-2.5 text-center font-semibold text-accent">{r.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {MODULES.map((m) => (
                <Fragment key={m.key}>
                  <tr className="bg-secondary/60"><td colSpan={1 + BUILT_IN.length + custom.length} className="px-4 py-2 text-xs font-bold uppercase tracking-wide text-accent">{m.label}</td></tr>
                  {(Object.entries(m.actions) as [Action, string][]).map(([a, desc]) => {
                    const key = `${m.key}.${a}`;
                    return (
                      <tr key={key} className="border-t border-border">
                        <td className="px-4 py-2.5 text-foreground"><span className="mr-2 inline-block min-w-[58px] rounded-sm bg-accent/10 px-1.5 py-0.5 text-center text-[11px] font-semibold text-accent">{ACTION_LABELS[a]}</span>{desc}</td>
                        {BUILT_IN.map((r) => {
                          const base = BASE_PERMISSIONS[r.key].includes(key);
                          const extra = (draft[r.key] ?? []).includes(key);
                          const canEdit = editable && !base && ["editor", "writer", "reporter", "user"].includes(r.key);
                          return <td key={r.key} className="px-3 py-2"><Tick on={base || extra} locked={base} label={`${r.label}: ${desc}`} onClick={canEdit ? () => toggleExtra(r.key, key) : undefined} /></td>;
                        })}
                        {custom.map((r) => (
                          <td key={r.id} className="px-3 py-2"><Tick on={normalize(r.permissions).includes(key)} label={`${r.name}: ${desc}`} /></td>
                        ))}
                      </tr>
                    );
                  })}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="ok-surface overflow-hidden">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border p-4">
          <div>
            <h2 className="font-bold text-foreground">Custom Roles</h2>
            <p className="mt-0.5 text-xs text-muted-foreground">Create a named role with selected permissions, then assign it to users.</p>
          </div>
          {editable && (
            <button onClick={() => setEdit({ name: "", description: "", permissions: [] })}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-foreground">
              <Plus className="h-4 w-4" /> Add New Role
            </button>
          )}
        </div>
        <ul className="divide-y divide-border">
          {custom.map((r) => (
            <li key={r.id} className="flex flex-wrap items-center gap-3 px-4 py-3">
              <div className="min-w-[200px] flex-1">
                <p className="text-sm font-semibold text-foreground">{r.name}</p>
                <p className="text-xs text-muted-foreground">{r.description || "—"} · {r.permissions.length} Permissions</p>
              </div>
              {editable && (
                <>
                  <button onClick={() => setEdit({ ...r, permissions: normalize(r.permissions) })} className="rounded-md p-2 text-muted-foreground hover:bg-secondary" aria-label="Edit"><Pencil className="h-4 w-4" /></button>
                  <button onClick={async () => await confirmDialog(`"${r.name}" Delete this role? It will also be removed from assigned users.`) && delRole.mutate(r.id)} className="rounded-md p-2 text-destructive hover:bg-destructive/10" aria-label="Remove"><Trash2 className="h-4 w-4" /></button>
                </>
              )}
            </li>
          ))}
          {!custom.length && <li className="p-6 text-center text-sm text-muted-foreground">No custom roles yet.</li>}
        </ul>
      </div>

      <Dialog open={!!edit} onOpenChange={(o) => !o && setEdit(null)}>
        <DialogContent className="max-h-[90vh] max-w-2xl overflow-y-auto">
          <DialogHeader><DialogTitle>{edit?.id ? "Edit Role" : "Add New Custom Role"}</DialogTitle></DialogHeader>
          {edit && (
            <div className="space-y-4">
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold">Role Name</span>
                <input value={edit.name ?? ""} onChange={(e) => setEdit({ ...edit, name: e.target.value })} placeholder="e.g. Ads Manager"
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent" />
              </label>
              <label className="block space-y-1.5">
                <span className="text-sm font-semibold">Description</span>
                <input value={edit.description ?? ""} onChange={(e) => setEdit({ ...edit, description: e.target.value })}
                  className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent" />
              </label>
              <fieldset className="space-y-3">
                <legend className="mb-2 text-sm font-semibold">Granted Permissions <span className="font-normal text-muted-foreground">(View, create, edit and delete by feature)</span></legend>
                {MODULES.map((m) => {
                  const keys = Object.keys(m.actions).map((a) => `${m.key}.${a}`);
                  const cur = edit.permissions ?? [];
                  const all = keys.every((k) => cur.includes(k));
                  const setPerms = (next: string[]) => setEdit({ ...edit, permissions: next });
                  return (
                    <div key={m.key} className="rounded-lg border border-border">
                      <div className="flex items-center justify-between border-b border-border bg-secondary/60 px-3 py-2">
                        <span className="text-sm font-bold text-foreground">{m.label}</span>
                        <button type="button" onClick={() => setPerms(all ? cur.filter((k) => !keys.includes(k)) : [...new Set([...cur, ...keys])])}
                          className="text-xs font-semibold text-accent hover:underline">{all ? "Deselect All" : "Select All"}</button>
                      </div>
                      <div className="grid gap-1 p-2 sm:grid-cols-2">
                        {(Object.entries(m.actions) as [Action, string][]).map(([a, desc]) => {
                          const k = `${m.key}.${a}`;
                          const on = cur.includes(k);
                          return (
                            <label key={k} className="flex cursor-pointer items-start gap-2 rounded-md px-2 py-1.5 hover:bg-secondary">
                              <input type="checkbox" checked={on} className="mt-0.5 h-4 w-4 accent-[hsl(var(--accent))]"
                                onChange={() => setPerms(on ? cur.filter((x) => x !== k) : [...cur, k])} />
                              <span className="text-sm leading-tight"><b className="font-semibold">{ACTION_LABELS[a]}</b><span className="block text-xs text-muted-foreground">{desc}</span></span>
                            </label>
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </fieldset>
            </div>
          )}
          <DialogFooter>
            <button onClick={() => setEdit(null)} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold">Cancel</button>
            <button disabled={!edit?.name?.trim() || saveRole.isPending} onClick={() => edit && saveRole.mutate(edit)}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-foreground disabled:opacity-50">
              {saveRole.isPending && <Loader2 className="h-4 w-4 animate-spin" />} Save Changes
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default RolePermissionsPanel;
