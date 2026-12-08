import { Link } from "@/lib/router-compat";
import { ArrowLeft } from "lucide-react";
import RolePermissionsPanel from "@/components/admin/RolePermissionsPanel";
import { useAuth } from "@/hooks/useAuth";

/** Dedicated Roles & Permissions screen (moved out of the Users list). */
const AdminRoles = () => {
  const { isSuperadmin } = useAuth();
  return (
    <div className="space-y-6">
      <div>
        <Link to="/admin/users" className="inline-flex items-center gap-1 text-sm font-semibold text-muted-foreground hover:text-accent"><ArrowLeft className="h-4 w-4" /> Users</Link>
        <h1 className="mt-2 text-2xl font-extrabold text-foreground">Roles & Permissions</h1>
        <p className="mt-1 text-sm text-muted-foreground">
          {isSuperadmin ? "Set what each role can create, view, edit and delete, and build custom roles." : "Review what each role can do. Only a Super Admin can change permissions."}
        </p>
      </div>
      <div className="rounded-lg border border-border bg-card p-4 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">Fixed newsroom rules</p>
        <ul className="mt-2 list-disc space-y-1 pl-5">
          <li>Only Super Admins and Admins can delete posts (single or bulk). Editors, Writers and Reporters can't delete any post, even their own.</li>
          <li>Editors, Writers and Reporters see and edit only their own posts, dashboard reports and analytics. Admins and Super Admins see and edit all.</li>
          <li>Writers publish or schedule their own stories directly. Reporters save drafts and submit them for review; an Editor or Admin publishes them.</li>
          <li>Before a user is deleted, all their posts must be transferred to an active Admin, Editor, Writer or Reporter.</li>
        </ul>
      </div>
      <RolePermissionsPanel editable={isSuperadmin} />
    </div>
  );
};

export default AdminRoles;
