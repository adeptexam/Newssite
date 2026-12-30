import { Clock } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { FALLBACK_IMAGE, timeAgoNp, type Post } from "@/lib/news";

type Variant = "hero" | "horizontal" | "vertical" | "small" | "wide";

interface NewsCardProps {
  post: Post;
  variant?: Variant | undefined;
  showCategory?: boolean | undefined;
  showExcerpt?: boolean | undefined;
}

const CategoryTag = ({ label }: { label: string }) => (
  <span className="inline-flex max-w-full items-center truncate rounded-[3px] border border-peach-foreground/15 bg-peach/70 px-2.5 py-px text-[11px] font-semibold leading-5 tracking-[0.01em] text-peach-foreground sm:text-xs">
    {label}
  </span>
);

const Meta = ({ time }: { time: string }) => (
  <span className="inline-flex items-center gap-1.5 text-[13px] text-muted-foreground">
    <Clock className="w-3 h-3" />
    <span suppressHydrationWarning>{time}</span>
  </span>
);

const NewsCard = ({ post, variant = "vertical", showCategory = true, showExcerpt = false }: NewsCardProps) => {
  const href = `/post/${post.slug}`;
  const image = post.image_url || FALLBACK_IMAGE;
  const category = post.categories?.name_np;
  const time = timeAgoNp(post.published_at ?? post.created_at);

  if (variant === "hero") {
    return (
      <article className="group relative h-full min-h-[300px] overflow-hidden rounded-lg shadow-card sm:min-h-[340px] md:min-h-[420px]">
        <Link to={href} className="block h-full">
          <img
            src={image}
            alt={post.title}
            loading="eager"
            className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
          />
          <div className="absolute inset-0" style={{ background: "var(--gradient-overlay)" }} />
          <div className="absolute bottom-0 left-0 right-0 z-10 p-4 sm:p-5 md:p-7">
            {showCategory && category && <CategoryTag label={category} />}
            <h2 className="mt-2.5 ok-hero-title text-primary-foreground line-clamp-3">
              {post.title}
            </h2>
            {post.excerpt && (
              <p className="mt-2.5 hidden text-sm text-primary-foreground/80 line-clamp-2 md:block">{post.excerpt}</p>
            )}
            <div className="mt-3 flex items-center gap-1.5 text-[13px] text-primary-foreground/80">
              <Clock className="w-3.5 h-3.5" />
              {time}
            </div>
          </div>
        </Link>
      </article>
    );
  }

  if (variant === "wide") {
    return (
      <article className="group grid grid-cols-[112px_minmax(0,1fr)] gap-3 border-b border-border py-4 last:border-0 sm:grid-cols-[minmax(0,220px)_1fr] sm:gap-5 sm:py-5">
        <Link to={href} className="block aspect-[4/3] overflow-hidden rounded-lg sm:aspect-[16/10]">
          <img
            src={image}
            alt={post.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="min-w-0">
          {showCategory && category && <CategoryTag label={category} />}
          <h3 className="ok-card-title mt-1.5 text-[15px] text-nav-ink transition-colors line-clamp-3 group-hover:text-nav-brand sm:mt-2 sm:text-lg md:text-xl">
            <Link to={href}>{post.title}</Link>
          </h3>
          {post.excerpt && <p className="mt-2 hidden text-sm text-muted-foreground line-clamp-2 sm:block">{post.excerpt}</p>}
          <div className="mt-2.5">
            <Meta time={time} />
          </div>
        </div>
      </article>
    );
  }

  if (variant === "horizontal") {
    return (
      <article className="group flex gap-3 sm:gap-3.5">
        <Link to={href} className="h-[74px] w-[104px] shrink-0 overflow-hidden rounded-lg sm:h-20 sm:w-28 md:h-24 md:w-32">
          <img
            src={image}
            alt={post.title}
            loading="lazy"
            decoding="async"
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="flex-1 min-w-0">
          {showCategory && category && <CategoryTag label={category} />}
          <h3 className="ok-card-title mt-1 text-sm text-nav-ink transition-colors line-clamp-2 group-hover:text-nav-brand sm:mt-1.5 md:text-base md:line-clamp-3">
            <Link to={href}>{post.title}</Link>
          </h3>
          <div className="mt-1.5">
            <Meta time={time} />
          </div>
        </div>
      </article>
    );
  }

  if (variant === "small") {
    return (
      <article className="group flex gap-3">
        <Link to={href} className="shrink-0 w-20 h-14 overflow-hidden rounded-md">
          <img src={image} alt={post.title} loading="lazy" decoding="async" className="w-full h-full object-cover" />
        </Link>
        <div className="flex-1 min-w-0">
          <h3 className="ok-card-title text-sm font-semibold text-nav-ink group-hover:text-nav-brand transition-colors line-clamp-2">
            <Link to={href}>{post.title}</Link>
          </h3>
          <div className="mt-1">
            <Meta time={time} />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group flex min-w-0 flex-col overflow-hidden rounded-md border border-border/70 bg-card shadow-card transition-shadow hover:shadow-hover">
      <Link to={href} className="relative block overflow-hidden aspect-[16/10]">
        <img
          src={image}
          alt={post.title}
          loading="lazy"
            decoding="async"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        {showCategory && category && (
          <span className="absolute bottom-3 left-4">
            <CategoryTag label={category} />
          </span>
        )}
      </Link>
      <div className="flex flex-1 flex-col p-3.5 sm:p-5">
        <h3 className="ok-card-title text-[15px] text-nav-ink transition-colors line-clamp-3 group-hover:text-nav-brand sm:text-base">
          <Link to={href}>{post.title}</Link>
        </h3>
        {showExcerpt && post.excerpt && (
          <p className="mt-2.5 text-sm leading-relaxed text-muted-foreground line-clamp-2 sm:mt-3">{post.excerpt}</p>
        )}
        <div className="mt-auto pt-3 sm:pt-4">
          <Meta time={time} />
        </div>
      </div>
    </article>
  );
};

export default NewsCard;