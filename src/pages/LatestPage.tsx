import SiteLayout from "@/components/SiteLayout";
import NewsCard from "@/components/NewsCard";
import Sidebar from "@/components/Sidebar";
import { usePublishedPosts } from "@/hooks/useNews";

const LatestPage = () => {
  const { data: posts = [], isLoading } = usePublishedPosts(100);

  return (
    <SiteLayout>
      <div className="ok-ink-band">
        <div className="container mx-auto py-8 md:py-12">
          <h1 className="text-3xl md:text-4xl font-extrabold">ताजा अपडेट</h1>
          <p className="mt-1.5 text-sm text-primary-foreground/60 uppercase tracking-[0.2em]">Latest updates</p>
        </div>
      </div>
      <main className="container mx-auto py-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 min-w-0">
          {isLoading && <div className="h-64 rounded-xl bg-muted animate-pulse" />}
          {!isLoading && !posts.length && (
            <p className="ok-surface p-10 text-center text-muted-foreground">अहिले कुनै समाचार छैन।</p>
          )}
          {posts.map((post) => (
            <NewsCard key={post.id} post={post} variant="wide" />
          ))}
        </div>
        <div className="lg:col-span-4">
          <Sidebar trending={posts} />
        </div>
      </main>
    </SiteLayout>
  );
};

export default LatestPage;