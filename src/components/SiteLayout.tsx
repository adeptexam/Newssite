import { lazy, Suspense, type ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import BackToTop from "./BackToTop";
import HotTopics from "./HotTopics";
import BreakingNewsTicker from "./BreakingNewsTicker";
import { usePublishedPosts } from "@/hooks/useNews";

import { useSlotAds } from "@/hooks/usePromoSlots";
import { useSiteSettings } from "@/hooks/useSettings";

const FloatingAds = lazy(() =>
  import("./ads/FloatingAds").catch(() => ({ default: () => null })),
);

const SiteLayout = ({ children }: { children: ReactNode }) => {
  const { data: posts = [], isLoading } = usePublishedPosts();
  const breaking = posts.filter((p) => p.is_breaking).slice(0, 6);

  // Start these shared reads early; the header and news render at once with their own placeholders.
  useSlotAds("header");
  useSiteSettings();

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Header />
      <HotTopics />
      <BreakingNewsTicker posts={breaking} loading={isLoading} />
      <div className="min-h-[100svh] flex-1">{children}</div>
      <Footer />
      <Suspense fallback={null}>
        <FloatingAds />
      </Suspense>
      <BackToTop />
    </div>
  );
};

export default SiteLayout;