import { useState } from "react";
import { ChevronRight, Play } from "lucide-react";
import { Link } from "@/lib/router-compat";
import NewsCard from "./NewsCard";
import { Link as RLink } from "@/lib/router-compat";
import { FALLBACK_IMAGE, timeAgoNp, toNepaliDigits, totalViews, type Post } from "@/lib/news";

export type SectionLayout =
  | "grid" | "list" | "mixed" | "overlay" | "magazine" | "numbered" | "carousel" | "spotlight" | "timeline"
  | "bento" | "hlist" | "split" | "hero" | "tabbed" | "video";
export type LayoutGroup = "Grid" | "Featured" | "List" | "Interactive" | "Multimedia";
/** Single catalogue of homepage section styles, shared by the homepage and the Homepage Sections admin. */
export const SECTION_LAYOUT_META: { id: SectionLayout; label: string; desc: string; group: LayoutGroup }[] = [
  { id: "grid", label: "Grid", desc: "Equal photo cards in rows of four.", group: "Grid" },
  { id: "overlay", label: "Photo Mosaic", desc: "Big photo tile with four smaller tiles, headlines on photos.", group: "Grid" },
  { id: "bento", label: "Bento Editorial Grid", desc: "One large, two medium and three small cards in an asymmetric grid.", group: "Grid" },
  { id: "mixed", label: "Featured + List", desc: "One large story beside a compact list.", group: "Featured" },
  { id: "magazine", label: "Magazine (3 columns)", desc: "Lead in the centre, cards left, headlines right.", group: "Featured" },
  { id: "spotlight", label: "Spotlight Banner", desc: "Wide lead with photo and summary, three cards below.", group: "Featured" },
  { id: "split", label: "Split Editorial Feature", desc: "Large photo on one side, headline and summary on the other.", group: "Featured" },
  { id: "hero", label: "Full-width Hero Feature", desc: "Full-width photo with dark fade, big headline and read-more link.", group: "Featured" },
  { id: "numbered", label: "Lead + Numbered List", desc: "Photo lead with a ranked headline list.", group: "List" },
  { id: "list", label: "Two-column List", desc: "Thumbnail + headline rows in two columns.", group: "List" },
  { id: "hlist", label: "Horizontal News List", desc: "Thumbnail left, headline, summary, category and date right.", group: "List" },
  { id: "timeline", label: "Timeline", desc: "Time-stamped feed, ideal for live or fast-moving news.", group: "List" },
  { id: "carousel", label: "Sliding Cards", desc: "Swipeable row of cards.", group: "Interactive" },
  { id: "tabbed", label: "Tabbed News", desc: "Latest, Popular, Trending and Most Read tabs.", group: "Interactive" },
  { id: "video", label: "Video & Multimedia Showcase", desc: "Large video tile with smaller video cards and play buttons.", group: "Multimedia" },
];
export const LAYOUT_GROUPS: LayoutGroup[] = ["Grid", "Featured", "List", "Interactive", "Multimedia"];
export const SECTION_LAYOUTS: SectionLayout[] = SECTION_LAYOUT_META.map((l) => l.id);

const when = (p: Post) => timeAgoNp(p.published_at ?? p.created_at);

/** Tabs for the Tabbed News style; each tab orders the same real stories differently. */
const TABS: { id: string; label: string; sort: (a: Post, b: Post) => number }[] = [
  { id: "latest", label: "ताजा", sort: (a, b) => +new Date(b.published_at ?? b.created_at) - +new Date(a.published_at ?? a.created_at) },
  { id: "popular", label: "लोकप्रिय", sort: (a, b) => totalViews(b) - totalViews(a) },
  { id: "trending", label: "ट्रेन्डिङ", sort: (a, b) => {
    const score = (p: Post) => totalViews(p) / Math.max(1, (Date.now() - +new Date(p.published_at ?? p.created_at)) / 36e5 + 2);
    return score(b) - score(a);
  } },
  { id: "read", label: "धेरै पढिएको", sort: (a, b) => totalViews(b) - totalViews(a) },
];

