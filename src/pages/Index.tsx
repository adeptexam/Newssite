import { useMemo } from "react";
import SiteLayout from "@/components/SiteLayout";
import MainNewsSection from "@/components/MainNewsSection";
import CategorySection, { SECTION_LAYOUTS, type SectionLayout } from "@/components/CategorySection";
import LatestNewsRow from "@/components/LatestNewsRow";
import VideoNewsSection from "@/components/VideoNewsSection";
import WebStoriesSection from "@/components/WebStoriesSection";
import ProvinceNews from "@/components/ProvinceNews";
import EmptyNewsroom from "@/components/EmptyNewsroom";
import AdSlot from "@/components/PromoSlot";
import { Button } from "@/components/ui/button";
import MoreCategoryNews from "@/components/MoreCategoryNews";
import { useCategories, usePublishedPosts, useRootCategoryId } from "@/hooks/useNews";
import { orderGroups, useHomepageSections } from "@/hooks/useHomepageSections";

const Index = () => {
  const { data: posts = [], isLoading, isError, refetch } = usePublishedPosts();
  const { data: categories = [] } = useCategories();
  const rootIdOf = useRootCategoryId();

  const featured = posts.slice(0, 3);
  const rest = posts.slice(3);

  const { data: sections = [] } = useHomepageSections();
  const byCategory = useMemo(
    () =>
      orderGroups(
        categories
          .map((cat) => ({ cat, items: posts.filter((p) => rootIdOf(p.category_id) === cat.id) }))
          .filter((g) => g.items.length > 0),
        sections,
      ),
    [categories, posts, rootIdOf, sections],
  );

  return (
    <SiteLayout>
      <div className="container mx-auto px-4 pt-4">
        <AdSlot slot="header" />
      </div>

      {/* While stories load, hold a full screen of space so lower sections never appear and then get pushed down. */}
      <main className={`container mx-auto px-4 py-6 lg:py-8 ${isLoading ? "min-h-[100svh]" : ""}`}>
        <h1 className="sr-only">RONB Update — नेपालका ताजा समाचार</h1>
        {isLoading && (
          <div className="space-y-8" role="status" aria-label="समाचार लोड हुँदैछ">
            <div className="mx-auto h-20 max-w-4xl rounded-md bg-muted animate-pulse" />
            <div className="aspect-[16/9] rounded-md bg-muted animate-pulse sm:aspect-[21/9]" />
          </div>
        )}

        {isError && (
          <div role="alert" className="py-12 text-center">
            <p className="mb-4 text-nav-ink">समाचार लोड हुन सकेन।</p>
            <Button variant="outline" onClick={() => refetch()}>फेरि प्रयास गर्नुहोस्</Button>
          </div>
        )}

        {!isLoading && !isError && posts.length === 0 && <EmptyNewsroom />}

        {!isLoading && !isError && posts.length > 0 && (
          <div className="min-w-0">
              <MainNewsSection posts={featured} />
              <AdSlot slot="home_top" className="my-6" />
              <LatestNewsRow posts={rest} />
              <AdSlot slot="home_feed" className="my-6" />
              {byCategory.slice(0, 2).map(({ cat, items, title, layout, limit }) => (
                <CategorySection
                  key={cat.id}
                  title={title || cat.name_np}
                  href={`/category/${cat.slug}`}
                  posts={items.slice(0, limit)}
                  variant={(SECTION_LAYOUTS as string[]).includes(layout) ? (layout as SectionLayout) : "grid"}
                  columns={4}
                />
              ))}
          </div>
        )}
      </main>

      <div className="container mx-auto px-4 py-2">
        <AdSlot slot="home_mid" />
      </div>

      <ProvinceNews />
      <WebStoriesSection />
      <VideoNewsSection />

      {byCategory.length > 2 && (
        <div className="container mx-auto px-4 py-8">
          {byCategory.slice(2).map(({ cat, items, title, layout, limit }) => (
            <CategorySection
              key={cat.id}
              title={title || cat.name_np}
              href={`/category/${cat.slug}`}
              posts={items.slice(0, limit)}
              variant={(SECTION_LAYOUTS as string[]).includes(layout) ? (layout as SectionLayout) : "grid"}
              columns={4}
            />
          ))}
        </div>
      )}

      <MoreCategoryNews groups={byCategory} />

      <div className="container mx-auto px-4 pb-8">
        <AdSlot slot="footer" />
      </div>
    </SiteLayout>
  );
};

export default Index;