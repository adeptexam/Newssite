import { confirmDialog } from "@/components/ConfirmDialog";
import { adminTimeAgo, adminNumber } from "@/lib/adminLanguage";
import { Fragment, useEffect, useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import { Check, CornerDownRight, History, Loader2, MessageSquare, Reply, Search, Trash2, X, RotateCcw } from "lucide-react";
import { toast } from "sonner";
import {
  useAdminComments,
  useModerateComment,
  useRemoveComment,
  useReplyToComment,
  type AdminComment,
  type CommentStatus,
} from "@/hooks/useAdminComments";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";

const FILTERS = [
  { key: "all", label: "All" },
  { key: "pending", label: "Pending" },
  { key: "approved", label: "Approved" },
  { key: "rejected", label: "Rejected" },
  { key: "trash", label: "Trash" },
] as const;
type FilterKey = (typeof FILTERS)[number]["key"];
const PAGE_SIZE = 20;
const field = "rounded-md border border-border bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20";
const pill: Record<string, string> = {
  approved: "bg-accent/10 text-accent", rejected: "bg-destructive/10 text-destructive",
  pending: "bg-secondary text-foreground", trash: "bg-muted text-muted-foreground line-through",
};

/** WordPress-style comment moderation: numbered table, filters, bulk actions and inline replies. */
const AdminComments = () => {
  const { user } = useAuth();
  const { data: comments = [], isLoading } = useAdminComments();
  const moderate = useModerateComment();
  const remove = useRemoveComment();
  const reply = useReplyToComment();
  const [filter, setFilter] = useState<FilterKey>("all");
  const [q, setQ] = useState("");
  const [postFilter, setPostFilter] = useState("");
  const [range, setRange] = useState<"all" | "1" | "7" | "30">("all");
  const [sort, setSort] = useState<"new" | "old">("new");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<string[]>([]);
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");

  const top = useMemo(() => comments.filter((c) => !c.parent_id), [comments]);
  const counts = useMemo(() => ({
    all: top.filter((c) => c.status !== "trash").length,
    pending: top.filter((c) => c.status === "pending").length,
    approved: top.filter((c) => c.status === "approved").length,
    rejected: top.filter((c) => c.status === "rejected").length,
    trash: top.filter((c) => c.status === "trash").length,
  }), [top]);
  const repliesOf = useMemo(() => {
    const map = new Map<string, AdminComment[]>();
    comments.forEach((c) => { if (c.parent_id) map.set(c.parent_id, [...(map.get(c.parent_id) ?? []), c]); });
    return map;
  }, [comments]);
  const posts = useMemo(() => {
    const m = new Map<string, string>();
    top.forEach((c) => { if (c.posts?.title) m.set(c.post_id, c.posts.title); });
    return [...m.entries()].sort((a, b) => a[1].localeCompare(b[1]));
  }, [top]);

  const filtered = useMemo(() => {
    const since = range === "all" ? 0 : Date.now() - Number(range) * 86400000;
    const term = q.trim().toLowerCase();
    return top
      .filter((c) => (filter === "all" ? c.status !== "trash" : c.status === filter))
      .filter((c) => !postFilter || c.post_id === postFilter)
      .filter((c) => !since || new Date(c.created_at).getTime() >= since)
      .filter((c) => !term || `${c.author_name} ${c.body} ${c.posts?.title ?? ""}`.toLowerCase().includes(term))
      .sort((a, b) => (sort === "new" ? b.created_at.localeCompare(a.created_at) : a.created_at.localeCompare(b.created_at)));
  }, [top, filter, postFilter, range, q, sort]);
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const rows = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  useEffect(() => { setPage(1); setSelected([]); }, [filter, postFilter, range, q, sort]);

  const setStatus = (ids: string[], status: CommentStatus, msg: string) =>
    Promise.all(ids.map((id) => moderate.mutateAsync({ id, status })))
      .then(() => { toast.success(msg); setSelected([]); })
      .catch(() => toast.error("Unable to update some comments."));

  const deleteForever = async (ids: string[]) => {
    if (!await confirmDialog(`Permanently delete ${ids.length} comment(s)? This can't be undone.`, { title: "Delete permanently?", confirmLabel: "Delete", destructive: true })) return;
    await Promise.all(ids.map((id) => remove.mutateAsync(id))).then(() => toast.success("Deleted.")).catch(() => toast.error("Unable to delete."));
    setSelected([]);
  };

  const sendReply = async (c: AdminComment) => {
    if (!user || !replyBody.trim()) return;
    try {
      await reply.mutateAsync({ postId: c.post_id, parentId: c.id, body: replyBody.trim(), authorName: (user.user_metadata?.["full_name"] as string) || user.email?.split("@")[0] || "सम्पादक", userId: user.id });
      if (c.status === "pending") await moderate.mutateAsync({ id: c.id, status: "approved" });
      setReplyBody(""); setReplyTo(null); toast.success("Reply published.");
    } catch { toast.error("Unable to send the reply."); }
  };

  const act = "inline-flex items-center gap-1 rounded-md px-2 py-1 text-xs font-semibold transition-colors";

  return (
    <div className="space-y-5">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-foreground">Comments</h1>
          <p className="text-sm text-muted-foreground">Reader comments are approved automatically; spam, vulgar or sexual comments wait in Pending for review.</p>
        </div>
        <Link to="/admin/comments/history" className="inline-flex items-center gap-1.5 rounded-lg border border-border px-4 py-2 text-sm font-semibold text-muted-foreground hover:border-accent hover:text-accent">
          <History className="h-4 w-4" /> History
        </Link>
      </header>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {(["pending", "approved", "rejected", "trash"] as const).map((k) => (
          <button key={k} onClick={() => setFilter(k)} className={`rounded-lg border bg-card p-4 text-left transition-colors hover:border-accent ${filter === k ? "border-accent ring-2 ring-accent/20" : "border-border"}`}>
            <p className="text-2xl font-extrabold text-foreground">{adminNumber(counts[k])}</p>
            <p className="text-xs font-semibold text-muted-foreground">{FILTERS.find((f) => f.key === k)?.label}</p>
          </button>
        ))}
      </div>

      <div className="space-y-3 rounded-lg border border-border bg-card p-3">
        <nav className="flex flex-wrap gap-1 text-sm" aria-label="Comment status">
          {FILTERS.map((f) => (
            <button key={f.key} onClick={() => setFilter(f.key)} className={`rounded-md px-3 py-1.5 font-semibold ${filter === f.key ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-secondary"}`}>
              {f.label} <span className="opacity-70">({adminNumber(counts[f.key])})</span>
            </button>
          ))}
        </nav>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-[1fr_220px_150px_150px]">
          <label className="relative"><Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search name, comment or post" aria-label="Search comments" className={`${field} w-full pl-9`} /></label>
          <select aria-label="Filter by post" value={postFilter} onChange={(e) => setPostFilter(e.target.value)} className={field}><option value="">All posts</option>{posts.map(([id, t]) => <option key={id} value={id}>{t.slice(0, 60)}</option>)}</select>
          <select aria-label="Filter by date" value={range} onChange={(e) => setRange(e.target.value as typeof range)} className={field}><option value="all">Any time</option><option value="1">Last 24 hours</option><option value="7">Last 7 days</option><option value="30">Last 30 days</option></select>
          <select aria-label="Sort" value={sort} onChange={(e) => setSort(e.target.value as typeof sort)} className={field}><option value="new">Newest first</option><option value="old">Oldest first</option></select>
        </div>
      </div>

      {selected.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 rounded-md border border-border bg-secondary/50 px-3 py-2 text-sm">
          <b>{selected.length} selected</b>
          {filter === "trash" ? (
            <>
              <Button size="sm" variant="outline" onClick={() => setStatus(selected, "pending", "Restored.")}><RotateCcw className="h-3.5 w-3.5" /> Restore</Button>
              <Button size="sm" variant="destructive" onClick={() => deleteForever(selected)}><Trash2 className="h-3.5 w-3.5" /> Delete Permanently</Button>
            </>
          ) : (
            <>
              <Button size="sm" onClick={() => setStatus(selected, "approved", "Approved.")}><Check className="h-3.5 w-3.5" /> Approve</Button>
              <Button size="sm" variant="outline" onClick={() => setStatus(selected, "rejected", "Rejected.")}><X className="h-3.5 w-3.5" /> Reject</Button>
              <Button size="sm" variant="outline" onClick={() => setStatus(selected, "trash", "Moved to Trash.")}><Trash2 className="h-3.5 w-3.5" /> Trash</Button>
            </>
          )}
        </div>
      )}

      {isLoading ? (
        <div className="grid place-items-center py-20"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>
      ) : !filtered.length ? (
        <div className="rounded-xl border border-border bg-card p-12 text-center"><MessageSquare className="mx-auto h-8 w-8 text-muted-foreground" /><p className="mt-3 text-sm text-muted-foreground">No comments found.</p></div>
      ) : (
        <div className="overflow-x-auto rounded-lg border border-border bg-card">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="bg-secondary/60 text-left text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                <th className="w-10 px-3 py-3"><input type="checkbox" aria-label="Select all on this page" checked={rows.length > 0 && rows.every((r) => selected.includes(r.id))} onChange={(e) => setSelected(e.target.checked ? rows.map((r) => r.id) : [])} /></th>
                <th className="w-12 px-3 py-3">SN</th>
                <th className="w-56 px-3 py-3">Post Title</th>
                <th className="px-3 py-3">Comment</th>
                <th className="w-28 px-3 py-3">Status</th>
                <th className="w-[300px] px-3 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((c, i) => {
                const replies = repliesOf.get(c.id) ?? [];
                return (
                  <Fragment key={c.id}>
                    <tr className={`align-top hover:bg-muted/40 ${c.status === "pending" ? "bg-secondary/30" : ""}`}>
                      <td className="px-3 py-3"><input type="checkbox" aria-label={`Select comment by ${c.author_name}`} checked={selected.includes(c.id)} onChange={(e) => setSelected((s) => e.target.checked ? [...s, c.id] : s.filter((x) => x !== c.id))} /></td>
                      <td className="px-3 py-3 font-semibold text-muted-foreground">{(page - 1) * PAGE_SIZE + i + 1}</td>
                      <td className="px-3 py-3">
                        {c.posts?.slug ? <Link to={`/post/${c.posts.slug}`} target="_blank" className="line-clamp-2 font-semibold text-accent hover:underline">{c.posts.title}</Link> : <span className="text-muted-foreground">—</span>}
                      </td>
                      <td className="px-3 py-3">
                        <p className="text-xs"><b className="text-foreground">{c.author_name}</b> <span className="text-muted-foreground">· {adminTimeAgo(c.created_at)}{replies.length > 0 && ` · ${replies.length} repl${replies.length > 1 ? "ies" : "y"}`}</span></p>
                        <p className="mt-1 whitespace-pre-line break-words leading-relaxed text-foreground">{c.body}</p>
                      </td>
                      <td className="px-3 py-3"><span className={`rounded-sm px-2 py-0.5 text-xs font-semibold capitalize ${pill[c.status]}`}>{c.status}</span></td>
                      <td className="px-3 py-3">
                        <div className="flex flex-wrap justify-end gap-1">
                          {c.status !== "approved" && <button onClick={() => setStatus([c.id], "approved", "Comment approved.")} className={`${act} bg-accent text-accent-foreground hover:bg-accent/90`}><Check className="h-3.5 w-3.5" /> Approve</button>}
                          {c.status !== "rejected" && c.status !== "trash" && <button onClick={() => setStatus([c.id], "rejected", "Comment rejected.")} className={`${act} border border-border hover:border-accent hover:text-accent`}><X className="h-3.5 w-3.5" /> Reject</button>}
                          {c.status !== "trash" && <button onClick={() => { setReplyTo(replyTo === c.id ? null : c.id); setReplyBody(""); }} className={`${act} border border-border hover:border-accent hover:text-accent`}><Reply className="h-3.5 w-3.5" /> Reply</button>}
                          {c.status !== "trash"
                            ? <button onClick={() => setStatus([c.id], "trash", "Moved to Trash.")} className={`${act} border border-border text-destructive hover:border-destructive`}><Trash2 className="h-3.5 w-3.5" /> Trash</button>
                            : <button onClick={() => deleteForever([c.id])} className={`${act} border border-border text-destructive hover:border-destructive`}><Trash2 className="h-3.5 w-3.5" /> Delete</button>}
                        </div>
                      </td>
                    </tr>
                    {(replies.length > 0 || replyTo === c.id) && (
                      <tr><td /><td /><td colSpan={4} className="px-3 pb-4">
                        {replies.map((r) => (
                          <div key={r.id} className="mt-2 flex items-start gap-2 rounded-md border border-border bg-secondary/40 p-3 text-sm">
                            <CornerDownRight className="mt-0.5 h-3.5 w-3.5 shrink-0 text-accent" />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs"><b>{r.author_name}</b>{r.is_staff_reply && <span className="ml-1.5 rounded-sm bg-accent/10 px-1.5 py-0.5 font-semibold text-accent">Editor</span>} <span className="text-muted-foreground">· {adminTimeAgo(r.created_at)}</span></p>
                              <p className="mt-1 whitespace-pre-line">{r.body}</p>
                            </div>
                            <button onClick={async () => { if (await confirmDialog("Permanently delete this reply?")) remove.mutate(r.id, { onSuccess: () => toast.success("Deleted.") }); }} className="text-muted-foreground hover:text-destructive" aria-label="Delete reply"><Trash2 className="h-3.5 w-3.5" /></button>
                          </div>
                        ))}
                        {replyTo === c.id && (
                          <div className="mt-2">
                            <textarea autoFocus value={replyBody} onChange={(e) => setReplyBody(e.target.value)} rows={3} maxLength={1000} placeholder="Write an editorial reply…" aria-label="Reply" className="w-full resize-y rounded-lg border border-input bg-background p-3 text-sm outline-hidden focus:ring-2 focus:ring-ring" />
                            <div className="mt-2 flex justify-end gap-2">
                              <Button size="sm" variant="outline" onClick={() => setReplyTo(null)}>Cancel</Button>
                              <Button size="sm" onClick={() => sendReply(c)} disabled={!replyBody.trim() || reply.isPending}>{c.status === "pending" ? "Approve & Reply" : "Reply"}</Button>
                            </div>
                          </div>
                        )}
                      </td></tr>
                    )}
                  </Fragment>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {pages > 1 && (
        <div className="flex items-center justify-between text-sm text-muted-foreground">
          <span>{filtered.length} comments · page {page} of {pages}</span>
          <div className="flex gap-2">
            <Button size="sm" variant="outline" disabled={page === 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
            <Button size="sm" variant="outline" disabled={page === pages} onClick={() => setPage((p) => p + 1)}>Next</Button>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminComments;
