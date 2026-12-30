import { forwardRef, useMemo, useState, type ReactNode } from "react";
import { Link } from "@/lib/router-compat";
import { useQuery } from "@tanstack/react-query";
import { ThumbsDown, ThumbsUp, Trash2, UserRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/useAuth";
import { useAddComment, useComments, useDeleteComment, useMyCommentVotes, useVoteComment, type PostComment } from "@/hooks/useComments";
import { toNepaliDigits } from "@/lib/news";
import { bsDateTime } from "@/lib/nepaliDate";
import { toast } from "@/hooks/use-toast";
import CommenterDrawer from "@/components/post/CommenterDrawer";
import { orderComments } from "@/lib/generatedActivity";
import { useEffect } from "react";
import { canWriteComment } from "@/lib/readerAccess";

type Sort = "new" | "old" | "top";
const SORTS: [Sort, string][] = [["new", "भर्खरै"], ["old", "पुराना"], ["top", "लोकप्रिय"]];

type Props = { postId?: string | undefined };
const CommentsSection = forwardRef<HTMLElement, Props>(({ postId }, ref) => {
  const { user, isStaff } = useAuth();
  const { data: real = [] } = useComments(postId);
  const [shown, setShown] = useState(10);
  useEffect(() => { setShown(10); }, [postId]);
  const all = useMemo(() => orderComments(real, "new"), [real]);
  const add = useAddComment(postId);
  const del = useDeleteComment(postId);
  const vote = useVoteComment(postId);
  const { data: myVotes } = useMyCommentVotes(user?.id, real.map((c) => c.id));
  const [sort, setSort] = useState<Sort>("new");
  const [body, setBody] = useState("");
  const [replyTo, setReplyTo] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState("");
  const [drawer, setDrawer] = useState<{ id: string; name: string } | null>(null);

  const userIds = useMemo(() => [...new Set(all.map((c) => c.user_id).filter(Boolean))].slice(0, 60) as string[], [all]);
  const { data: avatars } = useQuery({
    enabled: userIds.length > 0,
    queryKey: ["comment-avatars", userIds.join(",")],
    staleTime: 600_000,
    queryFn: async () => {
      const rows = await Promise.all(userIds.map((id) => supabase.rpc("author_profile", { _id: id })));
      return new Map(rows.map((r, i) => [userIds[i]!, r.data?.[0]?.avatar_url ?? null]));
    },
  });

  const top = useMemo(() => {
    return orderComments(all.filter((c) => !c.parent_id), sort);
  }, [all, sort]);
  const repliesOf = useMemo(() => {
    const map = new Map<string, PostComment[]>();
    [...all].reverse().forEach((c) => c.parent_id && map.set(c.parent_id, [...(map.get(c.parent_id) ?? []), c]));
    return map;
  }, [all]);

  const authorName = (user?.user_metadata?.["full_name"] as string) || user?.email?.split("@")[0] || "पाठक";
  const needLogin = () => toast({ description: "यसका लागि लगइन गर्नुहोस्" });

  const send = async (text: string, parentId?: string) => {
    if (!canWriteComment(Boolean(user)) || !user) { needLogin(); return; }
    if (!text.trim()) return;
    try {
      await add.mutateAsync({ body: text.trim(), authorName, userId: user.id, parentId: parentId ?? null });
      if (parentId) { setReplyBody(""); setReplyTo(null); } else setBody("");
      toast({ description: "प्रतिक्रिया पठाइयो — स्वीकृतिपछि देखिनेछ" });
    } catch (e) {
      const one = String((e as { message?: string })?.message ?? "").includes("one_comment_per_post");
      toast({ description: one ? "एउटा समाचारमा एउटा मात्र प्रतिक्रिया दिन सकिन्छ (जवाफ दिन सकिन्छ)।" : "प्रतिक्रिया पठाउन सकिएन", variant: "destructive" });
    }
  };

  const castVote = (c: PostComment, v: 1 | -1) => {
    if (!user) { needLogin(); return; }
    const mine = myVotes?.get(c.id);
    vote.mutate({ id: c.id, vote: mine === v ? 0 : v }, { onError: () => toast({ description: "भोट गर्न सकिएन", variant: "destructive" }) });
  };

  // A render function, not a component: a component declared here would remount on every keystroke and drop focus.
  const renderItem = (c: PostComment, reply = false): ReactNode => {
    const avatar = c.user_id ? avatars?.get(c.user_id) : null;
    const mine = myVotes?.get(c.id);
    const openUser = () => c.user_id && setDrawer({ id: c.user_id, name: c.author_name });
    return (
      <div key={c.id} className={`flex gap-4 ${reply ? "mt-4 border-l-2 border-accent/20 pl-4" : ""}`}>
        <button type="button" onClick={openUser} aria-label={`${c.author_name}को प्रोफाइल`} className="shrink-0">
          {avatar ? <img src={avatar} alt="" loading="lazy" className="h-10 w-10 rounded-full object-cover" />
            : <span className="grid h-10 w-10 place-items-center rounded-full bg-muted text-muted-foreground"><UserRound className="h-5 w-5" /></span>}
        </button>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-baseline gap-x-2">
            <button type="button" onClick={openUser} className="text-base font-bold text-accent hover:underline">{c.author_name}</button>
            {c.is_staff_reply && <span className="rounded-sm bg-accent/10 px-1.5 text-[10px] font-semibold text-accent">सम्पादक</span>}
            <span className="text-xs text-muted-foreground">{bsDateTime(c.created_at)}</span>
            {(isStaff || c.user_id === user?.id) && (
              <button onClick={() => del.mutate(c.id)} aria-label="हटाउनुहोस्" className="ml-auto text-muted-foreground hover:text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
            )}
          </div>
          <p className="mt-2 text-[15px] leading-relaxed text-foreground/90 whitespace-pre-line">{c.body}</p>
          <div className="mt-3 flex items-center gap-4 text-sm">
            {!reply && (
              <button type="button" onClick={() => { if (!user) { needLogin(); return; } setReplyTo(replyTo === c.id ? null : c.id); setReplyBody(""); }}
                className="rounded-full bg-peach px-3 py-1 text-xs font-semibold text-accent underline-offset-2 hover:underline">Reply</button>
            )}
            <button type="button" onClick={() => castVote(c, 1)} aria-pressed={mine === 1} aria-label="मन पर्यो"
              className={`inline-flex items-center gap-1 ${mine === 1 ? "text-accent" : "text-muted-foreground hover:text-accent"}`}>
              <ThumbsUp className={`h-4 w-4 ${mine === 1 ? "fill-current" : ""}`} />{c.likes_count > 0 && toNepaliDigits(c.likes_count)}
            </button>
            <button type="button" onClick={() => castVote(c, -1)} aria-pressed={mine === -1} aria-label="मन परेन"
              className={`inline-flex items-center gap-1 ${mine === -1 ? "text-foreground" : "text-muted-foreground hover:text-foreground"}`}>
              <ThumbsDown className={`h-4 w-4 ${mine === -1 ? "fill-current" : ""}`} />{c.dislikes_count > 0 && toNepaliDigits(c.dislikes_count)}
            </button>
          </div>
          {replyTo === c.id && (
            <div className="mt-3">
              <textarea value={replyBody} onChange={(e) => setReplyBody(e.target.value)} rows={2} maxLength={1000} placeholder={`${c.author_name}लाई जवाफ लेख्नुहोस्…`}
                className="w-full resize-y rounded-lg border-0 bg-muted p-3 text-sm outline-hidden focus:ring-2 focus:ring-ring" />
              <div className="mt-2 flex justify-end gap-2">
                <button onClick={() => setReplyTo(null)} className="rounded-full px-3 py-1.5 text-xs font-semibold text-muted-foreground">रद्द</button>
                <button onClick={() => send(replyBody, c.id)} disabled={!replyBody.trim() || add.isPending} className="rounded-full bg-accent px-4 py-1.5 text-xs font-bold text-accent-foreground disabled:opacity-50">जवाफ दिनुहोस्</button>
              </div>
            </div>
          )}
          {!reply && (repliesOf.get(c.id) ?? []).map((r) => renderItem(r, true))}
        </div>
      </div>
    );
  };

  return (
    <section ref={ref} id="comments" className="mt-12 scroll-mt-28">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-t-lg border-b border-border bg-secondary/60 px-4 py-3">
        <h2 className="font-noto text-4xl font-bold leading-none text-accent">प्रतिक्रिया <span className="text-2xl text-muted-foreground">({toNepaliDigits(all.length)})</span></h2>
        <div className="flex gap-2" role="tablist">
          {SORTS.map(([k, l]) => (
            <button key={k} role="tab" aria-selected={sort === k} onClick={() => setSort(k)}
              className={`rounded-md px-3 py-1 text-xs font-bold ${sort === k ? "bg-accent text-accent-foreground" : "bg-peach text-foreground hover:text-accent"}`}>{l}</button>
          ))}
        </div>
      </div>

      <form onSubmit={(e) => { e.preventDefault(); send(body); }} className="mt-5">
        <textarea value={body} onChange={(e) => setBody(e.target.value)} onFocus={() => !user && needLogin()} rows={4} maxLength={1000}
          placeholder="तपाईंको प्रतिक्रिया लेख्नुहोस्…" className="w-full resize-y rounded-lg border-0 bg-muted p-4 text-sm outline-hidden focus:ring-2 focus:ring-ring" />
        <div className="mt-3 flex items-center justify-end gap-3">
          {!user && <Link to="/auth" className="text-sm font-semibold text-accent hover:underline">लगइन गर्नुहोस्</Link>}
          <button type="submit" disabled={!user || !body.trim() || add.isPending} className="rounded-full bg-peach px-5 py-2 text-sm font-bold text-accent hover:bg-accent hover:text-accent-foreground disabled:opacity-60">प्रतिक्रिया दिनुहोस्</button>
        </div>
      </form>

      <ul className="mt-4 divide-y divide-border">
        {top.slice(0, shown).map((c) => <li key={c.id} className="py-6">{renderItem(c)}</li>)}
        {!top.length && <li className="py-6 text-center text-sm text-muted-foreground">पहिलो प्रतिक्रिया तपाईंकै होस्।</li>}
      </ul>
      {top.length > shown && <div className="flex justify-center"><button type="button" onClick={() => setShown((n) => n + 10)} className="rounded-full bg-peach px-5 py-2 text-sm font-bold text-accent hover:bg-accent hover:text-accent-foreground">थप प्रतिक्रिया हेर्नुहोस्</button></div>}
      <CommenterDrawer userId={drawer?.id ?? null} name={drawer?.name ?? ""} onClose={() => setDrawer(null)} />
    </section>
  );
});

CommentsSection.displayName = "CommentsSection";
export default CommentsSection;
