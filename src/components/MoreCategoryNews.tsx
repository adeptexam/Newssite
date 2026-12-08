import { Link } from "@/lib/router-compat";
import { ArrowRight } from "lucide-react";
import NewsCard from "./NewsCard";
import type { Category, Post } from "@/lib/news";

interface Props {
  groups: { cat: Category; items: Post[] }[];
}

/** Compact multi-column blocks: one lead story + headlines per category. */
const MoreCategoryNews = ({ groups }: Props) => {
  if (!groups.length) return null;
  return (
    <section className="container mx-auto py-8">
      <h2 className="ok-section-title text-2xl font-bold text-foreground mb-5 border-l-4 border-accent pl-3">थप समाचार</h2>
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {groups.map(({ cat, items }) => (
          <div key={cat.id} className="min-w-0 flex flex-col">
            <div className="flex items-center justify-between mb-3 pb-2 border-b border-border">
              <h3 className="text-base font-bold text-primary">{cat.name_np}</h3>
              <Link to={`/category/${cat.slug}`} className="inline-flex items-center gap-1 text-xs font-semibold text-accent hover:underline">
                सबै <ArrowRight className="w-3 h-3" />
              </Link>
            </div>
            {items[0] && <NewsCard post={items[0]} showCategory={false} />}
            <div className="mt-5 space-y-4">
              {items.slice(1, 4).map((p) => (
                <NewsCard key={p.id} post={p} variant="small" showCategory={false} />
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
};

export default MoreCategoryNews;
