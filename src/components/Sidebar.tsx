import type { Post } from "@/lib/news";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import PopularBox from "@/components/post/PopularBox";
import RecentBox from "@/components/post/RecentBox";
import AdSlot from "@/components/ads/AdSlot";

// Calendar and category widgets were removed: the header already shows the date and categories.
const Sidebar = (_props: { trending?: Post[] | undefined }) => {
  const ref = useRef<HTMLElement>(null);
  const [top, setTop] = useState(96);
  useEffect(() => {
    // A tall news column scrolls naturally first, then keeps its bottom visible.
    // Short columns stay below the navigation without a second scroll area.
    const update = () => { if (ref.current) setTop(Math.min(96, window.innerHeight - ref.current.offsetHeight - 24)); };
    const observer = new ResizeObserver(update);
    if (ref.current) observer.observe(ref.current);
    update();
    window.addEventListener("resize", update);
    return () => { observer.disconnect(); window.removeEventListener("resize", update); };
  }, []);
  return <aside ref={ref} style={{ "--sidebar-top": `${top}px` } as CSSProperties} className="space-y-6 lg:sticky lg:top-(--sidebar-top)" aria-label="थप समाचार र विज्ञापन">
    <AdSlot slot="sidebar_top" variant="box" />
    <PopularBox />
    <AdSlot slot="sidebar_mid" variant="box" />
    <div data-sidebar-recent>
      <RecentBox />
    </div>
    <div className="empty:hidden" data-sidebar-bottom-ad data-sticky-sidebar-tail>
      <AdSlot slot="sidebar_bottom" variant="box" />
    </div>
  </aside>;
};

export default Sidebar;
