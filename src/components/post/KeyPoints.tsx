import { ListChecks } from "lucide-react";

/** Pulls up to 3 short takeaways from the article HTML / summary. */
export function buildKeyPoints(html?: string | null | undefined, excerpt?: string | null | undefined): string[] {
  const points: string[] = [];
  const seen = new Set<string>();
  const push = (value: string) => {
    const text = value.replace(/\s+/g, " ").trim();
    const key = text.toLowerCase().replace(/[।.!?]$/, "");
    if (!text || seen.has(key) || points.length >= 3) return;
    seen.add(key);
    points.push(text);
  };

  const raw = html ?? "";
  Array.from(raw.matchAll(/<li[^>]*>([\s\S]*?)<\/li>/gi)).forEach((m) =>
    push((m[1] ?? "").replace(/<[^>]*>/g, " ")),
  );

  if (points.length < 3) {
    const text = raw.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    `${excerpt ?? ""} ${text}`
      .trim()
      .split(/(?<=[।.!?])\s+/)
      .map((s) => s.trim())
      .filter((s) => s.length > 25)
      .forEach(push);
  }
  return points.slice(0, 3);
}


const KeyPoints = ({ points }: { points: string[] }) => {
  if (!points.length) return null;
  return (
    <section className="border-y border-nav-border bg-secondary/50 px-4 py-5 sm:px-6 sm:py-6" aria-label="समाचारको सार">
      <h2 className="flex items-center gap-3 border-b border-nav-border pb-4 text-lg font-bold text-nav-ink sm:text-xl">
        <ListChecks className="h-5 w-5 text-nav-brand" /> समाचारको सार
      </h2>
      <ul className="mt-5 space-y-4">
        {points.map((p, i) => (
          <li key={i} className="ok-reader-text flex gap-3 leading-[1.8] text-foreground/90">
            <span className="mt-[0.75em] shrink-0 w-1.5 h-1.5 rounded-full bg-accent" />
            <span>{p}</span>
          </li>
        ))}
      </ul>
    </section>
  );
};

export default KeyPoints;
