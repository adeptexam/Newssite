import { useEffect, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import CategorySection, { SECTION_LAYOUT_META, type SectionLayout } from "@/components/CategorySection";
import { usePostsByCategory } from "@/hooks/useNews";
import { cn } from "@/lib/utils";

const B = "rounded-[2px] bg-accent/70";
const L = "rounded-[2px] bg-muted-foreground/30";

/** Tiny wireframe of a homepage section style. */
export function LayoutThumb({ id, className }: { id: string; className?: string | undefined }) {
  const box = cn("grid h-9 w-14 shrink-0 gap-[2px] rounded-sm border border-border bg-background p-[3px]", className);
  switch (id as SectionLayout) {
    case "grid": return <span className={cn(box, "grid-cols-4")} aria-hidden>{[...Array(8)].map((_, i) => <span key={i} className={i < 4 ? B : L} />)}</span>;
    case "mixed": return <span className={cn(box, "grid-cols-2")} aria-hidden><span className={B} /><span className="grid gap-[2px]">{[0, 1, 2].map((i) => <span key={i} className={L} />)}</span></span>;
    case "overlay": return <span className={cn(box, "grid-cols-4 grid-rows-2")} aria-hidden><span className={cn(B, "col-span-2 row-span-2")} />{[0, 1, 2, 3].map((i) => <span key={i} className={B} />)}</span>;
    case "magazine": return <span className={cn(box, "grid-cols-4")} aria-hidden><span className="grid gap-[2px]"><span className={B} /><span className={B} /></span><span className={cn(B, "col-span-2")} /><span className="grid gap-[2px]">{[0, 1, 2].map((i) => <span key={i} className={L} />)}</span></span>;
    case "numbered": return <span className={cn(box, "grid-cols-5")} aria-hidden><span className={cn(B, "col-span-2")} /><span className="col-span-3 grid grid-cols-2 gap-[2px]">{[...Array(6)].map((_, i) => <span key={i} className={L} />)}</span></span>;
    case "carousel": return <span className={cn(box, "grid-cols-[1fr_1fr_1fr_0.4fr]")} aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i} className={i === 3 ? L : B} />)}</span>;
    case "list": return <span className={cn(box, "grid-cols-2")} aria-hidden>{[0, 1, 2, 3, 4, 5].map((i) => <span key={i} className="flex gap-[2px]"><span className={cn(B, "w-1/3")} /><span className={cn(L, "flex-1")} /></span>)}</span>;
    case "spotlight": return <span className={cn(box, "grid-rows-[1.4fr_1fr]")} aria-hidden><span className="grid grid-cols-2 gap-[2px]"><span className={B} /><span className={L} /></span><span className="grid grid-cols-3 gap-[2px]">{[0, 1, 2].map((i) => <span key={i} className={B} />)}</span></span>;
    case "timeline": return <span className={cn(box, "border-l-2 border-l-accent")} aria-hidden>{[0, 1, 2, 3].map((i) => <span key={i} className="flex gap-[2px]"><span className={cn(L, "flex-1")} /><span className={cn(B, "w-3")} /></span>)}</span>;
    case "bento": return <span className={cn(box, "grid-cols-4 grid-rows-3")} aria-hidden><span className={cn(B, "col-span-2 row-span-2")} /><span className={cn(B, "col-span-2")} /><span className={cn(B, "col-span-2")} />{[0, 1, 2, 3].map((i) => <span key={i} className={L} />)}</span>;
    case "hlist": return <span className={cn(box, "grid-rows-3")} aria-hidden>{[0, 1, 2].map((i) => <span key={i} className="flex gap-[2px] border-b border-border/60"><span className={cn(B, "w-4")} /><span className={cn(L, "flex-1")} /></span>)}</span>;
    case "split": return <span className={cn(box, "grid-cols-2")} aria-hidden><span className={B} /><span className="grid gap-[2px] py-[2px]"><span className={L} /><span className={L} /><span className={cn(L, "w-2/3")} /></span></span>;
    case "hero": return <span className={cn(box, "relative")} aria-hidden><span className={cn(B, "absolute inset-[3px] bg-accent/80")} /><span className="absolute bottom-[5px] left-[5px] h-[3px] w-2/3 rounded-[2px] bg-background" /></span>;
    case "tabbed": return <span className={cn(box, "grid-rows-[0.4fr_1fr_1fr]")} aria-hidden><span className="flex gap-[2px]"><span className={cn(B, "w-3")} /><span className={cn(L, "w-3")} /><span className={cn(L, "w-3")} /></span><span className="grid grid-cols-3 gap-[2px]">{[0, 1, 2].map((i) => <span key={i} className={L} />)}</span><span className="grid grid-cols-3 gap-[2px]">{[0, 1, 2].map((i) => <span key={i} className={L} />)}</span></span>;
    case "video": return <span className={cn(box, "grid-cols-3")} aria-hidden><span className={cn(B, "col-span-2 flex items-center justify-center")}><span className="h-0 w-0 border-y-[4px] border-l-[6px] border-y-transparent border-l-background" /></span><span className="grid gap-[2px]">{[0, 1, 2].map((i) => <span key={i} className={B} />)}</span></span>;
    default: return <span className={box} aria-hidden />;
  }
}

