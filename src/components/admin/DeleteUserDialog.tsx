import { useEffect, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Loader2, UserRoundCog } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { supabase } from "@/integrations/supabase/client";
import type { ManagedUser } from "@/components/admin/EditUserSheet";

const RECIPIENTS = ["superadmin", "admin", "editor", "writer", "reporter"];
const ADMINS = ["admin", "superadmin"];

/** WordPress-style delete: every post owned by the user is attributed to another staff account first. */
const DeleteUserDialog = ({ user, users, defaultOwner, pending, onClose, onConfirm }: {
  user: ManagedUser | null;
  users: ManagedUser[];
  defaultOwner?: string | undefined;
  pending: boolean;
  onClose: () => void;
  onConfirm: (reassignTo: string) => void;
}) => {
  const candidates = users.filter((u) => u.id !== user?.id && !u.trashed && RECIPIENTS.includes(u.role));
  const [owner, setOwner] = useState("");
  useEffect(() => {
    if (user) setOwner(candidates.find((c) => c.id === defaultOwner && ADMINS.includes(c.role))?.id ?? candidates.find((c) => c.role === "admin")?.id ?? candidates.find((c) => ADMINS.includes(c.role))?.id ?? candidates[0]?.id ?? "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.id]);

  const { data: count, isLoading } = useQuery({
    queryKey: ["admin", "user-post-count", user?.id],
    enabled: !!user,
    queryFn: async () => {
      const { count, error } = await supabase.from("posts").select("id", { count: "exact", head: true }).eq("author_id", user!.id);
      if (error) throw error;
      return count ?? 0;
    },
  });

  return (
    <Dialog open={!!user} onOpenChange={(o) => !o && !pending && onClose()}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Delete user permanently</DialogTitle>
          <DialogDescription>
            You are deleting <strong className="text-foreground">{user?.full_name || user?.email}</strong>. This can't be undone.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-3 rounded-lg border border-border bg-secondary/40 p-4 text-sm">
          <p className="flex items-center gap-2 font-semibold text-foreground">
            <UserRoundCog className="h-4 w-4 text-accent" />
            {isLoading ? "Counting posts…" : `${count} post${count === 1 ? "" : "s"} owned by this user`}
          </p>
          <label className="block text-xs font-bold uppercase tracking-wide text-muted-foreground" htmlFor="reassign-owner">
            Transfer all content to (Admins, Editors and Reporters)
          </label>
          <select id="reassign-owner" value={owner} onChange={(e) => setOwner(e.target.value)}
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm outline-hidden focus:border-accent">
            {candidates.map((c) => (
              <option key={c.id} value={c.id}>{c.full_name || c.email} — {c.role === "superadmin" ? "Super Admin" : c.role.charAt(0).toUpperCase() + c.role.slice(1)}</option>
            ))}
          </select>
          <p className="text-xs text-muted-foreground">Posts and media library files move to the selected user, and their byline changes to that user's name.</p>
        </div>
        <DialogFooter>
          <Button variant="outline" onClick={onClose} disabled={pending}>Cancel</Button>
          <Button variant="destructive" disabled={!owner || pending || isLoading} onClick={() => onConfirm(owner)}>
            {pending && <Loader2 className="mr-2 h-4 w-4 animate-spin" />} Confirm deletion
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default DeleteUserDialog;
