import { forwardRef, useMemo, useState } from "react";
import { Link } from "@/lib/router-compat";
import { CornerDownRight, MessageCircle, Reply, Trash2 } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAddComment, useComments, useDeleteComment } from "@/hooks/useComments";
import { timeAgoNp, toNepaliDigits } from "@/lib/news";
import { toast } from "@/hooks/use-toast";

const CommentsSection = forwardRef<HTMLElement, { postId?: string | undefined }>(({ postId }, ref) => {
  const { user, isStaff } = useAuth();
  const { data: all = [] } = useComments(postId);
  const add = useAddComment(postId);
  const del = useDeleteComment(postId);
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");

  const comments = useMemo(() => all.filter((c) => !c.parent_id), [all]);
  const repliesOf = useMemo(() => {
    const map = new Map<string, typeof all>();
    all.forEach((c) => {
      if (!c.parent_id) return;
      map.set(c.parent_id, [...(map.get(c.parent_id) ?? []), c]);
    });
    return map;
  }, [all]);

  const authorName =
    (user?.user_metadata?.["full_name"] as string) || user?.email?.split("@")[0] || "पाठक";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || !body.trim()) return;
    try {
      await add.mutateAsync({ body: body.trim(), authorName, userId: user.id });
      setBody("");
      toast({ description: "प्रतिक्रिया पठाइयो — सम्पादकको स्वीकृतिपछि देखिनेछ" });
    } catch {
      toast({ description: "प्रतिक्रिया पठाउन सकिएन", variant: "destructive" });
    }
  };

  const sendReply = async (parentId: string) => {
    if (!user || !replyBody.trim()) return;
    try {
      await add.mutateAsync({ body: replyBody.trim(), authorName, userId: user.id, parentId });
      setReplyBody("");
      setReplyTo(null);
      toast({ description: "जवाफ पठाइयो" });
    } catch {
      toast({ description: "जवाफ पठाउन सकिएन", variant: "destructive" });
    }
  };

  return (
    <section ref={ref} id="comments" className="mt-12 scroll-mt-28">
      <div className="ok-section-heading">
        <h2>
          <MessageCircle className="w-5 h-5 text-accent" />
          प्रतिक्रिया ({toNepaliDigits(comments.length)})
        </h2>
      </div>

      {user ? (
        <form onSubmit={submit} className="ok-surface p-4">
          <textarea
            value={body}
            onChange={(e) => setBody(e.target.value)}
            rows={3}
            maxLength={1000}
            placeholder="यस समाचारबारे तपाईंको विचार लेख्नुहोस्…"
            className="w-full resize-y rounded-lg border border-input bg-background p-3 text-sm outline-hidden focus:ring-2 focus:ring-ring"
          />
          <div className="mt-3 flex items-center justify-between">
            <span className="text-xs text-muted-foreground">
              {toNepaliDigits(body.length)}/{toNepaliDigits(1000)}
            </span>
            <button
              type="submit"
              disabled={!body.trim() || add.isPending}
              className="ok-btn ok-btn-accent text-sm disabled:opacity-50"
            >
              प्रतिक्रिया पठाउनुहोस्
            </button>
          </div>
        </form>
      ) : (
        <div className="ok-surface p-5 text-center">
          <p className="text-sm text-muted-foreground">प्रतिक्रिया लेख्न लगइन गर्नुहोस्।</p>
          <Link to="/auth" className="ok-btn ok-btn-primary text-sm mt-3">
            लगइन गर्नुहोस्
          </Link>
        </div>
      )}

      <ul className="mt-5 space-y-3">
        {comments.map((c) => (
          <li key={c.id} className="ok-surface p-4 flex gap-3">
            <span className="w-9 h-9 shrink-0 rounded-full bg-secondary grid place-items-center text-sm font-extrabold text-foreground">
              {c.author_name.charAt(0)}
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <span className="text-sm font-bold text-foreground">{c.author_name}</span>
                <span className="text-[11px] text-muted-foreground">{timeAgoNp(c.created_at)}</span>
                {(isStaff || c.user_id === user?.id) && (
                  <button
                    onClick={() => del.mutate(c.id)}
                    aria-label="प्रतिक्रिया हटाउनुहोस्"
                    className="ml-auto text-muted-foreground hover:text-destructive transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <p className="mt-1 text-sm leading-relaxed text-foreground/90 whitespace-pre-line">{c.body}</p>

              {user && (
                <button
                  onClick={() => {
                    setReplyTo(replyTo === c.id ? null : c.id);
                    setReplyBody("");
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-[11px] font-bold text-muted-foreground hover:text-accent"
                >
                  <Reply className="w-3 h-3" /> जवाफ
                </button>
              )}

              {(repliesOf.get(c.id) ?? []).map((r) => (
                <div key={r.id} className="mt-3 rounded-lg border border-border bg-secondary/40 p-3">
                  <div className="flex items-center gap-2">
                    <CornerDownRight className="w-3.5 h-3.5 text-accent" />
                    <span className="text-sm font-bold text-foreground">{r.author_name}</span>
                    {r.is_staff_reply && (
                      <span className="rounded-sm bg-accent/10 px-1.5 py-0.5 text-[10px] font-semibold text-accent">
                        सम्पादक
                      </span>
                    )}
                    <span className="text-[11px] text-muted-foreground">{timeAgoNp(r.created_at)}</span>
                    {(isStaff || r.user_id === user?.id) && (
                      <button
                        onClick={() => del.mutate(r.id)}
                        aria-label="जवाफ हटाउनुहोस्"
                        className="ml-auto text-muted-foreground hover:text-destructive transition-colors"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <p className="mt-1 text-sm leading-relaxed text-foreground/90 whitespace-pre-line">
                    {r.body}
                  </p>
                </div>
              ))}

              {replyTo === c.id && (
                <div className="mt-3">
                  <textarea
                    value={replyBody}
                    onChange={(e) => setReplyBody(e.target.value)}
                    rows={2}
                    maxLength={1000}
                    placeholder="जवाफ लेख्नुहोस्…"
                    className="w-full resize-y rounded-lg border border-input bg-background p-3 text-sm outline-hidden focus:ring-2 focus:ring-ring"
                  />
                  <div className="mt-2 flex justify-end gap-2">
                    <button
                      onClick={() => setReplyTo(null)}
                      className="px-3 py-1.5 rounded-lg border border-border text-xs font-bold text-muted-foreground"
                    >
                      रद्द
                    </button>
                    <button
                      onClick={() => sendReply(c.id)}
                      disabled={!replyBody.trim() || add.isPending}
                      className="px-3 py-1.5 rounded-lg bg-accent text-accent-foreground text-xs font-bold disabled:opacity-50"
                    >
                      पठाउनुहोस्
                    </button>
                  </div>
                </div>
              )}
            </div>
          </li>
        ))}
        {!comments.length && (
          <li className="text-sm text-muted-foreground py-4 text-center">
            पहिलो प्रतिक्रिया तपाईंकै होस्।
          </li>
        )}
      </ul>
    </section>
  );
});

CommentsSection.displayName = "CommentsSection";

export default CommentsSection;
