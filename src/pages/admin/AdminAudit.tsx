import { TableRowsSkeleton } from "@/components/Skeletons";
import { adminTimeAgo } from "@/lib/adminLanguage";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { History } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";


const ENTITY_LABEL: Record<string, string> = {
  user_roles: "User Roles", user_custom_roles: "Custom Role Assignments", custom_roles: "Custom Roles",
  role_permissions: "Role Permissions", categories: "Category", site_settings: "Settings", ads: "Ads", posts: "Posts",
};
const ACTION_LABEL: Record<string, string> = { insert: "Created", update: "Updated", delete: "Deleted." };

/** Who changed roles, settings, categories and ads — admins only. */
const AdminAudit = () => {
  const { isAdmin } = useAuth();
  const [entity, setEntity] = useState("all");
  const { data = [], isLoading } = useQuery({
    queryKey: ["admin", "audit"],
    enabled: isAdmin,
    queryFn: async () => {
      const { data, error } = await supabase.from("audit_logs").select("*").order("created_at", { ascending: false }).limit(300);
      if (error) throw error;
      return data ?? [];
    },
  });
  const userIds = useMemo(() => [...new Set(data.map((r) => r.user_id).filter(Boolean))] as string[], [data]);
  const { data: names = {} } = useQuery({
    queryKey: ["admin", "audit-names", userIds],
    enabled: userIds.length > 0,
    queryFn: async () => {
      const { data } = await supabase.from("profiles").select("id,full_name,email").in("id", userIds);
      return Object.fromEntries((data ?? []).map((p) => [p.id, p.full_name || p.email || "—"]));
    },
  });
  const rows = entity === "all" ? data : data.filter((r) => r.entity_type === entity);

  if (!isAdmin) return <p className="text-muted-foreground">This page is available to administrators only.</p>;

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-extrabold text-foreground"><History className="h-6 w-6" /> Activity Log</h1>
          <p className="text-sm text-muted-foreground">Records of role, setting, category and ad changes, and post deletions.</p>
        </div>
        <select value={entity} onChange={(e) => setEntity(e.target.value)} className="rounded-lg border border-border bg-background px-3 py-2 text-sm">
          <option value="all">All</option>
          {Object.entries(ENTITY_LABEL).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
      </header>
      <div className="overflow-x-auto rounded-lg border border-border bg-card">
        <table className="w-full text-sm">
          <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
            <tr><th className="p-3">Time</th><th className="p-3">User</th><th className="p-3">Action</th><th className="p-3">Details</th></tr>
          </thead>
          <tbody>
            {isLoading && <TableRowsSkeleton cols={4} />}
            {!isLoading && !rows.length && <tr><td colSpan={4} className="p-6 text-center text-muted-foreground">No activity yet.</td></tr>}
            {rows.map((r) => {
              const d = (r.details ?? {}) as Record<string, unknown>;
              const summary = String(d["name"] ?? d["name_np"] ?? d["title"] ?? d["key"] ?? d["role"] ?? d["slot"] ?? "");
              return (
                <tr key={r.id} className="border-t border-border">
                  <td className="whitespace-nowrap p-3 text-muted-foreground" title={new Date(r.created_at).toLocaleString()}>{adminTimeAgo(r.created_at)}</td>
                  <td className="p-3 font-medium">{r.user_id ? names[r.user_id] ?? "…" : "System"}</td>
                  <td className="p-3">{ENTITY_LABEL[r.entity_type] ?? r.entity_type} <span className="text-muted-foreground">{ACTION_LABEL[r.action] ?? r.action}</span></td>
                  <td className="max-w-xs truncate p-3 text-muted-foreground">{summary}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default AdminAudit;
