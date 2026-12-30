import { Link } from "@/lib/router-compat";
import { ChevronRight } from "lucide-react";
import { FALLBACK_IMAGE, totalViews, type Post } from "@/lib/news";

/** "छुटाउनुभयो कि ?" — the most-read recent stories as a full-width 4×2 photo grid. */
export default function MissedStories({ posts, excludeId }: { posts: Post[]; excludeId?: string | undefined }) {
  const weekAgo = Date.now() - 7 * 864e5;
  const pool = posts.filter((p) => p.id !== excludeId && p.image_url);
  const recent = pool.filter((p) => new Date(p.published_at ?? p.created_at).getTime() > weekAgo);
  const list = (recent.length >= 8 ? recent : pool).sort((a, b) => totalViews(b) - totalViews(a)).slice(0, 8);
  if (list.length < 4) return null;
  return (
    <section className="border-t border-border bg-secondary/40 py-10">
      <div className="container mx-auto px-4">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="font-noto text-4xl font-bold leading-none text-accent">छुटाउनुभयो कि ?</h2>
          <Link to="/" aria-label="थप समाचार" className="grid h-7 w-7 place-items-center rounded-full bg-peach text-accent"><ChevronRight className="h-4 w-4" /></Link>
        </div>
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {list.map((p) => (
            <Link key={p.id} to={`/post/${p.slug}`} className="group relative block aspect-square overflow-hidden rounded-md bg-muted">
              <img src={p.image_url || FALLBACK_IMAGE} alt={p.title} loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              <span className="absolute inset-0 bg-gradient-to-t from-foreground/90 via-foreground/30 to-transparent" />
              <h3 className="absolute inset-x-0 bottom-0 line-clamp-3 p-6 font-noto text-xl font-semibold leading-snug text-background">{p.title}</h3>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
