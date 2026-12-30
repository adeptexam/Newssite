import { useEffect, useState } from "react";
import { Bookmark, ChevronUp, Link2, MessageCircle, MoreHorizontal, Plus, Share2, ThumbsUp } from "lucide-react";
import { toast } from "@/hooks/use-toast";
import { toNepaliDigits } from "@/lib/news";
import { useLikePost, usePostLikes } from "@/hooks/useComments";
import { FacebookBrand, InstagramBrand, MessengerBrand, TelegramBrand, TiktokBrand, ViberBrand, WhatsappBrand, XBrand } from "./SocialIcons";
import { Button } from "@/components/ui/button";

interface Props {
  title: string;
  commentCount: number;
  postId?: string | undefined;
  compact?: boolean | undefined;
  vertical?: boolean | undefined;
  /** Like + comment counters. Hidden on the share row under the headline. */
  showEngagement?: boolean | undefined;
  onCommentClick?: (() => void) | undefined;
}

const ShareBar = ({ title, commentCount, postId, compact = false, vertical = false, showEngagement = false, onCommentClick }: Props) => {
  const url = typeof window !== "undefined" ? window.location.href : "";
  const [saved, setSaved] = useState(false);
  const { data: likes = 0 } = usePostLikes(postId);
  const likePost = useLikePost(postId);
  const [liked, setLiked] = useState(false);
  const [expanded, setExpanded] = useState(false);

  useEffect(() => {
    if (!postId) return;
    const list = JSON.parse(localStorage.getItem("ok:saved") || "[]") as string[];
    setSaved(list.includes(postId));
    setLiked(localStorage.getItem(`ok:liked:${postId}`) === "1");
  }, [postId]);

  const toggleSave = () => {
    if (!postId) return;
    const list = JSON.parse(localStorage.getItem("ok:saved") || "[]") as string[];
    const next = list.includes(postId) ? list.filter((i) => i !== postId) : [...list, postId];
    localStorage.setItem("ok:saved", JSON.stringify(next));
    setSaved(next.includes(postId));
    toast({ description: next.includes(postId) ? "समाचार सेभ गरियो" : "सेभबाट हटाइयो" });
  };

  const like = () => {
    if (liked || !postId) return;
    likePost.mutate();
    localStorage.setItem(`ok:liked:${postId}`, "1");
    setLiked(true);
  };

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      toast({ description: "लिंक कपी भयो" });
    } catch {
      toast({ description: "लिंक कपी हुन सकेन। फेरि प्रयास गर्नुहोस्।", variant: "destructive" });
    }
  };

  const nativeShare = async () => {
    if (!navigator.share) return copy();
    try { await navigator.share({ title, url }); } catch (error) {
      if (error instanceof Error && error.name === "AbortError") return;
      toast({ description: "सेयर हुन सकेन। लिंक कपी गरेर पठाउनुहोस्।", variant: "destructive" });
    }
  };

  const open = (href: string) => window.open(href, "_blank", "noopener,noreferrer,width=640,height=580");

  const isMobile = typeof navigator !== "undefined" && /Android|iPhone|iPad|iPod/i.test(navigator.userAgent);
  const u = encodeURIComponent(url);
  const t = encodeURIComponent(title);
  /** Instagram and TikTok have no web share link: copy the link, then open the app/site. */
  const copyThenOpen = async (site: string, name: string) => {
    try { await navigator.clipboard.writeText(url); } catch { /* ignore */ }
    toast({ description: `लिंक कपी भयो — ${name}मा पेस्ट गर्नुहोस्` });
    open(site);
  };
  const NETS = [
    { key: "fb", label: "फेसबुक", Icon: FacebookBrand, tone: "bg-[hsl(var(--brand-facebook))] hover:bg-[hsl(var(--brand-facebook))] text-primary-foreground border-transparent hover:text-primary-foreground hover:brightness-110 active:brightness-95", onClick: () => open(`https://www.facebook.com/sharer/sharer.php?u=${u}`) },
    { key: "ms", label: "मेसेन्जर", Icon: MessengerBrand, tone: "bg-[hsl(var(--brand-messenger))] hover:bg-[hsl(var(--brand-messenger))] text-primary-foreground border-transparent hover:text-primary-foreground hover:brightness-110 active:brightness-95", onClick: () => isMobile ? (window.location.href = `fb-messenger://share/?link=${u}`) : copyThenOpen("https://www.messenger.com/", "मेसेन्जर") },
    { key: "wa", label: "ह्वाट्सएप", Icon: WhatsappBrand, tone: "bg-[hsl(var(--brand-whatsapp))] hover:bg-[hsl(var(--brand-whatsapp))] text-primary-foreground border-transparent hover:text-primary-foreground hover:brightness-110 active:brightness-95", onClick: () => open(`https://wa.me/?text=${encodeURIComponent(`${title} ${url}`)}`) },
    { key: "vb", label: "भाइबर", Icon: ViberBrand, tone: "bg-[hsl(var(--brand-viber))] hover:bg-[hsl(var(--brand-viber))] text-primary-foreground border-transparent hover:text-primary-foreground hover:brightness-110 active:brightness-95", onClick: () => { window.location.href = `viber://forward?text=${encodeURIComponent(`${title} ${url}`)}`; } },
    { key: "x", label: "X", Icon: XBrand, tone: "bg-foreground text-background border-transparent hover:bg-foreground hover:text-background hover:brightness-125", onClick: () => open(`https://twitter.com/intent/tweet?text=${t}&url=${u}`) },
    { key: "tg", label: "टेलिग्राम", Icon: TelegramBrand, tone: "bg-[hsl(var(--brand-telegram))] hover:bg-[hsl(var(--brand-telegram))] text-primary-foreground border-transparent hover:text-primary-foreground hover:brightness-110 active:brightness-95", onClick: () => open(`https://t.me/share/url?url=${u}&text=${t}`) },
    { key: "ig", label: "इन्स्टाग्राम", Icon: InstagramBrand, tone: "bg-[hsl(var(--brand-instagram))] hover:bg-[hsl(var(--brand-instagram))] text-primary-foreground border-transparent hover:text-primary-foreground hover:brightness-110 active:brightness-95", onClick: () => copyThenOpen("https://www.instagram.com/", "इन्स्टाग्राम") },
    { key: "tt", label: "टिकटक", Icon: TiktokBrand, tone: "bg-foreground text-background border-transparent hover:bg-foreground hover:text-background hover:brightness-125", onClick: () => copyThenOpen("https://www.tiktok.com/", "टिकटक") },
  ];
  const PRIMARY = 4;
  const visibleNets = expanded ? NETS : NETS.slice(0, PRIMARY);

  const btn = "rounded-full border border-border bg-card p-0 text-foreground shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md active:translate-y-0 active:scale-95";
  const size = compact ? "h-10 w-10 sm:h-9 sm:w-9" : "h-10 w-10";

  return (
    <div className={`flex gap-2 ${vertical ? "flex-col items-center" : "flex-wrap items-center"} ${compact ? "" : "py-2"}`}>
      {vertical && <Button variant="ghost" className="h-auto flex-col gap-1 px-2 py-2" onClick={onCommentClick} aria-label="प्रतिक्रिया हेर्नुहोस्" title="प्रतिक्रिया हेर्नुहोस्"><MessageCircle className="h-7 w-7 text-nav-brand" /><span className="text-xl font-bold">{toNepaliDigits(commentCount)}</span><span className="text-xs text-muted-foreground">प्रतिक्रिया</span></Button>}
      {!compact && (
        <span className="hidden text-xs font-semibold text-muted-foreground sm:inline">
          सेयर
        </span>
      )}
      {visibleNets.map((n) => (
        <Button key={n.key} variant="outline" size="icon" aria-label={`${n.label}मा सेयर`} title={`${n.label}मा सेयर`}
          onClick={n.onClick} className={`${btn} ${size} ${n.tone}`}>
          <n.Icon className="w-4 h-4" />
        </Button>
      ))}
      {NETS.length > PRIMARY && (
        <Button variant="outline" aria-expanded={expanded} onClick={() => setExpanded((v) => !v)}
          aria-label={expanded ? "कम देखाउनुहोस्" : "थप सेयर विकल्प"} title={expanded ? "कम देखाउनुहोस्" : "थप सेयर विकल्प"}
          className={`${btn} ${vertical ? size : `${size} sm:w-auto sm:px-3 sm:gap-1 text-xs font-semibold`} hover:bg-secondary`}>
          {expanded ? <ChevronUp className="h-4 w-4" /> : vertical ? <MoreHorizontal className="h-4 w-4" /> : <><Plus className="h-4 w-4" /><span className="hidden sm:inline">{NETS.length - PRIMARY} थप</span></>}
        </Button>
      )}
      <Button variant="outline" size="icon" aria-label="लिंक कपी" title="लिंक कपी" onClick={copy} className={`${btn} ${size} hover:bg-secondary`}>
        <Link2 className="w-4 h-4" />
      </Button>
      <Button variant="outline" size="icon" aria-label="सेयर गर्नुहोस्" title="सेयर गर्नुहोस्" onClick={nativeShare} className={`${btn} ${size} hidden hover:bg-secondary min-[420px]:inline-flex`}><Share2 className="h-4 w-4" /></Button>
      <Button variant="outline" size="icon"
        aria-label="सेभ गर्नुहोस्"
        onClick={toggleSave}
        className={`${btn} ${size} ${saved ? "bg-accent text-accent-foreground border-transparent" : "hover:bg-secondary"}`}
      >
        <Bookmark className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
      </Button>

      {showEngagement && (
      <div className={compact ? "flex items-center gap-2" : "flex items-center gap-2 sm:ml-auto"}>
        <Button variant="outline"
          onClick={like}
          aria-label="मन पर्‍यो"
          className={`inline-flex items-center gap-1.5 h-11 sm:h-10 px-3 rounded-full border border-border bg-card text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-md ${
            liked ? "bg-accent text-accent-foreground border-transparent" : ""
          }`}
        >
          <ThumbsUp className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
          {toNepaliDigits(likes)}
        </Button>
        <Button variant="outline"
          onClick={onCommentClick}
          aria-label="प्रतिक्रिया हेर्नुहोस्"
          className="inline-flex items-center gap-1.5 h-11 sm:h-10 px-3 rounded-full border border-border bg-card text-sm font-semibold transition-all hover:-translate-y-0.5 hover:shadow-md"
        >
          <MessageCircle className="w-4 h-4" />
          {toNepaliDigits(commentCount)}
        </Button>
      </div>
      )}
    </div>
  );
};

export default ShareBar;
