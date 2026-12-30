import { Link } from "@/lib/router-compat";
import { Clock } from "lucide-react";
import { usePublishedPosts } from "@/hooks/useNews";
import { FALLBACK_IMAGE, timeAgoNp } from "@/lib/news";

/** भर्खरै — the newest published stories, newest first. */
const RecentBox = ({ limit = 6, editorial = false }: { limit?: number | undefined; editorial?: boolean | undefined }) => {
  const { data: posts = [] } = usePublishedPosts(20);
  const list = posts.slice(0, limit);

  return (
    <div className={editorial ? "overflow-hidden border-t-2 border-nav-accent" : "ok-surface overflow-hidden"}>
      <div className={`flex items-center gap-2 px-4 py-3 ${editorial ? "bg-nav-muted text-nav-ink" : "ok-ink-band"}`}>
        <Clock className="w-4 h-4" />
        <h3 className="font-bold text-sm uppercase tracking-wider">भर्खरै</h3>
      </div>
      <ul className="p-4 space-y-3.5">
        {list.map((post) => (
          <li key={post.id}>
            <Link to={`/post/${post.slug}`} className="flex items-start gap-3 group">
              <img
                src={post.image_url || FALLBACK_IMAGE}
                alt={post.title}
                width={64}
                height={48}
                loading="lazy"
                decoding="async"
                className="w-16 h-12 rounded-md object-cover shrink-0"
              />
              <span className="min-w-0">
                <span className={`block text-sm leading-relaxed transition-colors line-clamp-2 ${editorial ? "text-nav-ink group-hover:text-nav-brand" : "text-foreground group-hover:text-primary"}`}>
                  {post.title}
                </span>
                <span className="block text-[11px] text-muted-foreground mt-0.5">
                  {timeAgoNp(post.published_at ?? post.created_at)}
                </span>
              </span>
            </Link>
          </li>
        ))}
        {!list.length && <li className="text-sm text-muted-foreground">अहिले कुनै समाचार छैन।</li>}
      </ul>
    </div>
  );
};

export default RecentBox;
