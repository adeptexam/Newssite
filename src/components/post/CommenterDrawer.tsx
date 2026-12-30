import { Link } from "@/lib/router-compat";
import { ThumbsUp, UserRound } from "lucide-react";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { useCommenterHistory } from "@/hooks/useComments";
import { bsDateTime } from "@/lib/nepaliDate";
import { toNepaliDigits } from "@/lib/news";

/** Slide-over showing a commenter's public profile and their approved comments on published stories. */
export default function CommenterDrawer({ userId, name, onClose }: { userId: string | null; name: string; onClose: () => void }) {
  const { data, isLoading } = useCommenterHistory(userId);
  const avatar = data?.profile?.avatar_url;
  return (
    <Sheet open={!!userId} onOpenChange={(o) => !o && onClose()}>
      <SheetContent side="right" className="w-full overflow-y-auto p-0 sm:max-w-md">
        <SheetHeader className="flex-row items-center gap-4 space-y-0 border-b border-border bg-secondary/40 p-5 text-left">
          {avatar ? <img src={avatar} alt="" className="h-16 w-16 rounded-full border-2 border-card object-cover" />
            : <span className="grid h-16 w-16 place-items-center rounded-full bg-muted text-muted-foreground"><UserRound className="h-8 w-8" /></span>}
          <div className="min-w-0">
            <SheetTitle className="text-lg font-bold text-accent">{data?.profile?.username && data.profile.username !== "लेखक" ? data.profile.username : name}</SheetTitle>
            <SheetDescription className="text-xs italic">{bsDateTime(data?.profile?.joined_at)}</SheetDescription>
          </div>
        </SheetHeader>
        <ul className="divide-y divide-border px-5">
          {isLoading && <li className="py-6 text-sm text-muted-foreground">लोड हुँदैछ…</li>}
          {data?.comments.map((c) => (
            <li key={c.id} className="py-5">
              <Link to={`/post/${c.post_slug}`} onClick={onClose} className="font-semibold leading-snug text-foreground hover:text-accent">{c.post_title}</Link>
              <p className="mt-1 text-xs text-muted-foreground">{bsDateTime(c.created_at)}</p>
              <p className="mt-2 text-sm italic text-foreground/90 whitespace-pre-line">{c.body}</p>
              {c.likes_count > 0 && <p className="mt-2 inline-flex items-center gap-1 text-xs text-muted-foreground"><ThumbsUp className="h-3.5 w-3.5" /> Likes : {toNepaliDigits(c.likes_count)}</p>}
            </li>
          ))}
          {data && !data.comments.length && <li className="py-6 text-sm text-muted-foreground">अहिलेसम्म कुनै प्रतिक्रिया छैन।</li>}
        </ul>
      </SheetContent>
    </Sheet>
  );
}