const TabbedNews = ({ posts }: { posts: Post[] }) => {
  const [tab, setTab] = useState(TABS[0]!.id);
  const list = [...posts].sort(TABS.find((t) => t.id === tab)!.sort).slice(0, 6);
  return (
    <div>
      <div role="tablist" className="mb-4 flex gap-1 overflow-x-auto border-b border-border scrollbar-hide">
        {TABS.map((t) => (
          <button key={t.id} role="tab" aria-selected={tab === t.id} onClick={() => setTab(t.id)}
            className={`min-h-[44px] shrink-0 border-b-2 px-4 text-[15px] font-semibold transition-colors ${tab === t.id ? "border-accent text-accent" : "border-transparent text-muted-foreground hover:text-foreground"}`}>
            {t.label}
          </button>
        ))}
      </div>
      <div key={tab} className="grid grid-cols-1 gap-x-6 gap-y-5 animate-fade-in sm:grid-cols-2 lg:grid-cols-3">
        {list.map((p) => <NewsCard key={p.id} post={p} variant="horizontal" />)}
      </div>
    </div>
  );
};

const VideoTile = ({ post, big = false }: { post: Post; big?: boolean | undefined }) => (
  <article className="group">
    <RLink to={`/post/${post.slug}`} className="relative block aspect-video overflow-hidden rounded-md bg-muted shadow-card">
      <img src={post.image_url || FALLBACK_IMAGE} alt={post.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      <div className="absolute inset-0" style={{ background: "var(--gradient-overlay)" }} />
      <span className={`absolute left-1/2 top-1/2 flex -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-accent text-accent-foreground shadow-lg transition-transform group-hover:scale-110 ${big ? "h-16 w-16" : "h-10 w-10"}`}>
        <Play className={`${big ? "h-7 w-7" : "h-4 w-4"} translate-x-[1px] fill-current`} />
      </span>
      <span className="absolute bottom-2 right-2 rounded-sm bg-foreground/75 px-1.5 py-0.5 text-[11px] font-semibold text-background">{post.video_url ? "भिडियो" : "फोटो"}</span>
    </RLink>
    <h3 className={`ok-card-title mt-2 line-clamp-2 text-nav-ink transition-colors group-hover:text-nav-brand ${big ? "text-lg sm:text-2xl" : "text-[15px]"}`}>
      <RLink to={`/post/${post.slug}`}>{post.title}</RLink>
    </h3>
    <p className="mt-1 text-[13px] text-muted-foreground">{post.categories?.name_np ? `${post.categories.name_np} · ` : ""}{when(post)}</p>
  </article>
);

/** Image-led tile with the headline over a dark fade. */
const OverlayTile = ({ post, big = false }: { post: Post; big?: boolean | undefined }) => (
  <article className={`group relative overflow-hidden rounded-md shadow-card ${big ? "min-h-[260px] sm:min-h-[380px] h-full" : "min-h-[180px] h-full"}`}>
    <RLink to={`/post/${post.slug}`} className="block h-full">
      <img src={post.image_url || FALLBACK_IMAGE} alt={post.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
      <div className="absolute inset-0" style={{ background: "var(--gradient-overlay)" }} />
      <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
        <h3 className={`ok-card-title text-primary-foreground line-clamp-3 ${big ? "text-lg sm:text-2xl" : "text-base"}`}>{post.title}</h3>
        <p className="mt-1.5 text-[13px] text-primary-foreground/80">{timeAgoNp(post.published_at ?? post.created_at)}</p>
      </div>
    </RLink>
  </article>
);

/** Text-first headline row with a large rank number. */
const NumberedRow = ({ post, n }: { post: Post; n: number }) => (
  <li className="group flex gap-4 border-b border-border py-4 last:border-0">
    <span className="shrink-0 text-3xl font-extrabold leading-none text-accent/30 tabular-nums">{toNepaliDigits(String(n).padStart(2, "0"))}</span>
    <div className="min-w-0">
      <h3 className="ok-card-title text-[15px] text-nav-ink line-clamp-2 transition-colors group-hover:text-nav-brand sm:text-base">
        <RLink to={`/post/${post.slug}`}>{post.title}</RLink>
      </h3>
      <p className="mt-1 text-[13px] text-muted-foreground">{timeAgoNp(post.published_at ?? post.created_at)}</p>
    </div>
  </li>
);

interface CategorySectionProps {
  title: string;
  href?: string | undefined;
  posts: Post[];
  variant?: SectionLayout | undefined;
  columns?: 3 | 4;
}

const CategorySection = ({ title, href, posts, variant = "grid", columns = 3 }: CategorySectionProps) => {
  const lead = posts[0];
  if (!lead) return null;

  return (
    <section className="mb-10">
      <div className="ok-section-heading">
        <h2>{title}</h2>
        {href && (
          <Link
            to={href}
            className="group flex items-center gap-1 text-sm font-medium text-muted-foreground hover:text-accent transition-colors"
          >
            सबै हेर्नुहोस्
            <ChevronRight className="w-4 h-4 transition-transform duration-200 group-hover:translate-x-1" />
          </Link>
        )}
      </div>

      {variant === "grid" && (
        <div className={`grid grid-cols-1 gap-x-5 gap-y-6 min-[480px]:grid-cols-2 ${columns === 4 ? "lg:grid-cols-4" : "xl:grid-cols-3"}`}>
          {posts.slice(0, 8).map((post) => (
            <NewsCard key={post.id} post={post} variant="vertical" />
          ))}
        </div>
      )}

      {variant === "list" && (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-5">
          {posts.slice(0, 6).map((post) => (
            <NewsCard key={post.id} post={post} variant="horizontal" />
          ))}
        </div>
      )}

      {variant === "mixed" && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-6">
            <NewsCard post={lead} variant="vertical" showExcerpt />
          </div>
          <div className="lg:col-span-6 flex flex-col gap-4">
            {posts.slice(1, 5).map((post) => (
              <NewsCard key={post.id} post={post} variant="horizontal" showCategory={false} />
            ))}
          </div>
        </div>
      )}
      {variant === "overlay" && (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-4 lg:grid-rows-2">
          <div className="md:col-span-2 lg:row-span-2"><OverlayTile post={lead} big /></div>
          {posts.slice(1, 5).map((p) => <OverlayTile key={p.id} post={p} />)}
        </div>
      )}

      {variant === "magazine" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="order-1 lg:order-2 lg:col-span-6">
            <NewsCard post={lead} variant="vertical" showExcerpt />
          </div>
          <div className="order-2 grid gap-5 sm:grid-cols-2 lg:order-1 lg:col-span-3 lg:grid-cols-1">
            {posts.slice(1, 3).map((p) => <NewsCard key={p.id} post={p} variant="vertical" showCategory={false} />)}
          </div>
          <div className="order-3 flex flex-col gap-4 lg:col-span-3">
            {posts.slice(3, 8).map((p) => <NewsCard key={p.id} post={p} variant="small" />)}
          </div>
        </div>
      )}

      {variant === "numbered" && (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          <div className="lg:col-span-5"><OverlayTile post={lead} big /></div>
          <ol className="grid grid-cols-1 gap-x-8 sm:grid-cols-2 lg:col-span-7">
            {posts.slice(1, 9).map((p, i) => <NumberedRow key={p.id} post={p} n={i + 1} />)}
          </ol>
        </div>
      )}

      {variant === "spotlight" && (
        <div className="space-y-6">
          <article className="group grid overflow-hidden rounded-md border border-border bg-card shadow-card md:grid-cols-2">
            <RLink to={`/post/${lead.slug}`} className="block aspect-[16/10] overflow-hidden md:aspect-auto md:min-h-[300px]">
              <img src={lead.image_url || FALLBACK_IMAGE} alt={lead.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
            </RLink>
            <div className="flex flex-col justify-center p-5 sm:p-7">
              <h3 className="ok-card-title text-xl text-nav-ink transition-colors group-hover:text-nav-brand sm:text-2xl"><RLink to={`/post/${lead.slug}`}>{lead.title}</RLink></h3>
              {lead.excerpt && <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground">{lead.excerpt}</p>}
              <p className="mt-3 text-[13px] text-muted-foreground">{timeAgoNp(lead.published_at ?? lead.created_at)}</p>
            </div>
          </article>
          <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-3">
            {posts.slice(1, 4).map((p) => <NewsCard key={p.id} post={p} variant="vertical" showCategory={false} />)}
          </div>
        </div>
      )}

      {variant === "timeline" && (
        <ol className="relative ml-2 border-l-2 border-accent/30 sm:ml-3">
          {posts.slice(0, 8).map((p) => (
            <li key={p.id} className="group relative pb-5 pl-5 last:pb-0 sm:pl-7">
              <span className="absolute -left-[7px] top-1.5 h-3 w-3 rounded-full border-2 border-background bg-accent" aria-hidden />
              <p className="text-[12px] font-semibold text-accent">{timeAgoNp(p.published_at ?? p.created_at)}</p>
              <div className="mt-1 flex gap-3">
                <h3 className="ok-card-title min-w-0 flex-1 text-[15px] text-nav-ink line-clamp-2 transition-colors group-hover:text-nav-brand sm:text-base"><RLink to={`/post/${p.slug}`}>{p.title}</RLink></h3>
                <img src={p.image_url || FALLBACK_IMAGE} alt={p.title} width={96} height={64} loading="lazy" decoding="async" className="h-14 w-20 shrink-0 rounded-sm object-cover sm:h-16 sm:w-24" />
              </div>
            </li>
          ))}
        </ol>
      )}

      {variant === "carousel" && (
        <div className="-mx-4 flex snap-x snap-mandatory gap-4 overflow-x-auto px-4 pb-3 scrollbar-hide">
          {posts.slice(0, 10).map((p) => (
            <div key={p.id} className="w-[78%] shrink-0 snap-start min-[480px]:w-[46%] md:w-[31%] lg:w-[23.5%]">
              <NewsCard post={p} variant="vertical" />
            </div>
          ))}
        </div>
      )}

      {variant === "bento" && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:auto-rows-[200px]">
          <div className="sm:col-span-2 lg:row-span-2"><OverlayTile post={lead} big /></div>
          {posts.slice(1, 3).map((p) => <div key={p.id} className="lg:col-span-2"><OverlayTile post={p} /></div>)}
          {posts.length > 3 && (
            <div className="grid grid-cols-1 gap-4 sm:col-span-2 sm:grid-cols-3 lg:col-span-4 lg:row-span-1">
              {posts.slice(3, 6).map((p) => <NewsCard key={p.id} post={p} variant="horizontal" showCategory={false} />)}
            </div>
          )}
        </div>
      )}

      {variant === "hlist" && (
        <ul className="divide-y divide-border">
          {posts.slice(0, 6).map((p) => (
            <li key={p.id} className="group flex gap-4 py-4 first:pt-0 last:pb-0">
              <RLink to={`/post/${p.slug}`} className="block aspect-[4/3] w-28 shrink-0 overflow-hidden rounded-md bg-muted sm:w-48">
                <img src={p.image_url || FALLBACK_IMAGE} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </RLink>
              <div className="min-w-0 flex-1">
                <p className="text-[12px] font-semibold text-accent">{p.categories?.name_np ? `${p.categories.name_np} · ` : ""}<span className="font-normal text-muted-foreground">{when(p)}</span></p>
                <h3 className="ok-card-title mt-1 line-clamp-2 text-base text-nav-ink transition-colors group-hover:text-nav-brand sm:text-lg"><RLink to={`/post/${p.slug}`}>{p.title}</RLink></h3>
                {p.excerpt && <p className="mt-1.5 hidden line-clamp-2 text-[14px] leading-relaxed text-muted-foreground sm:block">{p.excerpt}</p>}
              </div>
            </li>
          ))}
        </ul>
      )}

      {variant === "split" && (
        <div className="space-y-5">
          {posts.slice(0, 2).map((p, i) => (
            <article key={p.id} className="group grid items-center gap-5 overflow-hidden rounded-md border border-border bg-card shadow-card md:grid-cols-2">
              <RLink to={`/post/${p.slug}`} className={`block aspect-[16/10] overflow-hidden ${i % 2 ? "md:order-2" : ""}`}>
                <img src={p.image_url || FALLBACK_IMAGE} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105" />
              </RLink>
              <div className="px-5 pb-6 md:px-7 md:py-6">
                {p.categories?.name_np && <span className="rounded-full bg-accent-soft px-2.5 py-1 text-xs font-semibold text-accent">{p.categories.name_np}</span>}
                <h3 className="ok-card-title mt-3 text-xl text-nav-ink transition-colors group-hover:text-nav-brand sm:text-2xl"><RLink to={`/post/${p.slug}`}>{p.title}</RLink></h3>
                {p.excerpt && <p className="mt-3 line-clamp-3 text-[15px] leading-relaxed text-muted-foreground">{p.excerpt}</p>}
                <p className="mt-3 text-[13px] text-muted-foreground">{p.author_name ? `${p.author_name} · ` : ""}{when(p)}</p>
              </div>
            </article>
          ))}
        </div>
      )}

      {variant === "hero" && (
        <div className="space-y-5">
          <article className="group relative overflow-hidden rounded-md shadow-card">
            <RLink to={`/post/${lead.slug}`} className="block min-h-[320px] sm:min-h-[440px]">
              <img src={lead.image_url || FALLBACK_IMAGE} alt={lead.title} loading="lazy" className="absolute inset-0 h-full w-full object-cover transition-transform duration-700 group-hover:scale-105" />
              <div className="absolute inset-0" style={{ background: "var(--gradient-overlay)" }} />
              <div className="absolute inset-x-0 bottom-0 max-w-3xl p-5 sm:p-8">
                {lead.categories?.name_np && <span className="rounded-sm bg-accent px-2.5 py-1 text-xs font-semibold text-accent-foreground">{lead.categories.name_np}</span>}
                <h3 className="ok-card-title mt-3 line-clamp-3 text-2xl text-primary-foreground sm:text-4xl">{lead.title}</h3>
                {lead.excerpt && <p className="mt-2 hidden line-clamp-2 text-[15px] text-primary-foreground/85 sm:block">{lead.excerpt}</p>}
                <span className="mt-3 inline-flex items-center gap-1 text-sm font-semibold text-primary-foreground">थप पढ्नुहोस् <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" /></span>
              </div>
            </RLink>
          </article>
          {posts.length > 1 && (
            <div className="grid grid-cols-1 gap-5 min-[480px]:grid-cols-2 lg:grid-cols-4">
              {posts.slice(1, 5).map((p) => <NewsCard key={p.id} post={p} variant="small" />)}
            </div>
          )}
        </div>
      )}

      {variant === "tabbed" && <TabbedNews posts={posts} />}

      {variant === "video" && (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="lg:col-span-2"><VideoTile post={[...posts].sort((a, b) => Number(!!b.video_url) - Number(!!a.video_url))[0] ?? lead} big /></div>
          <div className="grid grid-cols-1 gap-4 min-[480px]:grid-cols-2 lg:grid-cols-1">
            {[...posts].sort((a, b) => Number(!!b.video_url) - Number(!!a.video_url)).slice(1, 4).map((p) => <VideoTile key={p.id} post={p} />)}
          </div>
        </div>
      )}
    </section>
  );
};

export default CategorySection;