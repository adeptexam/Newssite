import type { ReactNode } from "react";
import Header from "./Header";
import Footer from "./Footer";
import BackToTop from "./BackToTop";
import HotTopics from "./HotTopics";
import BreakingNewsTicker from "./BreakingNewsTicker";
import FloatingAds from "./ads/FloatingAds";
import { usePublishedPosts } from "@/hooks/useNews";

import { useSlotAds } from "@/hooks/useAds";
import { useSiteSettings } from "@/hooks/useSettings";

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
      <FloatingAds />
      <BackToTop />
    </div>
  );
};

export default SiteLayout;