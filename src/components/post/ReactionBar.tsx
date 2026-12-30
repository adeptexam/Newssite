import { FEELINGS, useReactToPost, usePostFeelings, useMyPostFeeling, type FeelingKey } from "@/hooks/useReactions";
import { toNepaliDigits } from "@/lib/news";
import { REACTION_FACES } from "@/components/post/ReactionEmoji";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { canReactToArticle } from "@/lib/readerAccess";

const ReactionBar = ({ postId }: { postId: string }) => {
  const { user } = useAuth();
  const { data: counts = {} } = usePostFeelings(postId);
  const react = useReactToPost(postId, user?.id);
  const { data: mine = null } = useMyPostFeeling(postId, user?.id);

  const total = FEELINGS.reduce((sum, f) => sum + (counts[f.key] ?? 0), 0);

  const pick = (key: FeelingKey) => {
    if (!canReactToArticle() || react.isPending || key === mine) return;
    react.mutate(key);
  };

  return (
    <section className="mt-10 rounded-lg border border-border bg-surface p-4 sm:p-7">
      <h2 className="text-center text-base sm:text-lg font-extrabold text-foreground">
        यो खबर पढेर तपाईंलाई कस्तो महसुस भयो ?
      </h2>

      <div className="mt-6 grid grid-cols-5 gap-1 sm:gap-4">
        {FEELINGS.map((f) => {
          const count = counts[f.key] ?? 0;
          const pct = total ? Math.round((count / total) * 100) : 0;
          const active = mine === f.key;
          const Face = REACTION_FACES[f.key];
          return (
            <Button
              variant="ghost"
              type="button"
              key={f.key}
              onClick={() => pick(f.key)}
              disabled={react.isPending}
              aria-label={f.label}
              aria-pressed={active}
              className={`group h-auto min-w-0 flex-col gap-1.5 whitespace-normal px-0 py-2 [&_svg]:!size-9 sm:gap-2 sm:[&_svg]:!size-14 ${active ? "ring-2 ring-ring bg-accent-soft" : ""}`}
            >
              <span className="rounded-sm px-1.5 py-0.5 text-[10px] font-bold bg-primary text-primary-foreground sm:px-2.5 sm:text-xs">
                {toNepaliDigits(pct)}%
              </span>
              <Face
                className={`h-9 w-9 transition-transform sm:h-14 sm:w-14 ${
                  "motion-safe:group-hover:scale-110"
                } ${active ? "scale-110" : ""}`}
              />
              <span
                className={`text-[12px] sm:text-sm font-semibold text-center leading-tight ${
                  f.key === "angry" ? "text-breaking" : "text-foreground"
                }`}
              >
                {f.label}
              </span>
            </Button>
          );
        })}
      </div>

      <p className="mt-4 text-center text-[11px] text-muted-foreground">
        {mine
          ? `तपाईंको प्रतिक्रियाका लागि धन्यवाद · कुल ${toNepaliDigits(total)} प्रतिक्रिया`
          : "इमोजीमा क्लिक गरेर आफ्नो प्रतिक्रिया दिनुहोस्"}
      </p>
      {react.isError && <p role="alert" className="mt-3 text-center text-sm text-destructive">प्रतिक्रिया सुरक्षित हुन सकेन। केही समयपछि फेरि प्रयास गर्नुहोस्।</p>}
    </section>
  );
};

export default ReactionBar;
