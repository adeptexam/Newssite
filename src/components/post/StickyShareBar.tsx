import { useEffect, useState } from "react";
import { Bookmark, Link2, MessageCircle, Share2, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { toNepaliDigits } from "@/lib/news";
import { FacebookBrand, WhatsappBrand } from "./SocialIcons";
import { Button } from "@/components/ui/button";

interface Props {
  title: string;
  postId?: string | undefined;
  commentCount: number;
  onCommentClick?: (() => void) | undefined;
}

/**
 * Docked bottom share bar for phones and tablets while reading a story.
 * Desktop uses the in-layout sticky vertical ShareBar beside the article.
 */
const StickyShareBar = ({ title, postId, commentCount, onCommentClick }: Props) => {
  const url = typeof window !== "undefined" ? window.location.href : "";
  const [visible, setVisible] = useState(false);
  const [saved, setSaved] = useState(false);
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 320);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!postId) return;
    const list = JSON.parse(localStorage.getItem("ok:saved") || "[]") as string[];
    setSaved(list.includes(postId));
  }, [postId]);

  const toggleSave = () => {
    if (!postId) return;
    const list = JSON.parse(localStorage.getItem("ok:saved") || "[]") as string[];
    const next = list.includes(postId) ? list.filter((i) => i !== postId) : [...list, postId];
    localStorage.setItem("ok:saved", JSON.stringify(next));
    setSaved(next.includes(postId));
    toast({ description: next.includes(postId) ? "समाचार सेभ गरियो" : "सेभबाट हटाइयो" });
  };

  const open = (href: string) =>
    window.open(href, "_blank", "noopener,noreferrer,width=640,height=580");

  const copy = async () => {
    await navigator.clipboard.writeText(url);
    toast({ description: "लिंक कपी भयो" });
  };

  const nativeShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
        return;
      } catch {
        /* user cancelled */
      }
    }
    copy();
  };

  const actions = [
    {
      key: "fb",
      label: "फेसबुक",
      icon: <FacebookBrand className="h-[18px] w-[18px]" />,
      onClick: () => open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`),
      hover: "hover:bg-primary hover:text-primary-foreground hover:border-primary",
    },
    {
      key: "wa",
      label: "ह्वाट्सएप",
      icon: <WhatsappBrand className="h-[18px] w-[18px]" />,
      onClick: () => open(`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`),
      hover: "hover:bg-success hover:text-primary-foreground hover:border-success",
    },
  ];
  const facebook = actions[0];
  const whatsapp = actions[1];

  const round = "h-10 w-10 rounded-full border border-nav-border bg-card p-0 text-nav-ink shadow-xs";

  if (dismissed) return null;

  return (
    <div
      data-testid="mobile-sticky-share"
      data-visible={visible}
      className={`fixed inset-x-0 bottom-0 z-40 border-t border-nav-border bg-card/95 shadow-card backdrop-blur-md transition-transform duration-300 xl:hidden ${
        visible ? "translate-y-0" : "translate-y-full pointer-events-none"
      }`}
      style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
    >
      <div className="container mx-auto flex items-center justify-between gap-1.5 px-3 py-2">
        <Button
          onClick={nativeShare}
          className="h-10 shrink-0 rounded-full bg-nav-brand px-3.5 text-sm font-semibold text-nav-paper hover:bg-nav-deep"
        >
          <Share2 className="h-4 w-4" /> सेयर
        </Button>
        <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
          <Button variant="outline" size="icon" aria-label="फेसबुक" onClick={facebook?.onClick} className={`${round} shrink-0 bg-[hsl(var(--brand-facebook))] text-primary-foreground border-transparent hover:bg-[hsl(var(--brand-facebook))] hover:text-primary-foreground hover:brightness-110`}>{facebook?.icon}</Button>
          <Button variant="outline" size="icon" aria-label="ह्वाट्सएप" onClick={whatsapp?.onClick} className={`${round} shrink-0 bg-[hsl(var(--brand-whatsapp))] text-primary-foreground border-transparent hover:bg-[hsl(var(--brand-whatsapp))] hover:text-primary-foreground hover:brightness-110`}>{whatsapp?.icon}</Button>
          <Button variant="outline" size="icon" aria-label="लिंक कपी" onClick={copy} className={`${round} hidden shrink-0 hover:bg-secondary min-[380px]:inline-flex`}><Link2 className="h-[18px] w-[18px]" /></Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="सेभ गर्नुहोस्"
            onClick={toggleSave}
            className={`${round} shrink-0 ${saved ? "bg-nav-brand text-nav-paper border-transparent" : "hover:bg-secondary"}`}
          >
            <Bookmark className={`h-[18px] w-[18px] ${saved ? "fill-current" : ""}`} />
          </Button>
          <Button
            variant="outline"
            size="icon"
            aria-label="कमेन्ट"
            onClick={onCommentClick}
            className={`${round} relative shrink-0 hover:bg-secondary`}
          >
            <MessageCircle className="h-[18px] w-[18px]" />
            {commentCount > 0 && (
              <span className="absolute -top-1 -right-1 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-nav-brand px-1 text-[10px] font-bold text-nav-paper">
                {toNepaliDigits(commentCount)}
              </span>
            )}
          </Button>
        </div>
        <Button
          variant="ghost"
          size="icon"
          aria-label="सेयर बार बन्द गर्नुहोस्"
          onClick={() => setDismissed(true)}
          className="h-9 w-9 shrink-0 rounded-full text-muted-foreground"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
};

export default StickyShareBar;
