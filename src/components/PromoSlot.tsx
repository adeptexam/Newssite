import { lazy, Suspense, type ComponentProps } from "react";
import type AdSlotType from "./ads/AdSlot";

const LazyAdSlot = lazy(() =>
  import("./ads/AdSlot").catch(() => ({ default: () => null })),
);

/**
 * Lazy-loads the ad slot component so browser ad blockers blocking `/ads/`
 * modules never prevent the rest of the application from hydrating.
 */
const PromoSlot = (props: ComponentProps<typeof AdSlotType>) => (
  <Suspense fallback={null}>
    <LazyAdSlot {...props} />
  </Suspense>
);

export default PromoSlot;
