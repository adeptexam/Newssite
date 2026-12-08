import { useState } from "react";
import { createUser } from "@/lib/create-user.functions";
import { invokeServerFn } from "@/lib/invokeServerFn";
import { useQueryClient } from "@tanstack/react-query";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import type { CustomRole } from "./RolePermissionsPanel";

const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent";

type Props = {
  open: boolean;
  onOpenChange: (v: boolean) => void;
  roles: { key: string; label: string }[];
  customRoles: CustomRole[];
};

const CreateUserDialog = ({ open, onOpenChange, roles, customRoles }: Props) => {
  const qc = useQueryClient();
  const [f, setF] = useState({ full_name: "", email: "", password: "", role: roles[0]?.key ?? "user", custom_role_id: "" });
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data, error } = await invokeServerFn(createUser, { ...f, custom_role_id: f.custom_role_id || undefined });
      const msg = (data as { error?: string | undefined } | null)?.error;
      if (error || msg) throw new Error(msg || "Unable to create the account.");
      toast.success(`${f.email} account created.`);
      qc.invalidateQueries({ queryKey: ["admin", "users"] });
      setF({ full_name: "", email: "", password: "", role: roles[0]?.key ?? "user", custom_role_id: "" });
      onOpenChange(false);
    } catch (err) {
      toast.error((err as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Add New User</DialogTitle>
          <DialogDescription>The account is activated immediately. Share the email and initial password securely with its owner.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="space-y-3">
          <label className="block space-y-1"><span className="text-sm font-semibold">Full Name</span>
            <input className={field} value={f.full_name} onChange={(e) => setF({ ...f, full_name: e.target.value })} required maxLength={100} /></label>
          <label className="block space-y-1"><span className="text-sm font-semibold">Email</span>
            <input type="email" className={field} value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required /></label>
          <label className="block space-y-1"><span className="text-sm font-semibold">Initial Password</span>
            <input type="password" autoComplete="new-password" className={field} value={f.password} minLength={8} onChange={(e) => setF({ ...f, password: e.target.value })} required placeholder="At least 8 characters" /></label>
          <label className="block space-y-1"><span className="text-sm font-semibold">Role</span>
            <select className={field} value={f.role} onChange={(e) => setF({ ...f, role: e.target.value })}>
              {roles.map((r) => <option key={r.key} value={r.key}>{r.label}</option>)}
            </select></label>
          {customRoles.length > 0 && (
            <label className="block space-y-1"><span className="text-sm font-semibold">Custom Role (optional)</span>
              <select className={field} value={f.custom_role_id} onChange={(e) => setF({ ...f, custom_role_id: e.target.value })}>
                <option value="">— None —</option>
                {customRoles.map((r) => <option key={r.id} value={r.id}>{r.name}</option>)}
              </select></label>
          )}
          <DialogFooter className="pt-2">
            <button type="button" onClick={() => onOpenChange(false)} className="rounded-lg border border-border px-4 py-2 text-sm font-semibold">Cancel</button>
            <button disabled={busy} className="inline-flex items-center gap-2 rounded-lg bg-accent px-4 py-2 text-sm font-bold text-accent-foreground disabled:opacity-60">
              {busy && <Loader2 className="h-4 w-4 animate-spin" />} Add New User
            </button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default CreateUserDialog;
