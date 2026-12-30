import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import { useLocation } from "@/lib/router-compat";

const BackToTop = () => {
  const [visible, setVisible] = useState(false);
  const { pathname } = useLocation();

  useEffect(() => {
    const update = () => setVisible(window.scrollY > window.innerHeight);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [pathname]);

  if (!visible) return null;
  return <button type="button" aria-label="माथि जानुहोस्" title="माथि जानुहोस्"
    className="fixed right-4 bottom-[calc(6rem+env(safe-area-inset-bottom))] z-40 grid h-11 w-11 place-items-center rounded-full border border-nav-border bg-nav-brand text-nav-paper shadow-md hover:bg-nav-deep focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-nav-brand focus-visible:ring-offset-2 md:right-6"
    onClick={() => window.scrollTo({ top: 0, behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" })}>
    <ArrowUp className="h-5 w-5" />
  </button>;
};

export default BackToTop;