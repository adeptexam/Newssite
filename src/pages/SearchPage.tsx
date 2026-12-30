import { promptDialog } from "@/components/ConfirmDialog";
import { useMemo } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { Search, SlidersHorizontal, X, Bookmark, Bell, BellOff, Trash2, Zap, MapPin, Clock } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { toast } from "sonner";
import { useSavedSearches } from "@/hooks/useSavedSearches";
import { matchPost, provinceOf, describeParams } from "@/lib/searchFilter";
import { FALLBACK_IMAGE, timeAgoNp } from "@/lib/news";
import SiteLayout from "@/components/SiteLayout";
import Sidebar from "@/components/Sidebar";
import { PROVINCES } from "@/components/ProvinceNews";
import { usePublishedPosts, useCategoryTree } from "@/hooks/useNews";
import { toNepaliDigits, type Post } from "@/lib/news";
import EmptyNewsroom from "@/components/EmptyNewsroom";

const field =
  "w-full rounded-lg border border-border bg-card px-3 py-2 text-sm focus:outline-hidden focus:ring-2 focus:ring-accent/40 focus:border-accent";
const label = "block text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1.5";

const strip = (h?: string | null | undefined) => (h ?? "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
const esc = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const Highlight = ({ text, q }: { text: string; q: string }) => {
  if (!q) return <>{text}</>;
  const parts = text.split(new RegExp(`(${esc(q)})`, "gi"));
  return (
    <>
      {parts.map((part, i) =>
        part.toLowerCase() === q.toLowerCase() ? (
          <mark key={i} className="bg-accent/20 text-foreground rounded-sm px-0.5">{part}</mark>
        ) : (
          part
        ),
      )}
    </>
  );
};

const snippet = (p: Post, q: string) => {
  const text = strip(p.excerpt) || strip(p.content);
  if (!q) return text.slice(0, 180);
  const i = text.toLowerCase().indexOf(q.toLowerCase());
  if (i < 0) return text.slice(0, 180);
  const start = Math.max(0, i - 60);
  return (start ? "…" : "") + text.slice(start, start + 200) + "…";
};

const ResultCard = ({ post, q }: { post: Post; q: string }) => {
  const prov = provinceOf(post);
  const href = `/post/${post.slug}`;
  return (
    <article
      className={`group mb-3 grid grid-cols-[112px_minmax(0,1fr)] gap-3 rounded-lg border bg-card p-3 transition-shadow hover:shadow-card sm:grid-cols-[200px_1fr] sm:gap-4 sm:p-4 ${
        post.is_breaking ? "border-destructive/50 border-l-4 border-l-destructive" : "border-border"
      }`}
    >
      <Link to={href} className="relative block overflow-hidden rounded-lg aspect-[4/3] sm:aspect-[16/10]">
        <img src={post.image_url || FALLBACK_IMAGE} alt={post.title} loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105" />
        {post.is_breaking && (
          <span className="absolute top-1.5 left-1.5 inline-flex items-center gap-1 rounded-sm bg-destructive px-1.5 py-0.5 text-[10px] font-bold text-destructive-foreground animate-pulse">
            <Zap className="w-3 h-3" /> ब्रेकिङ
          </span>
        )}
      </Link>
      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-1.5">
          {post.categories?.name_np && (
            <span className="px-2 py-0.5 text-xs font-bold rounded-sm bg-nav-brand text-primary-foreground">{post.categories.name_np}</span>
          )}
          {prov && (
            <span className="inline-flex items-center gap-0.5 px-2 py-0.5 text-xs font-semibold rounded-sm bg-secondary text-secondary-foreground">
              <MapPin className="w-3 h-3" /> {prov.name} प्रदेश
            </span>
          )}
        </div>
        <h3 className={`ok-card-title mt-1.5 text-base sm:text-lg line-clamp-2 group-hover:text-nav-brand transition-colors ${post.is_breaking ? "text-destructive" : "text-foreground"}`}>
          <Link to={href}><Highlight text={post.title} q={q} /></Link>
        </h3>
        <p className="hidden sm:block mt-1.5 text-sm text-muted-foreground line-clamp-2"><Highlight text={snippet(post, q)} q={q} /></p>
        <span className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground">
          <Clock className="w-3 h-3" /> {timeAgoNp(post.published_at ?? post.created_at)}
        </span>
      </div>
    </article>
  );
};

const SavedPanel = ({ current }: { current: URLSearchParams }) => {
  const { user, searches, save, update, remove, markSeen } = useSavedSearches();
  if (!user)
    return (
      <div id="saved" className="ok-surface p-4 mb-6 text-sm text-muted-foreground">
        <Bookmark className="inline w-4 h-4 mr-1 text-nav-brand" />
        खोज सेभ गरी नयाँ समाचारको सूचना पाउन <Link to="/auth" className="font-semibold text-nav-brand">लगइन गर्नुहोस्</Link>।
      </div>
    );
  const onSave = async () => {
    const name = await promptDialog("नयाँ समाचार आउँदा सूचना पाउन यो खोजलाई नाम दिनुहोस्।", describeParams(current), { title: "खोज सेभ गर्नुहोस्", label: "खोजको नाम", confirmLabel: "सेभ गर्नुहोस्" });
    if (!name) return;
    save.mutate({ name, params: current.toString() }, {
      onSuccess: () => toast.success("खोज सेभ भयो — नयाँ मिल्दो समाचार आउँदा सूचना पाउनुहुनेछ"),
      onError: () => toast.error("सेभ गर्न सकिएन"),
    });
  };
  return (
    <div id="saved" className="ok-surface p-4 sm:p-5 mb-6">
      <div className="flex items-center justify-between gap-3">
        <h2 className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
          <Bookmark className="w-4 h-4 text-nav-brand" /> सेभ गरिएका खोज
        </h2>
        <button type="button" onClick={onSave}
          className="inline-flex items-center gap-1.5 rounded-lg bg-nav-brand px-3 py-1.5 text-xs font-bold text-nav-paper hover:opacity-90">
          <Bookmark className="w-3.5 h-3.5" /> यो खोज सेभ गर्नुहोस्
        </button>
      </div>
      {searches.length === 0 ? (
        <p className="mt-3 text-xs text-muted-foreground">अहिलेसम्म कुनै खोज सेभ गरिएको छैन।</p>
      ) : (
        <ul className="mt-3 divide-y divide-border">
          {searches.map((s) => (
            <li key={s.id} className="py-2.5 flex items-center gap-2">
              <Link to={`/search?${s.params}`} onClick={() => markSeen(s.id)} className="flex-1 min-w-0">
                <span className="block text-sm font-semibold text-foreground truncate">{s.name}</span>
                <span className="block text-xs text-muted-foreground truncate">{describeParams(new URLSearchParams(s.params))}</span>
              </Link>
              {s.fresh.length > 0 && (
                <span className="shrink-0 rounded-full bg-destructive px-2 py-0.5 text-[10px] font-bold text-destructive-foreground">
                  {toNepaliDigits(s.fresh.length)} नयाँ
                </span>
              )}
              <button type="button" title={s.alerts_enabled ? "सूचना बन्द" : "सूचना खुला"}
                onClick={() => update.mutate({ id: s.id, alerts_enabled: !s.alerts_enabled })}
                className="p-1.5 rounded-sm hover:bg-secondary text-muted-foreground">
                {s.alerts_enabled ? <Bell className="w-4 h-4 text-nav-brand" /> : <BellOff className="w-4 h-4" />}
              </button>
              <button type="button" title="हटाउनुहोस्" onClick={() => remove.mutate(s.id)}
                className="p-1.5 rounded-sm hover:bg-secondary text-muted-foreground hover:text-destructive">
                <Trash2 className="w-4 h-4" />
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const SearchPage = () => {
  const [params, setParams] = useSearchParams();
  const { data: posts = [], isLoading } = usePublishedPosts(300, true);
  const { data: tree = [] } = useCategoryTree();

  const q = (params.get("q") ?? "").trim();
  const cat = params.get("cat") ?? "";
  const prov = params.get("prov") ?? "";
  const from = params.get("from") ?? "";
  const to = params.get("to") ?? "";
  const src = params.get("src") ?? "";
  const breaking = params.get("breaking") === "1";

  const set = (key: string, value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value);
    else next.delete(key);
    setParams(next, { replace: true });
  };

  const sources = useMemo(
    () => Array.from(new Set(posts.map((p) => p.source_name).filter(Boolean) as string[])).sort(),
    [posts],
  );

  const results = useMemo(() => posts.filter((p) => matchPost(p, params)), [posts, params]);

  const hasFilters = !!(cat || prov || from || to || src || breaking);

  return (
    <SiteLayout>
      <div className="cmd-head">
        <div className="container mx-auto px-4 py-7 md:py-9">
          <h1 className="text-3xl font-extrabold text-foreground md:text-4xl">समाचार खोज</h1>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {q ? `“${q}”` : "शब्द वा फिल्टर प्रयोग गरेर समाचार खोज्नुहोस्"}
          </p>
          <div className="mt-5 max-w-xl relative">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <input
              value={q}
              onChange={(e) => set("q", e.target.value)}
              placeholder="शीर्षक, सामग्री वा स्रोत खोज्नुहोस्…"
               className="w-full rounded-lg border border-border bg-card py-3 pl-10 pr-4 text-sm text-foreground placeholder:text-muted-foreground focus:outline-hidden focus:ring-2 focus:ring-ring/30"
            />
          </div>
        </div>
      </div>

       <main className="container mx-auto grid grid-cols-1 gap-8 px-4 py-8 lg:grid-cols-12">
        <aside className="lg:col-span-3 min-w-0 lg:sticky lg:top-20 lg:self-start">
          <div className="ok-surface p-4 sm:p-5">
            <div className="flex items-center justify-between gap-3">
              <h2 className="inline-flex items-center gap-2 text-sm font-bold text-foreground">
                <SlidersHorizontal className="w-4 h-4 text-nav-brand" /> फिल्टर
              </h2>
              {hasFilters && (
                <button
                  type="button"
                  onClick={() => setParams(q ? new URLSearchParams({ q }) : new URLSearchParams(), { replace: true })}
                  className="inline-flex items-center gap-1 text-xs font-semibold text-muted-foreground hover:text-nav-brand"
                >
                  <X className="w-3.5 h-3.5" /> हटाउनुहोस्
                </button>
              )}
            </div>

            <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-1">
              <div>
                <span className={label}>श्रेणी</span>
                <select className={field} value={cat} onChange={(e) => set("cat", e.target.value)}>
                  <option value="">सबै श्रेणी</option>
                  {tree.map((c) => (
                    <optgroup key={c.id} label={c.name_np}>
                      <option value={c.slug}>{c.name_np}</option>
                      {c.children.map((sub) => (
                        <option key={sub.id} value={sub.slug}>
                          &nbsp;&nbsp;{sub.name_np}
                        </option>
                      ))}
                    </optgroup>
                  ))}
                </select>
              </div>

              <div>
                <span className={label}>प्रदेश</span>
                <select className={field} value={prov} onChange={(e) => set("prov", e.target.value)}>
                  <option value="">सबै प्रदेश</option>
                  {PROVINCES.map((p) => (
                    <option key={p.id} value={p.id}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className={label}>स्रोत</span>
                <select className={field} value={src} onChange={(e) => set("src", e.target.value)}>
                  <option value="">सबै स्रोत</option>
                  {sources.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <span className={label}>मिति (देखि)</span>
                <input type="date" className={field} value={from} onChange={(e) => set("from", e.target.value)} />
              </div>

              <div>
                <span className={label}>मिति (सम्म)</span>
                <input type="date" className={field} value={to} onChange={(e) => set("to", e.target.value)} />
              </div>

              <div className="flex items-end lg:items-center">
                <label className="inline-flex items-center gap-2 text-sm font-semibold text-foreground">
                  <input
                    type="checkbox"
                    checked={breaking}
                    className="accent-[hsl(var(--accent))] w-4 h-4"
                    onChange={(e) => set("breaking", e.target.checked ? "1" : "")}
                  />
                  ब्रेकिङ न्युज मात्र
                </label>
              </div>
            </div>
          </div>
        </aside>

        <div className="lg:col-span-6 min-w-0">
          <SavedPanel current={params} />
          <p className="mt-5 mb-1 text-sm text-muted-foreground">
            {toNepaliDigits(results.length)} समाचार भेटियो
          </p>

          {isLoading && <div className="h-40 rounded-xl bg-muted animate-pulse" />}
          {!isLoading && !results.length && (
             <EmptyNewsroom title="कुनै नतिजा भेटिएन" description="खोज शब्द वा फिल्टर परिवर्तन गरेर फेरि प्रयास गर्नुहोस्।" actionHref="/search" actionLabel="फिल्टर हटाउनुहोस्" />
          )}
          {results.map((post) => (
            <ResultCard key={post.id} post={post} q={q} />
          ))}
        </div>

        <div className="lg:col-span-3 min-w-0">
          <Sidebar trending={posts} />
        </div>
      </main>
    </SiteLayout>
  );
};

export default SearchPage;
