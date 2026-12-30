import StoryVideo from "@/components/StoryVideo";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link, useParams } from "@/lib/router-compat";
import { ArrowLeft, Clock, Eye, Tag } from "lucide-react";
import SiteLayout from "@/components/SiteLayout";
import { ArticleSkeleton } from "@/components/Skeletons";
import Sidebar from "@/components/Sidebar";
import CategoryStory from "@/components/CategoryStory";
import StoryCategoryLabel from "@/components/StoryCategoryLabel";
import { Button } from "@/components/ui/button";
import { toHtml, splitArticleHtml } from "@/lib/newsHtml";
import { enhanceArticle } from "@/lib/enhanceArticle";
import ShareBar from "@/components/post/ShareBar";
import StickyShareBar from "@/components/post/StickyShareBar";
import KeyPoints, { buildKeyPoints } from "@/components/post/KeyPoints";
import CommentsSection from "@/components/post/CommentsSection";
import ReadingProgress from "@/components/post/ReadingProgress";
import ReactionBar from "@/components/post/ReactionBar";
import AdSlot from "@/components/ads/AdSlot";
import WebStoriesSection from "@/components/WebStoriesSection";
import MissedStories from "@/components/post/MissedStories";
import ArticleToolbar from "@/components/post/ArticleToolbar";
import { bodyPx, clampFontLevel, DEFAULT_FONT_LEVEL, titleScale } from "@/lib/fontScale";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { usePost, usePublishedPosts } from "@/hooks/useNews";
import { useComments } from "@/hooks/useComments";
import { useReadTracking } from "@/hooks/useReadTracking";
import { useAuthorName } from "@/hooks/useAuthorName";
import { BRAND } from "@/lib/brand";
import { readOptimization } from "@/lib/articleOptimization";
import AuthorBio, { type AuthorProfile } from "@/components/post/AuthorBio";
import CorrectionsNotice from "@/components/post/CorrectionsNotice";
import {
  FALLBACK_IMAGE, authorRole, displayAuthor, readingTimeNp, timeAgoNp, toNepaliDigits, totalViews,
} from "@/lib/news";

