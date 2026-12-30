import { useQuery } from "@tanstack/react-query";
import { Link } from "@/lib/router-compat";
import { Clock, MessageSquare } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { displayAuthor, timeAgoNp, toNepaliDigits, type Post } from "@/lib/news";

/** Author avatar, time ago and approved comment count for a lead story. */
const LeadByline = ({ post }: { post: Post }) => {
  const { data: author } = useQuery({
    queryKey: ["author-profile", post.author_id],
    enabled: !!post.author_id,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("author_profile", { _id: post.author_id! });
      if (error) throw error;
      return data?.[0] ?? null;
    },
  });
  const { data: comments = 0 } = useQuery({
    queryKey: ["comment-count", post.id],
    staleTime: 30_000,
    refetchInterval: 120_000,
    queryFn: async () => {
      const { count, error } = await supabase
        .from("post_comments")
        .select("id", { count: "exact", head: true })
        .eq("post_id", post.id)
        .eq("is_approved", true);
      if (error) throw error;
      return count ?? 0;
    },
  });

  const name = author?.username?.trim() || displayAuthor(post);
  const avatar = author?.avatar_url;
  const nameNode = (
    <span className="inline-flex items-center gap-2.5">
      <span className="grid h-9 w-9 shrink-0 place-items-center overflow-hidden rounded-full border border-nav-border bg-nav-muted text-sm font-bold text-nav-brand sm:h-10 sm:w-10">
        {avatar ? <img src={avatar} alt={`${name}को फोटो`} width={36} height={36} className="h-full w-full object-cover" loading="lazy" /> : name.charAt(0)}
      </span>
      <span className="font-semibold text-nav-ink">{name}</span>
    </span>
  );

  return (
    <div className="mt-4 flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm text-muted-foreground sm:text-base">
      {post.author_id ? <Link to={`/author/${post.author_id}`} className="hover:opacity-80">{nameNode}</Link> : nameNode}
      <span suppressHydrationWarning className="inline-flex items-center gap-1.5"><Clock className="h-4 w-4" />{timeAgoNp(post.published_at ?? post.created_at)}</span>
      <Link to={`/post/${post.slug}#comments`} className="inline-flex items-center gap-1.5 font-semibold text-nav-brand" aria-label="प्रतिक्रिया">
        <MessageSquare className="h-4 w-4" />{toNepaliDigits(comments)}
      </Link>
    </div>
  );
};

export default LeadByline;
