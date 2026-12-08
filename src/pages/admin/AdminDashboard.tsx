import { adminTimeAgo, adminNumber, POST_STATUS_LABEL } from "@/lib/adminLanguage";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { Link } from "@/lib/router-compat";
import { useMemo } from "react";
import {
  FileText, CheckCircle2, PencilLine, Eye, PlusCircle, Clock, TrendingUp,
  FolderTree, ArrowUpRight, BarChart3,
} from "lucide-react";
import { useAdminPosts, useAllCategories } from "@/hooks/useNews";
import { totalViews } from "@/lib/news";

const DAY = 24 * 60 * 60 * 1000;

const AdminDashboard = () => {
  const { can, isAdmin, user } = useAuth();
  const { data: allPosts = [], isLoading } = useAdminPosts();
  // Editors and reporters see reports for their own posts only.
  const posts = isAdmin ? allPosts : allPosts.filter((p) => p.author_id === user?.id);
  const { data: categories = [] } = useAllCategories();

  const published = posts.filter((p) => p.status === "published");
  const drafts = posts.filter((p) => p.status === "draft");
  const scheduled = posts.filter((p) => p.status === "scheduled");
  const views = posts.reduce((sum, p) => sum + totalViews(p), 0);

  const last15 = useMemo(() => {
    const since = Date.now() - 15 * DAY;
    return published
      .filter((p) => p.published_at && new Date(p.published_at).getTime() >= since)
      .sort((a, b) => totalViews(b) - totalViews(a));
  }, [published]);

  const chart = useMemo(() => {
    const days = Array.from({ length: 14 }, (_, i) => {
      const d = new Date(Date.now() - (13 - i) * DAY);
      d.setHours(0, 0, 0, 0);
      return { ts: d.getTime(), label: d.getDate(), count: 0 };
    });
    published.forEach((p) => {
      const t = new Date(p.published_at ?? p.created_at).getTime();
      const bucket = days.find((d) => t >= d.ts && t < d.ts + DAY);
      if (bucket) bucket.count += 1;
    });
    return days;
  }, [published]);
  const chartMax = Math.max(1, ...chart.map((d) => d.count));

  const byCategory = useMemo(() => {
    const map = new Map<string, { name: string; slug: string; count: number; views: number }>();
    posts.forEach((p) => {
      const c = p.categories;
      const key = c?.id ?? "none";
      const row = map.get(key) ?? {
        name: c?.name_np ?? "Uncategorized",
        slug: c?.slug ?? "",
        count: 0,
        views: 0,
      };
      row.count += 1;
      row.views += totalViews(p);
      map.set(key, row);
    });
    return [...map.values()].sort((a, b) => b.count - a.count).slice(0, 8);
  }, [posts]);
  const catMax = Math.max(1, ...byCategory.map((c) => c.count));

  const stats = [
    { label: "Total Posts", value: posts.length, icon: FileText, to: "/admin/posts", hint: "All statuses" },
    { label: "Published", value: published.length, icon: CheckCircle2, to: "/admin/posts", hint: "Live" },
    { label: "Draft", value: drafts.length, icon: PencilLine, to: "/admin/posts", hint: "Unpublished" },
    { label: "Scheduled", value: scheduled.length, icon: Clock, to: "/admin/posts", hint: "Upcoming" },
    { label: "Total Views", value: views, icon: Eye, to: "/admin/posts", hint: "Manual + recorded" },
    { label: "Categories", value: categories.length, icon: FolderTree, to: "/admin/categories", hint: "Including subcategories" },
  ];

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">Dashboard</h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            Newsroom overview, performance and recent activity.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {can("posts.create") && <Button asChild><Link to="/admin/posts/new"><PlusCircle className="h-4 w-4" />Add New Post</Link></Button>}
          {can("analytics.view") && <Button asChild variant="outline"><Link to="/admin/analytics"><BarChart3 className="h-4 w-4" />Analytics</Link></Button>}
        </div>
      </header>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3 sm:gap-4">
        {stats.map((s) => (
          <Link
            key={s.label}
            to={s.to}
            className="ok-surface p-4 sm:p-5 group hover:border-accent/50 hover:shadow-md transition-all"
          >
            <div className="flex items-start justify-between">
              <span className="grid place-items-center w-9 h-9 rounded-lg bg-accent/10 text-nav-brand">
                <s.icon className="w-4 h-4" />
              </span>
              <ArrowUpRight className="w-4 h-4 text-muted-foreground opacity-0 group-hover:opacity-100 transition-opacity" />
            </div>
            <div className="mt-3 text-2xl sm:text-3xl font-extrabold text-foreground leading-none">
              {isLoading ? "…" : adminNumber(s.value)}
            </div>
            <div className="text-xs font-semibold text-foreground mt-2">{s.label}</div>
            <div className="text-[11px] text-muted-foreground">{s.hint}</div>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        <section className="ok-surface p-5 xl:col-span-2">
          <div className="flex items-center justify-between mb-5">
            <h2 className="font-bold text-foreground flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-nav-brand" /> Publishing — Last 14 Days
            </h2>
            <span className="text-xs text-muted-foreground">{adminNumber(chart.reduce((a, b) => a + b.count, 0))} Posts</span>
          </div>
          <div className="flex items-end gap-1.5 sm:gap-2">
            {chart.map((d) => (
              <div key={d.ts} className="flex-1 flex flex-col items-center gap-2 min-w-0">
                <div className="w-full h-32 flex items-end">
                  <div
                    className="w-full rounded-t-md bg-accent/80 hover:bg-accent transition-all"
                    style={{ height: `${Math.max(4, (d.count / chartMax) * 100)}%` }}
                    title={`${d.count}`}
                  />
                </div>
                <span className="text-[10px] text-muted-foreground">{adminNumber(d.label)}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="ok-surface p-5">
          <h2 className="font-bold text-foreground flex items-center gap-2 mb-5">
            <TrendingUp className="w-4 h-4 text-nav-brand" /> Trending — Last 15 Days
          </h2>
          <ol className="space-y-3.5">
            {last15.slice(0, 6).map((p, i) => (
              <li key={p.id} className="flex items-start gap-3">
                <span className="shrink-0 w-6 h-6 rounded-md bg-secondary grid place-items-center text-xs font-extrabold text-foreground">
                  {adminNumber(i + 1)}
                </span>
                <Link to={`/admin/posts/${p.id}`} className="min-w-0 flex-1 group">
                  <span className="block text-sm font-medium text-foreground group-hover:text-nav-brand transition-colors line-clamp-2">
                    {p.title}
                  </span>
                  <span className="block text-[11px] text-muted-foreground mt-0.5">
                    {adminNumber(totalViews(p))} views · {adminTimeAgo(p.published_at)}
                  </span>
                </Link>
              </li>
            ))}
            {!last15.length && (
              <li className="text-sm text-muted-foreground">No posts published in the last 15 days.</li>
            )}
          </ol>
        </section>
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-4 sm:gap-6">
        <section className="ok-surface p-5">
          <h2 className="font-bold text-foreground mb-5">By Category</h2>
          <ul className="space-y-3">
            {byCategory.map((c) => (
              <li key={c.name}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="font-medium text-foreground truncate">{c.name}</span>
                  <span className="text-muted-foreground shrink-0 ml-2">{adminNumber(c.count)}</span>
                </div>
                <div className="h-1.5 rounded-full bg-secondary overflow-hidden">
                  <div className="h-full rounded-full bg-accent" style={{ width: `${(c.count / catMax) * 100}%` }} />
                </div>
              </li>
            ))}
            {!byCategory.length && <li className="text-sm text-muted-foreground">No data available.</li>}
          </ul>
        </section>

        <section className="ok-surface overflow-hidden xl:col-span-2">
          <div className="px-5 py-4 border-b border-border flex items-center justify-between">
            <h2 className="font-bold text-foreground">Recent Activity</h2>
            <Link to="/admin/posts" className="text-xs font-semibold text-nav-brand hover:underline">View All</Link>
          </div>
          {isLoading && <div className="p-5 text-sm text-muted-foreground">Loading…</div>}
          {!isLoading && !posts.length && (
            <div className="p-10 text-center text-sm text-muted-foreground">No posts yet.</div>
          )}
          <ul className="divide-y divide-border">
            {posts.slice(0, 8).map((post) => (
              <li key={post.id} className="flex items-center gap-3 px-5 py-3.5 hover:bg-secondary/50 transition-colors">
                <span
                  className={`shrink-0 px-2 py-0.5 rounded-sm text-[10px] font-bold uppercase tracking-wider ${
                    post.status === "published"
                      ? "bg-accent/10 text-nav-brand"
                      : post.status === "scheduled"
                        ? "bg-primary/10 text-primary"
                        : "bg-secondary text-muted-foreground"
                  }`}
                >
                  {POST_STATUS_LABEL[post.status] ?? post.status}
                </span>
                <Link
                  to={`/admin/posts/${post.id}`}
                  className="flex-1 min-w-0 text-sm font-medium text-foreground hover:text-nav-brand transition-colors truncate"
                >
                  {post.title}
                </Link>
                <span className="hidden sm:flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                  <Eye className="w-3.5 h-3.5" /> {adminNumber(totalViews(post))}
                </span>
                <span className="hidden md:block text-xs text-muted-foreground shrink-0 w-28 text-right">
                  {adminTimeAgo(post.updated_at)}
                </span>
              </li>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
};

export default AdminDashboard;
