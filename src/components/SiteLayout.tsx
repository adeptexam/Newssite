import { lazy, Suspense, type ReactNode, useEffect, useState } from "react";
import Header from "./Header";
import Footer from "./Footer";
import HotTopics from "./HotTopics";
import BreakingNewsTicker from "./BreakingNewsTicker";
import { usePublishedPosts } from "@/hooks/useNews";

import { useSlotAds } from "@/hooks/usePromoSlots";
import { useSiteSettings } from "@/hooks/useSettings";
import { PageSkeleton } from "./Skeletons";
import { AppearanceProvider } from "@/hooks/useAppearance";
import AppearanceFrame from "./AppearanceFrame";
import type { AppearanceContext } from "@/lib/appearance";

const FloatingAds = lazy(() =>
  import("./ads/FloatingAds").catch(() => ({ default: () => null })),
);

const SiteLayout = ({ children, content }: { children: ReactNode; content?: Partial<AppearanceContext> | undefined }) => {
  const { data: posts = [], isLoading } = usePublishedPosts();
  const breaking = posts.filter((p) => p.is_breaking).slice(0, 6);

  const ads = useSlotAds("header");
  const settings = useSiteSettings();
  // Wait briefly for header ad sizes (avoids layout shift), but never block the news on a slow network.
  const [waited, setWaited] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setWaited(true), 4000); return () => window.clearTimeout(t); }, []);
  if ((ads.isLoading || settings.isLoading) && !waited) return <PageSkeleton />;

  return (
    <AppearanceProvider content={content}><div className="min-h-screen flex flex-col bg-background">
      <AppearanceFrame kind="header"><Header /></AppearanceFrame>
      <HotTopics />
      <BreakingNewsTicker posts={breaking} loading={isLoading} />
      <div className="min-h-[100svh] flex-1">{children}</div>
      <AppearanceFrame kind="footer"><Footer /></AppearanceFrame>
      <Suspense fallback={null}>
        <FloatingAds />
      </Suspense>
    </div></AppearanceProvider>
  );
};

export default SiteLayout;