import { Link } from "@/lib/router-compat";
import { TrendingUp } from "lucide-react";
import { useTrendingPosts } from "@/hooks/useNews";
import { toNepaliDigits } from "@/lib/news";

const HotTopics = () => {
  const { data: posts = [] } = useTrendingPosts(15, 8);
  if (!posts.length) return null;

  return (
    <div className="border-b border-nav-border bg-nav-canvas">
      <div className="container mx-auto flex min-h-10 items-center px-4 sm:min-h-12">
        <span className="mr-2 inline-flex shrink-0 items-center gap-1.5 border-r border-nav-border pr-3 text-xs font-bold text-nav-brand">
          <TrendingUp className="h-4 w-4 text-nav-brand" />
          Trending Now
        </span>
        <div className="group/marquee min-w-0 flex-1 overflow-hidden py-1 sm:py-2">
        <div className="flex w-max animate-[trending-marquee_60s_linear_infinite] items-center gap-3 group-hover/marquee:[animation-play-state:paused] group-focus-within/marquee:[animation-play-state:paused] motion-reduce:animate-none">
        {[...posts, ...posts].map((post, j) => { const i = j % posts.length; return (
          <Link
            key={`${post.id}-${j}`}
            aria-hidden={j >= posts.length || undefined}
            tabIndex={j >= posts.length ? -1 : undefined}
            to={`/post/${post.slug}`}
            title={post.title}
            className="group inline-flex max-w-[260px] shrink-0 items-center gap-2 border-r border-nav-border pr-3 text-sm font-medium text-nav-ink/80 transition-colors hover:text-nav-brand"
          >
            <span className="grid h-6 min-w-6 place-items-center rounded-sm bg-nav-muted px-1 text-xs font-bold text-nav-brand transition-colors group-hover:bg-nav-brand group-hover:text-nav-paper">
              {toNepaliDigits(i + 1)}
            </span>
            <span className="truncate">{post.title}</span>
          </Link>
        ); })}
        </div>
        </div>
      </div>
    </div>
  );
};

export default HotTopics;