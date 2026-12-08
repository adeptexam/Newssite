import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { Eye, TrendingUp } from "lucide-react";
import { useTrendingPosts } from "@/hooks/useNews";
import { toNepaliDigits, totalViews } from "@/lib/news";
import { Button } from "@/components/ui/button";

const RANGES = [
  { label: "२४ घण्टा", days: 1 },
  { label: "यो साता", days: 7 },
  { label: "यो महिना", days: 30 },
];

const PopularBox = ({ editorial = false }: { editorial?: boolean | undefined }) => {
  const [idx, setIdx] = useState(0);
  const { data: posts = [] } = useTrendingPosts(RANGES[idx]?.days ?? RANGES[0]!.days, 6);

  return (
    <div className={editorial ? "overflow-hidden border-t-2 border-nav-accent" : "ok-surface overflow-hidden"}>
      <div className={`flex items-center gap-2 px-4 py-3 ${editorial ? "bg-nav-muted text-nav-ink" : "bg-primary text-primary-foreground"}`}>
        <TrendingUp className="w-4 h-4" />
        <h3 className="font-bold text-[15px] uppercase tracking-wider">ट्रेन्डिङ</h3>
      </div>
      <div className="flex border-b border-border">
        {RANGES.map((r, i) => (
          <Button
            variant="ghost"
            aria-pressed={i === idx}
            key={r.label}
            onClick={() => setIdx(i)}
            className={`h-10 flex-1 rounded-none px-1 py-2 text-[13px] font-bold transition-colors ${
              i === idx
                ? editorial ? "bg-accent-soft text-nav-brand border-b-2 border-nav-brand hover:bg-accent-soft hover:text-nav-brand" : "bg-accent-soft text-accent border-b-2 border-accent hover:bg-accent-soft hover:text-accent"
                : "text-muted-foreground hover:bg-secondary hover:text-foreground"
            }`}
          >
            {r.label}
          </Button>
        ))}
      </div>
      <ul className="p-4 space-y-3.5">
        {posts.map((p, i) => (
          <li key={p.id}>
            <Link to={`/post/${p.slug}`} className="flex items-start gap-3 group">
              <span className={`shrink-0 text-sm font-extrabold w-6 ${editorial ? "text-nav-brand" : "text-accent"}`}>
                {toNepaliDigits(String(i + 1).padStart(2, "0"))}
              </span>
              <span className="min-w-0">
                <span className={`block text-sm leading-relaxed transition-colors line-clamp-2 ${editorial ? "text-nav-ink group-hover:text-nav-brand" : "text-foreground group-hover:text-accent"}`}>
                  {p.title}
                </span>
                <span className="mt-0.5 flex items-center gap-1 text-xs text-muted-foreground">
                  <Eye className="w-3 h-3" /> {toNepaliDigits(totalViews(p))}
                </span>
              </span>
            </Link>
          </li>
        ))}
        {!posts.length && <li className="text-sm text-muted-foreground">अहिले कुनै समाचार छैन।</li>}
      </ul>
    </div>
  );
};

export default PopularBox;
