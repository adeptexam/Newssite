import { Link } from "@/lib/router-compat";
import { Radio } from "lucide-react";
import type { Post } from "@/lib/news";

const BreakingNewsTicker = ({ posts, loading = false }: { posts: Post[]; loading?: boolean | undefined }) => {
  if (loading) return <div aria-hidden="true" className="min-h-[37px] border-b border-nav-border bg-nav-canvas sm:min-h-[49px]" />;
  if (!posts.length) return null;
  const items = [...posts, ...posts];

  return (
    <div className="border-b border-nav-border bg-nav-canvas text-nav-ink" role="region" aria-label="ब्रेकिङ न्युज">
       <div className="container mx-auto flex min-h-9 items-stretch overflow-hidden px-3 sm:min-h-12 sm:px-4">
        <span className="relative inline-flex shrink-0 items-center gap-1.5 pr-2.5 text-xs font-bold sm:gap-2 sm:pr-4">
           <span className="grid h-5 w-5 place-items-center rounded-sm bg-nav-accent text-nav-paper sm:h-7 sm:w-7">
            <Radio className="h-3 w-3 pulse-live sm:h-3.5 sm:w-3.5" aria-hidden />
          </span>
          Latest News
          <span className="absolute inset-y-2 right-0 w-px bg-nav-border" />
        </span>
        <div className="relative flex min-w-0 flex-1 items-center overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_3%,black_97%,transparent)]">
          <div className="flex w-max animate-breaking-ticker gap-6 whitespace-nowrap px-3.5 sm:gap-10 sm:px-5">
            {items.map((post, i) => (
              <Link
                key={`${post.id}-${i}`}
                to={`/post/${post.slug}`}
                tabIndex={i >= posts.length ? -1 : undefined}
                aria-hidden={i >= posts.length ? true : undefined}
                className="max-w-[68vw] truncate py-1.5 text-[13px] font-semibold text-nav-ink/80 underline-offset-4 hover:text-nav-brand hover:underline focus-visible:underline sm:max-w-none sm:py-0 sm:text-sm"
              >
                {post.title}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default BreakingNewsTicker;