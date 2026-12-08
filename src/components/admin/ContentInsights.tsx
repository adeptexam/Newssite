import { useMemo } from "react";
import { Link } from "@/lib/router-compat";
import { Flame, FolderTree, Hash, PenLine, Trophy } from "lucide-react";
import { useAdminPosts } from "@/hooks/useNews";
import { totalViews } from "@/lib/news";
import { adminNumber } from "@/lib/adminLanguage";
import { inRange, type DateRange } from "@/lib/analyticsRange";

const Panel = ({ icon: Icon, title, hint, children }: { icon: typeof Flame; title: string; hint?: string | undefined; children: React.ReactNode }) => (
  <section className="ok-surface min-w-0 overflow-hidden">
    <div className="flex items-center gap-2 border-b border-border px-4 py-3">
      <Icon className="h-4 w-4 text-accent" />
      <h2 className="text-sm font-extrabold text-foreground">{title}</h2>
      {hint && <span className="ml-auto text-[11px] text-muted-foreground">{hint}</span>}
    </div>
    <div className="p-4">{children}</div>
  </section>
);

const BarRow = ({ label, value, max, sub, to }: { label: string; value: number; max: number; sub?: string | undefined; to?: string | undefined }) => (
  <li>
    <div className="mb-1 flex items-baseline justify-between gap-3 text-sm">
      {to ? <Link to={to} className="truncate font-semibold text-foreground hover:text-accent">{label}</Link> : <span className="truncate font-semibold text-foreground">{label}</span>}
      <span className="shrink-0 tabular-nums text-muted-foreground">{adminNumber(value)}{sub && <span className="ml-1 text-[11px]">{sub}</span>}</span>
    </div>
    <div className="h-1.5 overflow-hidden rounded-full bg-secondary"><div className="h-full rounded-full bg-accent" style={{ width: `${max ? Math.max(3, (value / max) * 100) : 0}%` }} /></div>
  </li>
);

