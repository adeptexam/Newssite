import type { Post } from "@/lib/news";
import PopularBox from "@/components/post/PopularBox";
import RecentBox from "@/components/post/RecentBox";
import AdSlot from "@/components/PromoSlot";

// Calendar and category widgets were removed: the header already shows the date and categories.
const Sidebar = (_props: { trending?: Post[] | undefined }) => (
  <aside className="space-y-6">
    <AdSlot slot="sidebar_top" variant="box" />
    <PopularBox />
    <AdSlot slot="sidebar_mid" variant="box" />
    <RecentBox />
    <div className="lg:sticky lg:top-24">
      <AdSlot slot="sidebar_bottom" variant="box" />
    </div>
  </aside>
);

export default Sidebar;
