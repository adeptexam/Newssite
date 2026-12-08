import { adminTimeAgo, adminNumber } from "@/lib/adminLanguage";
import { Link } from "@/lib/router-compat";
import { ArrowLeft, History, Loader2 } from "lucide-react";
import { useCommentHistory } from "@/hooks/useAdminComments";


const LABEL: Record<string, string> = {
  approved: "Approved",
  rejected: "Rejected",
  pending: "Moved to Pending",
};

const TONE: Record<string, string> = {
  approved: "bg-accent/10 text-accent",
  rejected: "bg-destructive/10 text-destructive",
  pending: "bg-secondary text-muted-foreground",
};

const AdminCommentHistory = () => {
  const { data: rows = [], isLoading } = useCommentHistory();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center gap-3">
        <Link
          to="/admin/comments"
          className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-border text-sm font-semibold text-muted-foreground hover:text-accent hover:border-accent"
        >
          <ArrowLeft className="w-4 h-4" /> Comments
        </Link>
        <span className="text-sm text-muted-foreground">
          Total {adminNumber(rows.length)} actions
        </span>
      </div>

      {isLoading ? (
        <div className="grid place-items-center py-20">
          <Loader2 className="w-6 h-6 animate-spin text-accent" />
        </div>
      ) : !rows.length ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center">
          <History className="w-8 h-8 mx-auto text-muted-foreground" />
          <p className="mt-3 text-sm text-muted-foreground">No moderation activity yet.</p>
        </div>
      ) : (
        <div className="overflow-x-auto rounded-xl border border-border bg-card">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-secondary/60 text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left font-bold">Reader</th>
                <th className="px-4 py-3 text-left font-bold">Comments</th>
                <th className="px-4 py-3 text-left font-bold">Posts</th>
                <th className="px-4 py-3 text-left font-bold">actions</th>
                <th className="px-4 py-3 text-left font-bold">Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((c) => (
                <tr key={c.id} className="border-t border-border align-top">
                  <td className="px-4 py-3 font-semibold text-foreground whitespace-nowrap">
                    {c.author_name}
                    {c.is_staff_reply && (
                      <span className="ml-1.5 rounded-sm bg-accent/10 px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                        Editor
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 max-w-[320px] text-foreground/90">
                    <span className="line-clamp-2">{c.body}</span>
                  </td>
                  <td className="px-4 py-3 max-w-[220px]">
                    {c.posts?.slug ? (
                      <Link
                        to={`/post/${c.posts.slug}`}
                        className="text-accent hover:underline line-clamp-2"
                      >
                        {c.posts.title}
                      </Link>
                    ) : (
                      <span className="text-muted-foreground">—</span>
                    )}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap">
                    <span className={`rounded-sm px-2 py-0.5 text-xs font-semibold ${TONE[c.status]}`}>
                      {LABEL[c.status]}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-muted-foreground">
                    {adminTimeAgo(c.moderated_at ?? c.created_at)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminCommentHistory;
