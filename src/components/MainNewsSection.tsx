import { Link } from "@/lib/router-compat";
import LeadByline from "./LeadByline";
import StoryCategoryLabel from "./StoryCategoryLabel";
import { FALLBACK_IMAGE, type Post } from "@/lib/news";

/** Three independent full-width lead stories in latest-published order. */
const MainNewsSection = ({ posts }: { posts: Post[] }) => {
  if (!posts.length) return null;

  return (
    <section className="mb-10 divide-y divide-nav-border" aria-label="मुख्य समाचार">
      {posts.slice(0, 3).map((post, i) => (
        <article key={post.id} className="group py-7 first:pt-0 sm:py-10">
          <header className="mx-auto max-w-5xl text-center">
            {post.categories && <Link to={`/category/${post.categories.slug}`}><StoryCategoryLabel>{post.categories.name_np}</StoryCategoryLabel></Link>}
            <h2 className="mt-3 font-noto text-2xl font-bold leading-[1.25] text-nav-ink group-hover:text-nav-brand sm:text-3xl lg:text-4xl">
              <Link to={`/post/${post.slug}`}>{post.title}</Link>
            </h2>
            {post.excerpt && <p className="mx-auto mt-4 max-w-3xl text-base leading-relaxed text-muted-foreground line-clamp-2 sm:text-lg">{post.excerpt}</p>}
            <LeadByline post={post} />
          </header>
          <Link to={`/post/${post.slug}`} className="mt-5 block overflow-hidden rounded-md sm:mt-6">
            <img src={post.image_url || FALLBACK_IMAGE} alt={post.title} loading={i === 0 ? "eager" : "lazy"} className="aspect-[16/9] w-full object-cover sm:aspect-[21/9]" />
          </Link>
        </article>
      ))}
    </section>
  );
};

export default MainNewsSection;
