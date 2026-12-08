import { useEffect, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { Loader2, Save } from "lucide-react";
import { toast } from "sonner";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { ADMIN_ASSIGNABLE, ROLES, manageUser, type Role } from "@/pages/admin/AdminUsers";
import type { CustomRole } from "./RolePermissionsPanel";

export type ManagedUser = {
  id: string; full_name: string | null; email: string | null; phone: string | null; avatar_url: string | null;
  created_at: string; role: Role; trashed: boolean; custom_role_id: string;
};

const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent disabled:opacity-60";

/** Edit a user's details and role from inside their record (roles aren't changed from the list). */
export default function EditUserSheet({ user, onClose, customRoles }: { user: ManagedUser | null; onClose: () => void; customRoles: CustomRole[] }) {
  const { isSuperadmin } = useAuth();
  const qc = useQueryClient();
  const [f, setF] = useState({ full_name: "", phone: "", role: "user" as Role, custom_role_id: "" });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (user) setF({ full_name: user.full_name ?? "", phone: user.phone ?? "", role: user.role, custom_role_id: user.custom_role_id });
  }, [user]);

  const save = async () => {
    if (!user) return;
    setBusy(true);
    try {
      await manageUser({ action: "update", user_id: user.id, full_name: f.full_name, phone: f.phone });
      if (f.role !== user.role) {
        // Admins may only manage newsroom roles; the database enforces the same limit.
        let del = supabase.from("user_roles").delete().eq("user_id", user.id).neq("role", f.role);
        if (!isSuperadmin) del = del.in("role", ["editor", "writer", "reporter"]);
        const { error: e1 } = await del;
        if (e1) throw e1;
        if (f.role !== "user" || isSuperadmin) {
          const { error: e2 } = await supabase.from("user_roles").upsert({ user_id: user.id, role: f.role }, { onConflict: "user_id,role", ignoreDuplicates: true });
          if (e2) throw e2;
        }
      }
      if (isSuperadmin && f.custom_role_id !== user.custom_role_id) {
        const { error } = await supabase.from("user_custom_roles").delete().eq("user_id", user.id);
        if (error) throw error;
        if (f.custom_role_id) {
          const { error: e2 } = await supabase.from("user_custom_roles").insert({ user_id: user.id, role_id: f.custom_role_id });
          if (e2) throw e2;
        }
      }
      toast.success("User updated.");
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
      onClose();
    } catch (e) {
      toast.error((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const roleOpts = ROLES.filter((r) => isSuperadmin || ADMIN_ASSIGNABLE.includes(r.key));

  return (
    <Sheet open={!!user} onOpenChange={(o) => !o && onClose()}>
      <SheetContent className="flex w-full flex-col gap-0 overflow-y-auto p-0 sm:max-w-md">
        <SheetHeader className="border-b border-border p-6 text-left">
          <div className="flex items-center gap-3">
            {user?.avatar_url ? <img src={user.avatar_url} alt="" className="h-14 w-14 rounded-full object-cover ring-2 ring-border" />
              : <span className="grid h-14 w-14 place-items-center rounded-full bg-accent-soft text-xl font-bold text-accent">{(user?.full_name || user?.email || "?").slice(0, 1).toUpperCase()}</span>}
            <div className="min-w-0">
              <SheetTitle className="truncate">Edit User</SheetTitle>
              <SheetDescription className="truncate">{user?.email}</SheetDescription>
            </div>
          </div>
        </SheetHeader>
        <div className="flex-1 space-y-5 p-6">
          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Account</h3>
            <label className="block text-sm font-semibold">Display name<input value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} maxLength={100} className={`${field} mt-1`} /></label>
            <label className="block text-sm font-semibold">Email<input value={user?.email ?? ""} disabled className={`${field} mt-1`} /></label>
            <label className="block text-sm font-semibold">Contact number<input value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} inputMode="tel" placeholder="+977 98XXXXXXXX" maxLength={30} className={`${field} mt-1`} /></label>
          </section>
          <section className="space-y-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Role</h3>
            <div className="grid gap-2">
              {roleOpts.map((r) => (
                <label key={r.key} className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors ${f.role === r.key ? "border-accent bg-accent-soft" : "border-border hover:bg-secondary"}`}>
                  <input type="radio" name="role" checked={f.role === r.key} onChange={() => setF({ ...f, role: r.key })} className="mt-1 accent-[hsl(var(--accent))]" />
                  <span><span className="block text-sm font-semibold">{r.label}</span><span className="block text-xs text-muted-foreground">{r.desc}</span></span>
                </label>
              ))}
            </div>
            {customRoles.length > 0 && (
              <label className="block text-sm font-semibold">Custom role
                <select value={f.custom_role_id} onChange={(e) => setF({ ...f, custom_role_id: e.target.value })} className={`${field} mt-1`}>
                  <option value="">No custom role</option>
                  {customRoles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </label>
            )}
            <Link to="/admin/roles" className="inline-block text-xs font-semibold text-accent hover:underline">Review what each role can do →</Link>
          </section>
        </div>
        <div className="sticky bottom-0 z-10 flex justify-end gap-2 border-t border-border bg-card p-4">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button onClick={save} disabled={busy}>{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />} Update User</Button>
        </div>
      </SheetContent>
    </Sheet>
  );
}
