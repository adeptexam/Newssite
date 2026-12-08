import { useEffect, useState } from "react";
import { FEELINGS, useReactToPost, usePostFeelings, type FeelingKey } from "@/hooks/useReactions";
import { toNepaliDigits } from "@/lib/news";
import { REACTION_FACES } from "@/components/post/ReactionEmoji";

const ReactionBar = ({ postId }: { postId: string }) => {
  const { data: counts = {} } = usePostFeelings(postId);
  const react = useReactToPost(postId);
  const [mine, setMine] = useState<FeelingKey | null>(null);

  useEffect(() => {
    const saved = localStorage.getItem(`ok:feeling:${postId}`) as FeelingKey | null;
    setMine(saved);
  }, [postId]);

  const total = FEELINGS.reduce((sum, f) => sum + (counts[f.key] ?? 0), 0);

  const pick = (key: FeelingKey) => {
    if (mine) return;
    react.mutate(key);
    localStorage.setItem(`ok:feeling:${postId}`, key);
    setMine(key);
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
            <button
              key={f.key}
              onClick={() => pick(f.key)}
              disabled={!!mine}
              aria-label={f.label}
              aria-pressed={active}
              className="group flex min-w-0 flex-col items-center gap-1.5 disabled:cursor-default sm:gap-2"
            >
              <span className="rounded-sm px-1.5 py-0.5 text-[10px] font-bold bg-primary text-primary-foreground sm:px-2.5 sm:text-xs">
                {toNepaliDigits(pct)}%
              </span>
              <Face
                className={`h-9 w-9 transition-transform sm:h-14 sm:w-14 ${
                  mine ? "" : "group-hover:scale-110"
                } ${active ? "scale-110" : ""}`}
              />
              <span
                className={`text-[12px] sm:text-sm font-semibold text-center leading-tight ${
                  f.key === "angry" ? "text-breaking" : "text-foreground"
                }`}
              >
                {f.label}
              </span>
            </button>
          );
        })}
      </div>

      <p className="mt-4 text-center text-[11px] text-muted-foreground">
        {mine
          ? `तपाईंको प्रतिक्रियाका लागि धन्यवाद · कुल ${toNepaliDigits(total)} प्रतिक्रिया`
          : "इमोजीमा क्लिक गरेर आफ्नो प्रतिक्रिया दिनुहोस्"}
      </p>
    </section>
  );
};

export default ReactionBar;
