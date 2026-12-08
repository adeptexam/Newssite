import { useEffect, useState } from "react";
import { Bookmark, Link2, MessageCircle, Share2, X } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { toNepaliDigits } from "@/lib/news";
import { FacebookBrand, TelegramBrand, WhatsappBrand, XBrand } from "./SocialIcons";
import { Button } from "@/components/ui/button";

interface Props {
  title: string;
  postId?: string | undefined;
  commentCount: number;
  onCommentClick?: (() => void) | undefined;
}

/**
 * Floating share controls: a slim bar docked to the bottom on phones and
 * tablets, and a vertical rail beside the article on large screens. It never
 * sits on top of the text — the article reserves space for it.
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
      key: "x",
      label: "X",
      icon: <XBrand className="h-[18px] w-[18px]" />,
      onClick: () =>
        open(
          `https://twitter.com/intent/tweet?text=${encodeURIComponent(title)}&url=${encodeURIComponent(url)}`,
        ),
      hover: "hover:bg-foreground hover:text-background hover:border-foreground",
    },
    {
      key: "wa",
      label: "ह्वाट्सएप",
      icon: <WhatsappBrand className="h-[18px] w-[18px]" />,
      onClick: () => open(`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`),
      hover: "hover:bg-success hover:text-primary-foreground hover:border-success",
    },
    {
      key: "tg",
      label: "टेलिग्राम",
      icon: <TelegramBrand className="h-[18px] w-[18px]" />,
      onClick: () =>
        open(`https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(title)}`),
      hover: "hover:bg-accent hover:text-accent-foreground hover:border-transparent",
    },
    {
      key: "copy",
      label: "लिंक कपी",
      icon: <Link2 className="w-[18px] h-[18px]" />,
      onClick: copy,
      hover: "hover:bg-secondary",
    },
  ];  const whatsapp = actions.find((a) => a.key === "wa") ?? actions[2];


  const round = "h-10 w-10 rounded-full border border-border bg-card p-0 text-foreground shadow-xs";

  if (dismissed) return null;

  return (
    <>
      {/* Desktop / large tablets: vertical rail */}
      <div
        className={`fixed left-[max(0.25rem,calc((100vw-1280px)/2-64px))] top-1/2 z-30 hidden -translate-y-1/2 flex-col items-center gap-2 rounded-lg border border-border bg-card/95 px-2 py-3 shadow-card backdrop-blur transition-all duration-300 xl:flex ${
          visible ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4 pointer-events-none"
        }`}
      >
        <span className="border-b border-border pb-2 text-[10px] font-bold text-muted-foreground">
          सेयर
        </span>
        {actions.map((a) => (
          <Button key={a.key} variant="outline" size="icon" aria-label={a.label} title={a.label} onClick={a.onClick} className={`${round} ${a.hover}`}>
            {a.icon}
          </Button>
        ))}
        <Button
          variant="outline"
          size="icon"
          aria-label="सेभ गर्नुहोस्"
          onClick={toggleSave}
          className={`${round} ${saved ? "bg-accent text-accent-foreground border-transparent" : "hover:bg-secondary"}`}
        >
          <Bookmark className={`w-[18px] h-[18px] ${saved ? "fill-current" : ""}`} />
        </Button>
        <Button
          variant="outline"
          size="icon"
          aria-label="कमेन्ट"
          onClick={onCommentClick}
          className={`${round} hover:bg-secondary relative`}
        >
          <MessageCircle className="w-[18px] h-[18px]" />
          {commentCount > 0 && (
            <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-accent text-accent-foreground text-[10px] font-bold">
              {toNepaliDigits(commentCount)}
            </span>
          )}
        </Button>
      </div>

      {/* Phones & tablets: docked bottom bar */}
      <div
        className={`fixed inset-x-0 bottom-0 z-40 border-t border-border bg-card/95 shadow-card backdrop-blur transition-transform duration-300 xl:hidden ${
          visible ? "translate-y-0" : "translate-y-full"
        }`}
        style={{ paddingBottom: "env(safe-area-inset-bottom)" }}
      >
        <div className="container mx-auto flex items-center justify-between gap-1 px-3 py-2">
          <Button
            onClick={nativeShare}
            className="h-10 shrink-0 rounded-md px-3 text-sm font-bold"
          >
            <Share2 className="w-4 h-4" /> सेयर
          </Button>
          <div className="flex min-w-0 flex-1 items-center justify-end gap-1.5">
            <Button variant="outline" size="icon" aria-label="ह्वाट्सएप" onClick={whatsapp?.onClick} className={`${round} shrink-0 ${whatsapp?.hover ?? ""}`}>{whatsapp?.icon}</Button>
            <Button variant="outline" size="icon" aria-label="लिंक कपी" onClick={copy} className={`${round} shrink-0 hover:bg-secondary`}><Link2 className="h-[18px] w-[18px]" /></Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="सेभ गर्नुहोस्"
              onClick={toggleSave}
              className={`${round} shrink-0 ${saved ? "bg-accent text-accent-foreground border-transparent" : "hover:bg-secondary"}`}
            >
              <Bookmark className={`w-[18px] h-[18px] ${saved ? "fill-current" : ""}`} />
            </Button>
            <Button
              variant="outline"
              size="icon"
              aria-label="कमेन्ट"
              onClick={onCommentClick}
              className={`${round} shrink-0 relative hover:bg-secondary`}
            >
              <MessageCircle className="w-[18px] h-[18px]" />
              {commentCount > 0 && (
                <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 grid place-items-center rounded-full bg-accent text-accent-foreground text-[10px] font-bold">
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
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>
    </>
  );
};

export default StickyShareBar;
