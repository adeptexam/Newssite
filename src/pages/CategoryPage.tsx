import { useState } from "react";
import { useParams, Link, NavLink } from "@/lib/router-compat";
import SiteLayout from "@/components/SiteLayout";
import { CardGridSkeleton } from "@/components/Skeletons";
import CategoryStory from "@/components/CategoryStory";
import PopularBox from "@/components/post/PopularBox";
import RecentBox from "@/components/post/RecentBox";
import { ArrowRight } from "lucide-react";
import { toNepaliDigits } from "@/lib/news";
import AdSlot from "@/components/ads/AdSlot";
import FollowCategoryButton from "@/components/FollowCategoryButton";
import EmptyNewsroom from "@/components/EmptyNewsroom";
import { CATEGORY_PAGE_SIZE, useAllCategories, usePostsByCategory } from "@/hooks/useNews";
import { Button } from "@/components/ui/button";

const CategoryPage = () => {
  const { slug } = useParams<{ slug: string }>();
  // The page component survives a move between categories, so the "load more" size belongs to one slug.
  const [more, setMore] = useState({ slug, limit: CATEGORY_PAGE_SIZE });
  const limit = more.slug === slug ? more.limit : CATEGORY_PAGE_SIZE;
  const { data, isLoading, isError, isFetching, refetch } = usePostsByCategory(slug, limit);
  const posts = data?.posts ?? [];
  const total = data?.total ?? posts.length;
  const { data: categories = [] } = useAllCategories();
  const category = categories.find((c) => c.slug === slug);
  const parent = category?.parent_id ? categories.find((c) => c.id === category.parent_id) : null;
  const siblingsOf = parent?.id ?? category?.id;
  const subcategories = categories.filter((c) => c.parent_id && c.parent_id === siblingsOf);
  const featured = posts.find((post) => post.is_featured && post.image_url) ?? posts.find((post) => post.image_url) ?? posts[0];
  const remaining = posts.filter((post) => post.id !== featured?.id);

  return (
    <SiteLayout>
      <div className="cmd-head">
        <div className="container mx-auto px-4 py-6 md:py-8">
          <nav className="mb-2 text-xs text-muted-foreground">
            <Link to="/" className="hover:text-nav-brand">होमपेज</Link>
            <span className="mx-1.5">/</span>
            {parent && (
              <>
                <Link to={`/category/${parent.slug}`} className="hover:text-nav-brand">{parent.name_np}</Link>
                <span className="mx-1.5">/</span>
              </>
            )}
            <span>{category?.name_np ?? slug}</span>
          </nav>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-3"><span className="h-10 w-1.5 bg-nav-accent" /><h1 className="font-noto text-3xl font-extrabold text-nav-ink md:text-4xl">{category?.name_np ?? slug}</h1></div>
            <FollowCategoryButton categoryId={category?.id} />
          </div>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {category?.description ?? category?.name}
          </p>

          {subcategories.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-2">
              <NavLink
                to={`/category/${(parent ?? category)?.slug}`}
                end
                className={({ isActive }) =>
                  isActive ? "cmd-chip-active" : "cmd-chip"
                }
              >
                सबै
              </NavLink>
              {subcategories.map((sub) => (
                <NavLink
                  key={sub.id}
                  to={`/category/${sub.slug}`}
                  className={({ isActive }) =>
                    isActive ? "cmd-chip-active" : "cmd-chip"
                  }
                >
                  {sub.name_np}
                </NavLink>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="container mx-auto px-4 pt-5">
        <AdSlot slot="category_top" />
      </div>

       <main className="container mx-auto px-4 py-7 md:py-9">
        <div className="min-w-0">
          {isLoading && (
            <CardGridSkeleton />
          )}
           {isError && <div role="alert" className="py-12 text-center"><p className="mb-4 text-nav-ink">समाचार लोड हुन सकेन।</p><Button variant="outline" onClick={() => refetch()}>फेरि प्रयास गर्नुहोस्</Button></div>}
           {!isLoading && !isError && posts.length === 0 && (
             <EmptyNewsroom title="यस श्रेणीमा समाचार छैन" description="यस श्रेणीका नयाँ समाचार प्रकाशित भएपछि यहाँ देखिनेछन्।" />
          )}
           {!isLoading && !isError && featured && <section aria-label="प्रमुख समाचार" className="border-b border-nav-border pb-8"><CategoryStory key={featured.id} post={featured} featured /></section>}
           {!isLoading && !isError && posts.length > 0 && <div className="mt-8 grid gap-9 lg:grid-cols-[minmax(0,1fr)_280px] xl:grid-cols-[minmax(0,1fr)_300px]">
             <section aria-label="श्रेणी समाचार" className="min-w-0">
               <div className="mb-6 flex items-center justify-between border-b border-nav-border pb-3"><h2 className="flex items-center gap-2 text-xl font-bold text-nav-ink"><span className="h-5 w-1 bg-nav-accent" />थप समाचार</h2><span className="text-xs text-muted-foreground">{toNepaliDigits(total)} समाचार</span></div>
               <div className="grid grid-cols-1 gap-x-6 gap-y-6 min-[480px]:grid-cols-2 sm:gap-y-8">{remaining.map((post) => <CategoryStory key={post.id} post={post} />)}</div>
               {posts.length < total && <div className="mt-8 flex justify-center"><Button variant="outline" disabled={isFetching} onClick={() => setMore({ slug, limit: limit + CATEGORY_PAGE_SIZE })}>थप समाचार हेर्नुहोस्</Button></div>}
               {remaining.length === 0 && <Link to="/latest" className="inline-flex items-center gap-2 text-sm font-semibold text-nav-brand">नवीनतम समाचार <ArrowRight className="h-4 w-4" /></Link>}
             </section>
             <aside className="space-y-7"><PopularBox /><AdSlot slot="sidebar_top" variant="box" /><RecentBox /></aside>
           </div>}
        </div>
      </main>

      <div className="container mx-auto px-4 pb-8">
        <AdSlot slot="footer" />
      </div>
    </SiteLayout>
  );
};

export default CategoryPage;