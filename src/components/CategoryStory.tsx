import { useState } from "react";
import { ArrowUpRight, Clock, ImageOff } from "lucide-react";
import { Link } from "@/lib/router-compat";
import { displayAuthor, timeAgoNp, type Post } from "@/lib/news";
import { categoryPhotography } from "@/lib/categoryPhotography";
import StoryCategoryLabel from "./StoryCategoryLabel";

/** Uses the story's actual editorial photo; never substitutes unrelated stock imagery. */
const CategoryStory = ({ post, featured = false }: { post: Post; featured?: boolean | undefined }) => {
  const [failedImage, setFailedImage] = useState(false);
  const href = `/post/${post.slug}`;
  const filePhoto = categoryPhotography(post);
  const image = filePhoto?.url ?? post.image_url;
  return (
    <article className={`group min-w-0 ${featured ? "grid gap-5 md:grid-cols-[1.35fr_1fr] md:items-center md:gap-8" : "flex flex-col overflow-hidden rounded-md border border-border/70 bg-card shadow-card transition-shadow hover:shadow-hover"}`}>
      <div className="min-w-0"><Link to={href} aria-label={post.title} className={`relative block aspect-[16/10] overflow-hidden bg-nav-muted ${featured ? "rounded-md" : "rounded-none"}`}>
        {image && !failedImage ? (
          <img src={image} alt={filePhoto?.alt ?? post.title} loading={featured ? "eager" : "lazy"} onError={() => setFailedImage(true)} className="h-full w-full object-cover transition-transform duration-500 motion-safe:group-hover:scale-105" />
        ) : <span className="flex h-full items-center justify-center gap-2 text-sm text-nav-brand"><ImageOff className="h-5 w-5" />तस्बिर उपलब्ध छैन</span>}
      </Link>{filePhoto && !failedImage && <p className={`mt-2 text-xs leading-relaxed text-muted-foreground ${featured ? "" : "px-4 sm:px-5"}`}>फाइल तस्बिर · <a href={filePhoto.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-2">{filePhoto.credit}</a></p>}</div>
      <div className={featured ? "min-w-0" : "flex flex-1 flex-col p-3.5 sm:p-5"}>
        <div className="mb-2 flex flex-wrap items-center gap-2 text-xs font-bold text-nav-brand">
          <StoryCategoryLabel>{post.categories?.name_np ?? "समाचार"}</StoryCategoryLabel>
          {featured && <span className="border-l border-nav-border pl-2 text-nav-ink/65">प्रमुख समाचार</span>}
        </div>
        <h2 className={`font-noto font-bold text-nav-ink transition-colors group-hover:text-nav-brand ${featured ? "text-2xl leading-[1.5] sm:text-3xl" : "text-lg leading-[1.55]"}`}><Link to={href}>{post.title}</Link></h2>
        {post.excerpt && <p className={`mt-3 text-body ${featured ? "line-clamp-3 text-base leading-relaxed" : "line-clamp-2 text-sm leading-relaxed"}`}>{post.excerpt}</p>}
        <div className={`flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground ${featured ? "mt-5" : "mt-auto pt-3 sm:pt-4"}`}>
          {featured && <span className="font-semibold text-nav-brand">{displayAuthor(post)}</span>}
          <span suppressHydrationWarning className="inline-flex items-center gap-1.5"><Clock className="h-3.5 w-3.5" />{timeAgoNp(post.published_at ?? post.created_at)}</span>
        </div>
        {featured && <Link to={href} className="mt-5 inline-flex items-center gap-2 border-b-2 border-accent pb-1 text-sm font-bold text-nav-brand">पूरा समाचार <ArrowUpRight className="h-4 w-4" /></Link>}
      </div>
    </article>
  );
};
export default CategoryStory;