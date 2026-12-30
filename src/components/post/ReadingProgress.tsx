import { useEffect, useState, type RefObject } from "react";

const ReadingProgress = ({ targetRef, contentKey }: { targetRef: RefObject<HTMLDivElement | null>; contentKey: string }) => {
  const [pct, setPct] = useState(0);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const body = targetRef.current;
      if (!body) return;
      const rect = body.getBoundingClientRect();
      const header = window.innerWidth < 768 ? 52 : 64;
      const distance = rect.height - (window.innerHeight - header);
      setPct(distance > 0 ? Math.max(0, Math.min(100, ((header - rect.top) / distance) * 100)) : rect.bottom <= window.innerHeight ? 100 : 0);
    };
    const onScroll = () => { if (!frame) frame = window.requestAnimationFrame(update); };
    const observer = new ResizeObserver(onScroll);
    if (targetRef.current) observer.observe(targetRef.current);
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      observer.disconnect();
      window.cancelAnimationFrame(frame);
    };
  }, [targetRef, contentKey]);

  return (
    <div data-testid="reading-progress" data-progress={Math.round(pct)} className="pointer-events-none fixed top-0 left-0 right-0 h-1 z-40 bg-transparent" aria-hidden="true">
      <div
        className="h-full origin-left bg-nav-brand"
        style={{ transform: `scaleX(${pct / 100})` }}
      />
    </div>
  );
};

export default ReadingProgress;