type Props = {
  row: { layout_type: string; title: string; post_limit: number } | null;
  categoryName: string;
  categorySlug?: string | undefined;
  onClose: () => void;
  onApply: (layout: string) => void;
};

/** Shows how a homepage section looks in each style, using the category's real stories. */
export default function LayoutPreview({ row, categoryName, categorySlug, onClose, onApply }: Props) {
  const [layout, setLayout] = useState("grid");
  useEffect(() => { if (row) setLayout(row.layout_type); }, [row]);
  const { data, isLoading } = usePostsByCategory(row ? categorySlug : undefined);
  const posts = data?.posts ?? [];
  const meta = SECTION_LAYOUT_META.find((l) => l.id === layout);

  return (
    <Dialog open={!!row} onOpenChange={(o) => !o && onClose()}>
      <DialogContent className="flex max-h-[92vh] w-[96vw] max-w-6xl flex-col gap-0 overflow-hidden p-0">
        <DialogHeader className="border-b border-border px-5 py-4 text-left">
          <DialogTitle>Section preview — {row?.title || categoryName}</DialogTitle>
          <DialogDescription>Pick a style to see it with this category's real stories, then apply it.</DialogDescription>
        </DialogHeader>
        <div className="grid min-h-0 flex-1 md:grid-cols-[230px_1fr]">
          <div className="flex gap-2 overflow-x-auto border-b border-border p-3 md:flex-col md:overflow-y-auto md:border-b-0 md:border-r">
            {SECTION_LAYOUT_META.map((l) => (
              <button key={l.id} onClick={() => setLayout(l.id)}
                className={cn("flex shrink-0 items-center gap-2.5 rounded-md border px-2.5 py-2 text-left text-sm transition-colors",
                  layout === l.id ? "border-accent bg-accent-soft font-semibold text-accent" : "border-transparent hover:bg-secondary")}>
                <LayoutThumb id={l.id} />
                <span className="whitespace-nowrap md:whitespace-normal">{l.label}</span>
              </button>
            ))}
          </div>
          <div className="min-h-0 overflow-y-auto bg-background p-4 sm:p-6">
            <p className="mb-4 text-sm text-muted-foreground">{meta?.desc}</p>
            {isLoading ? (
              <div className="grid h-60 place-items-center"><Loader2 className="h-6 w-6 animate-spin text-accent" /></div>
            ) : posts.length ? (
              <div className="pointer-events-none select-none">
                <CategorySection title={row?.title || categoryName} posts={posts.slice(0, row?.post_limit ?? 8)} variant={layout as SectionLayout} columns={4} />
              </div>
            ) : (
              <p className="rounded-md border border-dashed border-border p-10 text-center text-sm text-muted-foreground">This category has no published stories yet, so the section is hidden on the homepage.</p>
            )}
          </div>
        </div>
        <div className="flex justify-end gap-2 border-t border-border px-5 py-3">
          <Button variant="outline" onClick={onClose}>Close</Button>
          <Button onClick={() => onApply(layout)}><Check className="h-4 w-4" /> Use {meta?.label}</Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
