import StoryVideo from "@/components/StoryVideo";
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";
import { Link, useParams } from "@/lib/router-compat";
import { ArrowLeft, ArrowRight, Clock, Eye, Tag } from "lucide-react";
import SiteLayout from "@/components/SiteLayout";
import Sidebar from "@/components/Sidebar";
import CategoryStory from "@/components/CategoryStory";
import StoryCategoryLabel from "@/components/StoryCategoryLabel";
import { Button } from "@/components/ui/button";
import { toHtml } from "@/components/RichTextEditor";
import { enhanceArticle } from "@/lib/enhanceArticle";
import ShareBar from "@/components/post/ShareBar";
import KeyPoints, { buildKeyPoints } from "@/components/post/KeyPoints";
import CommentsSection from "@/components/post/CommentsSection";
import AuthorCard from "@/components/post/AuthorCard";
import ReadingProgress from "@/components/post/ReadingProgress";
import ReactionBar from "@/components/post/ReactionBar";
import AdSlot from "@/components/PromoSlot";
import ArticleToolbar from "@/components/post/ArticleToolbar";
import { bodyPx, clampFontLevel, DEFAULT_FONT_LEVEL, titleScale } from "@/lib/fontScale";
import { supabase } from "@/integrations/supabase/client";
import { useQuery } from "@tanstack/react-query";
import { usePost, usePublishedPosts } from "@/hooks/useNews";
import { useComments } from "@/hooks/useComments";
import { useReadTracking } from "@/hooks/useReadTracking";
import { useAuthorName } from "@/hooks/useAuthorName";
import { categoryPhotography } from "@/lib/categoryPhotography";
import { BRAND } from "@/lib/brand";
import { newsArticleSchema, setCanonical, setJsonLd } from "@/lib/seo";
import CorrectionsNotice from "@/components/post/CorrectionsNotice";
import {
  authorRole, displayAuthor, readingTimeNp, storyImage, timeAgoNp, toNepaliDigits, totalViews,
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
  const [htmlTop, htmlBottom] = useMemo(() => {
    // Split only between top-level nodes so rich blocks (accordions, tabs, tables) are never cut.
    if (typeof document === "undefined" || !html) return [html, ""];
    const box = document.createElement("div");
    box.innerHTML = html;
    const nodes = Array.from(box.childNodes);
    const paraIdx = nodes.map((n, i) => (n.nodeName === "P" ? i : -1)).filter((i) => i >= 0);
    if (paraIdx.length < 4) return [html, ""];
    const cut = (paraIdx[Math.ceil(paraIdx.length / 2) - 1] ?? 0) + 1;
    const ser = (list: ChildNode[]) => list.map((n) => (n as Element).outerHTML ?? n.textContent ?? "").join("");
    return [ser(nodes.slice(0, cut)), ser(nodes.slice(cut))];
  }, [html]);
  const keyPoints = useMemo(() => buildKeyPoints(html, post?.excerpt), [html, post?.excerpt]);

  const bodyRef = useRef<HTMLDivElement>(null);
  useEffect(() => enhanceArticle(bodyRef.current), [htmlTop, htmlBottom, post?.id]);

  useEffect(() => {
    if (!post) return;
    document.title = `${post.title} | ${BRAND.name}`;
    const meta = document.querySelector('meta[name="description"]');
    if (meta && post.excerpt) meta.setAttribute("content", post.excerpt.slice(0, 155));
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", post.excerpt?.slice(0, 155) || BRAND.description);
    document.querySelector('meta[property="og:type"]')?.setAttribute("content", "article");
    const img = storyImage(post);
    let ogImg = document.querySelector('meta[property="og:image"]');
    if (!ogImg) { ogImg = document.createElement("meta"); ogImg.setAttribute("property", "og:image"); document.head.appendChild(ogImg); }
    ogImg.setAttribute("content", img);
    setCanonical(`/post/${post.slug}`);
    window.scrollTo({ top: 0 });
    return () => setJsonLd(null);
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
  const prev = index > 0 ? sameCategory[index - 1] : null;
  const next = index >= 0 && index < sameCategory.length - 1 ? sameCategory[index + 1] : null;
  const liveAuthor = useAuthorName(post?.author_id);
  const author = post?.author_id && liveAuthor ? liveAuthor : displayAuthor(post);
  const { data: authorAvatar } = useQuery({
    queryKey: ["author-profile", post?.author_id],
    enabled: !!post?.author_id,
    staleTime: 60_000,
    queryFn: async () => {
      const { data, error } = await supabase.rpc("author_profile", { _id: post!.author_id! });
      if (error) throw error;
      return data?.[0] ?? null;
    },
    select: (p: { avatar_url?: string | null | undefined } | null) => p?.avatar_url ?? null,
  });
  const role = authorRole(post);
  useEffect(() => {
    if (!post) return;
    setJsonLd(newsArticleSchema({
      title: post.title, slug: post.slug, excerpt: post.excerpt, image: storyImage(post),
      publishedAt: post.published_at, updatedAt: post.updated_at, author, authorId: post.author_id,
      category: post.categories ? { name_np: post.categories.name_np, slug: post.categories.slug } : null,
      publisherName: BRAND.name, publisherLogo: BRAND.logo,
    }));
  }, [post, author]);
  const tags = useMemo(() => {
    if (!post) return [] as string[];
    if (post.seo_keywords?.length) return [post.categories?.name_np, ...post.seo_keywords].filter(Boolean) as string[];
    const words = post.title.split(/\s+/).filter((w) => w.length > 2).slice(0, 3);
    return [post.categories?.name_np, ...words].filter(Boolean) as string[];
  }, [post]);

  const scrollToComments = () =>
    commentsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <SiteLayout content={{kind:"post",slug,category:post?.categories?.slug,categories:post?.category_id?[post.category_id]:[]}}>
      <ReadingProgress />
      <div className="container mx-auto px-4 pt-4">
        <AdSlot slot="header" />
      </div>
      <main className="container mx-auto px-4 pb-10 pt-6 md:py-8">
        <article ref={articleRef} className="min-w-0 xl:grid xl:grid-cols-[64px_minmax(0,1fr)] xl:gap-x-6">
          {isLoading && (
            <div className="min-h-[100svh] space-y-4">
              <div className="h-6 w-1/3 rounded-sm bg-muted animate-pulse" />
              <div className="h-12 rounded-sm bg-muted animate-pulse" />
              <div className="aspect-[16/9] rounded-xl bg-muted animate-pulse" />
            </div>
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
                <div className="sticky top-24"><ShareBar title={post.title} postId={post.id} commentCount={comments.length} vertical onCommentClick={scrollToComments} /></div>
              </div>
              <header className="min-w-0 border-b border-nav-border pb-5 sm:pb-6">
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

              <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-3 text-sm text-muted-foreground">
                <span className="flex items-center gap-2">
                  <span className="w-9 h-9 overflow-hidden rounded-full ok-ink-band grid place-items-center text-sm font-extrabold">
                    {authorAvatar ? <img src={authorAvatar} alt="" className="h-full w-full object-cover" /> : author.charAt(0)}
                  </span>
                  <span>
                    <span className="block text-sm font-bold text-foreground">{author}</span>
                    <span className="block text-xs">{role}</span>
                  </span>
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5" /> {timeAgoNp(post.published_at ?? post.created_at)}
                </span>
                <span>{readingTimeNp(post.content)}</span>
                <span className="inline-flex items-center gap-1.5">
                  <Eye className="w-3.5 h-3.5" /> {toNepaliDigits(totalViews(post))} पटक पढिएको
                </span>
                              </div>

              <CorrectionsNotice postId={post.id} />

              <div className="mt-4 xl:hidden">
                <ShareBar title={post.title} postId={post.id} commentCount={comments.length} />
              </div>
              </header>
              <div className="grid min-w-0 grid-cols-1 gap-8 pt-6 lg:grid-cols-12 lg:pt-8">
              <div className="min-w-0 lg:col-span-8">
              <AdSlot slot="post_top" className="mt-5" />

              {post.video_url ? (
                <figure className="mt-6 overflow-hidden rounded-md">
                  <StoryVideo url={post.video_url} poster={storyImage(post)} title={post.title} />
                </figure>
              ) : (
              <figure className="mt-6">
                <img
                  src={storyImage(post)}
                  alt={categoryPhotography(post)?.alt || post.title}
                  loading="eager"
                  className="aspect-[16/9] w-full rounded-md object-cover"
                />
                <figcaption className="mt-2 text-center text-xs text-muted-foreground">
                  {categoryPhotography(post)?.credit
                    ? `फाइल तस्बिर · ${categoryPhotography(post)?.credit}`
                    : `${post.categories?.name_np ? `${post.categories.name_np} · ` : ""}${post.source_name ? `स्रोत : ${post.source_name}` : post.image_url ? "" : `${BRAND.name} · प्रतीकात्मक चित्र`}`}
                </figcaption>
              </figure>
              )}

              <div className="mt-6">
                <ArticleToolbar
                  title={post.title}
                  postId={post.id}
                  audioUrl={post.audio_url}
                  audioStatus={post.audio_status}
                  fontLevel={fontLevel}
                  onFontLevel={setFontLevel}
                />
              </div>

              <div className="mt-6" style={{ "--article-fs": `${bodyPx(fontLevel)}px` } as CSSProperties}>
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
                  commentCount={comments.length}
                  compact
                  showEngagement
                  onCommentClick={scrollToComments}
                />
              </div>

              <div data-read-section="comments">
                <CommentsSection ref={commentsRef} postId={post.id} />
              </div>

              <AuthorCard name={author} role={role} authorId={post.author_id} avatarUrl={authorAvatar ?? null} />

              {(prev || next) && (
                <nav className="mt-8 grid gap-3 sm:grid-cols-2">
                  {prev && (
                    <Link to={`/post/${prev.slug}`} className="ok-surface p-4 group">
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1">
                        <ArrowLeft className="w-3.5 h-3.5" /> अघिल्लो
                      </span>
                      <span className="mt-1.5 block text-sm font-bold text-foreground group-hover:text-nav-brand line-clamp-2">
                        {prev.title}
                      </span>
                    </Link>
                  )}
                  {next && (
                    <Link to={`/post/${next.slug}`} className="ok-surface p-4 group sm:text-right">
                      <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground inline-flex items-center gap-1">
                        अर्को <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                      <span className="mt-1.5 block text-sm font-bold text-foreground group-hover:text-nav-brand line-clamp-2">
                        {next.title}
                      </span>
                    </Link>
                  )}
                </nav>
              )}

              {related.length > 0 && (
                 <section data-read-section="related" aria-label="सम्बन्धित समाचार" className="mt-12">
                   <div className="mb-6 border-b border-nav-border pb-3">
                     <h2 className="flex items-center gap-2 text-xl font-bold text-nav-ink"><span className="h-5 w-1 shrink-0 bg-nav-accent" aria-hidden />सम्बन्धित समाचार</h2>
                  </div>
                   <div className="grid grid-cols-1 gap-x-6 gap-y-8 min-[480px]:grid-cols-2">
                    {related.map((r) => (
                       <CategoryStory key={r.id} post={r} />
                    ))}
                  </div>
                </section>
              )}

              </div>
              <div className="min-w-0 lg:col-span-4"><Sidebar trending={allPosts} /></div>
              </div>
            </>
          )}
        </article>

      </main>
      <div className="container mx-auto px-4 pb-8">
        <AdSlot slot="footer" />
      </div>
    </SiteLayout>
  );
};

export default PostPage;
