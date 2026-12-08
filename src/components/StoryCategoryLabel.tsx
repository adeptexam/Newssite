import type { ReactNode } from "react";

const StoryCategoryLabel = ({ children }: { children: ReactNode }) => (
  <span className="inline-flex items-center gap-2 text-xs font-bold leading-6 text-nav-brand">
    <span className="h-1.5 w-1.5 shrink-0 bg-accent" aria-hidden />
    {children}
  </span>
);

export default StoryCategoryLabel;