const PostPage = () => {
  const { slug } = useParams<{ slug: string }>();
  const { data: post, isLoading } = usePost(slug);
  const { data: allPosts = [] } = usePublishedPosts();
  const [fontLevel, setFontLevelState] = useState(DEFAULT_FONT_LEVEL);
  // Saved reader text size lives in this browser only, so read it after the page mounts.
  useEffect(() => {
    setFontLevelState(clampFontLevel(Number(localStorage.getItem("article-font-level") ?? DEFAULT_FONT_LEVEL)));
  }, []);
  const setFontLevel = (l: number) => {
    const v = clampFontLevel(l);
    setFontLevelState(v);
    localStorage.setItem("article-font-level", String(v));
  };
  const { data: comments = [] } = useComments(post?.id);
  const counted = useRef<string | null>(null);
  const commentsRef = useRef<HTMLElement>(null);
  const articleRef = useRef<HTMLElement>(null);
  const html = useMemo(() => toHtml(post?.content), [post?.content]);
  const [htmlTop, htmlBottom] = useMemo(() => splitArticleHtml(html), [html]);
  const optimization = readOptimization(post?.optimization_data);
  const keyPoints = optimization?.takeaways.length ? optimization.takeaways : buildKeyPoints(html, post?.excerpt);

  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => enhanceArticle(bodyRef.current), [htmlTop, htmlBottom, post?.id]);

  useEffect(() => {
    if (!post) return;
    window.scrollTo({ top: 0 });
  }, [post]);

  useEffect(() => {
    if (!slug || counted.current === slug) return;
    counted.current = slug;
    void supabase.rpc("increment_post_views", { _slug: slug }).then(() => undefined);
  }, [slug]);

  useReadTracking(post?.id, articleRef);


  const sameCategory = allPosts.filter((p) => p.category_id === post?.category_id);
  const related = sameCategory.filter((p) => p.id !== post?.id).slice(0, 4);
  const index = sameCategory.findIndex((p) => p.id === post?.id);
  const liveAuthor = useAuthorName(post?.author_id);
  const author = post?.author_id && liveAuthor ? liveAuthor : displayAuthor(post);
  const { data: authorProfile = null } = useQuery({
    queryKey: ["author-profile", post?.author_id],
    enabled: !!post?.author_id,
    staleTime: 60_000,
    queryFn: async () => {
      if (!post?.author_id) return null;
      const { data, error } = await supabase.rpc("author_profile", { _id: post.author_id });
      if (error) throw error;
      return (data?.[0] ?? null) as AuthorProfile | null;
    },
  });
  const authorAvatar = authorProfile?.avatar_url ?? null;
  const role = authorRole(post);
  const tags = useMemo(() => {
    if (!post) return [] as string[];
    if (post.seo_keywords?.length) return [post.categories?.name_np, ...post.seo_keywords].filter(Boolean) as string[];
    const words = post.title.split(/\s+/).filter((w) => w.length > 2).slice(0, 3);
    return [post.categories?.name_np, ...words].filter(Boolean) as string[];
  }, [post]);

  const scrollToComments = () =>
    commentsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  const commentTotal = comments.length;
  return (
    <SiteLayout>
      {post && <ReadingProgress targetRef={bodyRef} contentKey={post.id} />}
      <div className="container mx-auto px-4 pt-4">
        <AdSlot slot="header" />
      </div>
      <main className="container mx-auto px-4 pb-10 pt-6 md:py-8">
        <article ref={articleRef} className="min-w-0 xl:grid xl:grid-cols-[64px_minmax(0,1fr)] xl:gap-x-6">
          {isLoading && (
            <ArticleSkeleton />
          )}

          {!isLoading && !post && (
            <div className="ok-surface p-12 text-center">
              <h1 className="text-2xl font-extrabold text-foreground">समाचार भेटिएन</h1>
              <Link to="/" className="mt-4 inline-flex items-center gap-2 text-nav-brand font-semibold">
                <ArrowLeft className="w-4 h-4" /> होमपेज फर्कनुहोस्
              </Link>
            </div>
          )}

          {post && (
            <>
              <div className="hidden xl:row-span-2 xl:block">
                <div className="sticky top-24"><ShareBar title={post.title} postId={post.id} commentCount={commentTotal} vertical onCommentClick={scrollToComments} /></div>
              </div>
              <header className="min-w-0 border-b border-nav-border pb-5 sm:pb-6">
              <nav aria-label="समाचारको बाटो" className="mb-3 flex flex-wrap items-center gap-x-2 text-sm text-muted-foreground">
                <Link to="/" className="inline-flex min-h-11 items-center hover:text-nav-brand hover:underline">गृहपृष्ठ</Link>
                {post.categories && <><span aria-hidden="true">/</span><Link to={`/category/${post.categories.slug}`} className="inline-flex min-h-11 items-center hover:text-nav-brand hover:underline">{post.categories.name_np}</Link></>}
                <span aria-hidden="true">/</span><span aria-current="page">समाचार</span>
              </nav>
              {post.categories && (
                <Link
                  to={`/category/${post.categories.slug}`}
                   className="inline-flex underline-offset-4 hover:underline focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-nav-brand"
                >
                   <StoryCategoryLabel>{post.categories.name_np}</StoryCategoryLabel>
                </Link>
              )}

               <h1 className="mt-3 font-noto text-[1.75rem] font-bold !leading-[1.42] text-nav-ink sm:mt-4 sm:text-4xl lg:text-[2.75rem]">
                <span style={{ fontSize: `${titleScale(fontLevel)}em` }}>{post.title}</span>
              </h1>

              {post.excerpt && (
                 <p className="mt-4 text-base leading-relaxed text-muted-foreground md:text-lg">
                  {post.excerpt}
                </p>
              )}

              <div className="mt-5 flex flex-col gap-3 rounded-lg border border-nav-border/80 bg-card/70 px-3.5 py-3 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <Link to={post.author_id ? `/author/${post.author_id}` : "/"} rel="author" className="flex min-w-0 items-center gap-2.5 rounded-md hover:opacity-85 focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-nav-brand">
                  <span className="grid h-10 w-10 shrink-0 place-items-center overflow-hidden rounded-full ok-ink-band text-sm font-extrabold ring-1 ring-nav-border">
                    {authorAvatar ? <img src={authorAvatar} alt={`${author}को फोटो`} width={40} height={40} className="h-full w-full object-cover" /> : author.charAt(0)}
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-bold leading-tight text-foreground">{author}</span>
                    <span className="block truncate text-xs text-muted-foreground">{role}</span>
                  </span>
                </Link>
                <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 border-t border-nav-border/60 pt-2.5 text-xs sm:border-t-0 sm:pt-0 sm:text-sm">
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <Clock className="h-3.5 w-3.5 shrink-0 text-nav-brand" /> {timeAgoNp(post.published_at ?? post.created_at)}
                  </span>
                  <span aria-hidden="true" className="text-nav-border">•</span>
                  <span className="whitespace-nowrap">{readingTimeNp(post.content)}</span>
                  <span aria-hidden="true" className="text-nav-border">•</span>
                  <span className="inline-flex items-center gap-1 whitespace-nowrap">
                    <Eye className="h-3.5 w-3.5 shrink-0 text-nav-brand" /> {toNepaliDigits(totalViews(post))} पटक पढिएको
                  </span>
                </div>
              </div>

              <CorrectionsNotice postId={post.id} />

              <div className="mt-3 xl:hidden">
                <ShareBar title={post.title} postId={post.id} commentCount={commentTotal} />
              </div>
              </header>
              <div className="grid min-w-0 grid-cols-1 gap-8 pt-6 lg:grid-cols-12 lg:pt-8">
              <div className="min-w-0 lg:col-span-8">
              <AdSlot slot="post_top" className="mt-5" />

              {post.video_url ? (
                <figure className="mt-6 overflow-hidden rounded-md">
                  <StoryVideo url={post.video_url} poster={post.image_url} title={post.title} />
                </figure>
              ) : post.image_url ? (
              <figure className="relative mt-6">
                <img
                  src={post.image_url}
                  alt={post.title}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  width={1200}
                  height={675}
                  className="aspect-[16/9] w-full rounded-md object-cover"
                />
                {(post.image_url.includes("news-illustrations/") || post.image_url.includes("/ai-")) && (
                  <span className="pointer-events-none absolute bottom-8 right-2 rounded bg-foreground/35 px-2 py-0.5 text-[11px] font-medium text-background/85 backdrop-blur-sm">AI Generated Image</span>
                )}
                <figcaption className="mt-2 text-center text-xs text-muted-foreground">
                  {post.categories?.name_np ?? ""}
                </figcaption>
              </figure>
              ) : null}

              <div className="mt-6">
                <ArticleToolbar
                  title={post.title}
                  postId={post.id}
                  audioUrl={post.audio_url}
                  audioStatus={post.audio_status}
                  readText={() => `${post.title}\n${bodyRef.current?.querySelectorAll('.ok-prose') ? Array.from(bodyRef.current.querySelectorAll('.ok-prose')).map((e) => (e as HTMLElement).innerText).join('\n') : ''}`}
                  fontLevel={fontLevel}
                  onFontLevel={setFontLevel}
                />
              </div>

              <div className="mt-6" style={{ "--article-fs": `${bodyPx(fontLevel)}px` } as CSSProperties}>
                {optimization?.direct_answer && <p className="ok-reader-text mb-4 leading-relaxed">{optimization.direct_answer}</p>}
                <KeyPoints points={keyPoints} />
              </div>

              <div ref={bodyRef} data-font-px={bodyPx(fontLevel)} style={{ "--article-fs": `${bodyPx(fontLevel)}px` } as CSSProperties}>
                <div data-read-section="body" className="ok-prose mt-7" dangerouslySetInnerHTML={{ __html: htmlTop }} />

                {htmlBottom && (
                  <>
                    <AdSlot slot="post_mid" className="my-7" />
                    <div className="ok-prose" dangerouslySetInnerHTML={{ __html: htmlBottom }} />
                  </>
                )}
              </div>

              {optimization?.faq.length ? <section className="mt-7 border-y border-border py-5" aria-label="समाचारका प्रश्न र उत्तर">
                <h2 className="mb-4 font-headline text-xl font-bold">प्रश्न र उत्तर</h2>
                {optimization.faq.map((item) => <details key={item.question} className="border-b border-border py-3"><summary className="cursor-pointer font-semibold">{item.question}</summary><p className="mt-3 leading-relaxed">{item.answer}</p></details>)}
              </section> : null}
              {post.source_url?.startsWith("https://") && <p className="mt-5 text-sm text-muted-foreground">स्रोत: <a className="text-primary underline" href={post.source_url} target="_blank" rel="noopener noreferrer">{post.source_name || "मूल समाचार"}</a></p>}
              {post.optimized_related.length > 0 && <nav aria-label="थप समाचार" className="mt-5 space-y-2 border-l-2 border-primary pl-4"><h2 className="font-bold">यो पनि पढ्नुहोस्</h2>{post.optimized_related.map((item) => <Link key={item.slug} to={`/post/${item.slug}`} className="block text-primary hover:underline">{item.title}</Link>)}</nav>}

              {Array.isArray(post.attachments) && post.attachments.length > 0 && (
                <section aria-label="संलग्न कागजात" className="mt-7 rounded-lg border border-border bg-card p-4">
                  <h2 className="mb-3 font-headline text-lg font-bold text-foreground">संलग्न कागजात</h2>
                  <ul className="space-y-2">
                    {post.attachments.filter((a) => /^https?:\/\//.test(a.url)).map((a) => (
                      <li key={a.url}>
                        <a href={a.url} target="_blank" rel="noopener noreferrer nofollow" className="flex items-center gap-3 rounded-md border border-border px-3 py-2 text-sm hover:border-accent hover:text-accent">
                          <span className="rounded bg-accent/10 px-2 py-0.5 text-xs font-bold uppercase text-accent">{a.type}</span>
                          <span className="flex-1 truncate">{a.name}</span>
                          <span className="text-xs text-muted-foreground">खोल्नुहोस् ↗</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </section>
              )}

              <div data-read-section="reactions">
                <ReactionBar postId={post.id} />
              </div>


              <AdSlot slot="post_bottom" className="mt-8" />

              {tags.length > 0 && (
                <div className="mt-8 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 text-sm font-bold text-foreground">
                    <Tag className="w-4 h-4 text-accent" /> ट्यागहरू :
                  </span>
                  {tags.map((t) => (
                    <Link
                      key={t}
                      to={`/search?q=${encodeURIComponent(t)}`}
                      className="px-3 py-1 rounded-full bg-secondary text-xs font-semibold text-foreground hover:bg-accent hover:text-accent-foreground transition-colors"
                    >
                      #{t}
                    </Link>
                  ))}
                </div>
              )}

              <div className="mt-8 rounded-lg border border-border bg-surface p-4 sm:flex sm:items-center sm:justify-between sm:gap-4">
                <p className="mb-3 text-sm font-bold text-foreground sm:mb-0">यो समाचार सेयर गर्नुहोस्</p>
                <ShareBar
                  title={post.title}
                  postId={post.id}
                  commentCount={commentTotal}
                  compact
                  showEngagement
                  onCommentClick={scrollToComments}
                />
              </div>

              <AuthorBio profile={authorProfile} name={author} role={role} />

              <div data-read-section="comments">
                <CommentsSection ref={commentsRef} postId={post.id} />
              </div>

              </div>
              <div className="min-w-0 lg:col-span-4"><Sidebar trending={allPosts} /></div>
              </div>
            </>
          )}
        </article>

      </main>
      {post && related.length > 0 && <div className="container mx-auto px-4">              {related.length > 0 && (
                 <section data-read-section="related" aria-label="सम्बन्धित समाचार" className="mt-12">
                   <div className="mb-6 border-b border-nav-border pb-3">
                     <h2 className="flex items-center gap-2 text-xl font-bold text-nav-ink"><span className="h-5 w-1 shrink-0 bg-nav-accent" aria-hidden />सम्बन्धित समाचार</h2>
                  </div>
                   <div className="grid grid-cols-1 gap-x-6 gap-y-8 min-[480px]:grid-cols-2 lg:grid-cols-4">
                    {related.map((r) => (
                       <CategoryStory key={r.id} post={r} />
                    ))}
                  </div>
                </section>
              )}

</div>}
      {post && <><WebStoriesSection /><MissedStories posts={allPosts} excludeId={post.id} /></>}
      <div className="container mx-auto px-4 pb-20 xl:pb-8">
        <AdSlot slot="footer" />
      </div>
      {post && (
        <StickyShareBar
          title={post.title}
          postId={post.id}
          commentCount={commentTotal}
          onCommentClick={scrollToComments}
        />
      )}
    </SiteLayout>
  );
};

export default PostPage;