/** Editorial insights for the chosen period: categories, keywords, trending stories and authors. */
export default function ContentInsights({ range }: { range: DateRange }) {
  const { data: posts = [] } = useAdminPosts();

  const d = useMemo(() => {
    const pub = posts.filter((p) => p.status === "published" && !p.is_sample);
    const periodPub = pub.filter((p) => inRange(p.published_at, range));

    const cats = new Map<string, { label: string; slug?: string | undefined; views: number; posts: number }>();
    const kw = new Map<string, { views: number; posts: number }>();
    periodPub.forEach((p) => {
      const v = totalViews(p);
      const k = p.categories?.name_np ?? "Uncategorized";
      const c = cats.get(k) ?? { label: k, slug: p.categories?.slug, views: 0, posts: 0 };
      c.views += v; c.posts++; cats.set(k, c);
      (p.seo_keywords ?? []).forEach((w) => {
        const key = w.trim(); if (!key) return;
        const e = kw.get(key) ?? { views: 0, posts: 0 }; e.views += v; e.posts++; kw.set(key, e);
      });
    });

    const authors = new Map<string, { name: string; key: string; posts: number; published: number; drafts: number; views: number }>();
    posts.forEach((p) => {
      const published = p.status === "published";
      if (!inRange(published ? p.published_at : p.created_at, range)) return;
      const key = p.author_id ?? `name:${p.author_name ?? ""}`;
      const a = authors.get(key) ?? { name: p.author_name || "Unknown", key, posts: 0, published: 0, drafts: 0, views: 0 };
      a.posts++; if (published) { a.published++; a.views += totalViews(p); } else a.drafts++;
      authors.set(key, a);
    });

    return {
      cats: [...cats.values()].sort((a, b) => b.views - a.views).slice(0, 8),
      kw: [...kw.entries()].sort((a, b) => b[1].views - a[1].views).slice(0, 18),
      trending: [...periodPub].sort((a, b) => totalViews(b) - totalViews(a)).slice(0, 6),
      allTime: [...pub].sort((a, b) => totalViews(b) - totalViews(a)).slice(0, 6),
      authors: [...authors.values()].sort((a, b) => b.posts - a.posts).slice(0, 10),
      newInRange: periodPub.length,
    };
  }, [posts, range]);

  const catMax = d.cats[0]?.views ?? 0;
  const kwMax = d.kw[0]?.[1].views ?? 1;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
      <Panel icon={Flame} title="Trending Now" hint={`${adminNumber(d.newInRange)} stories published in this period`}>
        {d.trending.length ? (
          <ol className="space-y-3">
            {d.trending.map((p, i) => (
              <li key={p.id} className="flex items-center gap-3">
                <span className="w-6 shrink-0 text-center text-lg font-extrabold text-accent/40 tabular-nums">{i + 1}</span>
                <Link to={`/post/${p.slug}`} className="line-clamp-2 flex-1 text-sm font-semibold text-foreground hover:text-accent">{p.title}</Link>
                <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{adminNumber(totalViews(p))} views</span>
              </li>
            ))}
          </ol>
        ) : <p className="text-sm text-muted-foreground">No stories were published in this period.</p>}
      </Panel>

      <Panel icon={Trophy} title="Highest Views (All Time)">
        <ol className="space-y-3">
          {d.allTime.map((p, i) => (
            <li key={p.id} className="flex items-center gap-3">
              <span className="w-6 shrink-0 text-center text-lg font-extrabold text-accent/40 tabular-nums">{i + 1}</span>
              <Link to={`/post/${p.slug}`} className="line-clamp-2 flex-1 text-sm font-semibold text-foreground hover:text-accent">{p.title}</Link>
              <span className="shrink-0 text-xs tabular-nums text-muted-foreground">{adminNumber(totalViews(p))} views</span>
            </li>
          ))}
        </ol>
      </Panel>

      <Panel icon={FolderTree} title="Popular Categories" hint="Stories published in this period">
        {d.cats.length ? <ul className="space-y-3">
          {d.cats.map((c) => <BarRow key={c.label} label={c.label} value={c.views} max={catMax} sub={`· ${c.posts} posts`} to={c.slug ? `/category/${c.slug}` : undefined} />)}
        </ul> : <p className="text-sm text-muted-foreground">No stories were published in this period.</p>}
      </Panel>

      <Panel icon={Hash} title="Popular Keywords & Tags" hint="Sized by views">
        {d.kw.length ? (
          <div className="flex flex-wrap gap-2">
            {d.kw.map(([w, e]) => {
              const s = e.views / kwMax;
              return (
                <Link key={w} to={`/search?q=${encodeURIComponent(w)}`} title={`${adminNumber(e.views)} views · ${e.posts} posts`}
                  className={`rounded-full border px-3 py-1 font-semibold transition-colors hover:border-accent hover:text-accent ${s > 0.6 ? "border-accent bg-accent-soft text-base text-accent" : s > 0.25 ? "border-border text-sm text-foreground" : "border-border text-xs text-muted-foreground"}`}>
                  #{w}
                </Link>
              );
            })}
          </div>
        ) : <p className="text-sm text-muted-foreground">No keywords on stories published in this period.</p>}
      </Panel>

      <div className="min-w-0 lg:col-span-2">
        <Panel icon={PenLine} title="Author Report" hint="Posts written in this period and views earned">
          <div className="-m-4 overflow-x-auto">
            <table className="w-full min-w-[560px] text-sm">
              <thead className="bg-secondary/60 text-left text-[11px] uppercase tracking-wider text-muted-foreground">
                <tr><th className="px-4 py-2.5">Author</th><th className="px-3 py-2.5 text-right">Posts</th><th className="px-3 py-2.5 text-right">Published</th><th className="px-3 py-2.5 text-right">Drafts / Other</th><th className="px-3 py-2.5 text-right">Views</th><th className="px-4 py-2.5" /></tr>
              </thead>
              <tbody className="divide-y divide-border">
                {d.authors.map((a) => (
                  <tr key={a.key}>
                    <td className="px-4 py-2.5 font-semibold text-foreground">{a.name}{a.key.startsWith("name:") && <span className="ml-2 text-[10px] font-bold uppercase text-muted-foreground">Imported credit</span>}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{adminNumber(a.posts)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{adminNumber(a.published)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums">{adminNumber(a.drafts)}</td>
                    <td className="px-3 py-2.5 text-right tabular-nums font-semibold">{adminNumber(a.views)}</td>
                    <td className="px-4 py-2.5 text-right"><Link to={`/admin/posts?author=${encodeURIComponent(a.key)}`} className="text-xs font-semibold text-accent hover:underline">View posts</Link></td>
                  </tr>
                ))}
              {!d.authors.length && <tr><td colSpan={6} className="px-4 py-4 text-muted-foreground">No posts written in this period.</td></tr>}
              </tbody>
            </table>
          </div>
        </Panel>
      </div>
    </div>
  );
}
