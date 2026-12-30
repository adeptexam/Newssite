import { useState } from "react";
import { WandSparkles, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import type { ArticleOptimization } from "@/lib/articleOptimization";
import type { ArticleHeadInput } from "@/lib/seo";
import TechnicalOptimization from "./TechnicalOptimization";

function JsonField({ label, value, onChange }: { label: string; value: unknown; onChange: (value: unknown) => boolean }) {
  const [error, setError] = useState("");
  return <label className="block space-y-2 text-sm font-semibold">{label}
    <textarea key={JSON.stringify(value)} aria-label={label} defaultValue={JSON.stringify(value, null, 2)} rows={6}
      className="w-full rounded-md border border-input bg-background p-3 font-mono text-xs font-normal"
      onBlur={(e) => { try { if (!onChange(JSON.parse(e.target.value))) throw new Error(); setError(""); } catch { setError("Enter valid structured values; changes have not been applied."); } }} />
    {error && <span role="alert" className="text-destructive">{error}</span>}
  </label>;
}
export default function OptimizationHub({ value, manual, busy, disabled, onGenerate, onChange, onManual, onSlug, post, status }: {
  value: ArticleOptimization | null; manual: boolean; busy: boolean; disabled: boolean; onSlug: (slug: string) => void;
  post: ArticleHeadInput; status: string;
  onGenerate: () => void; onChange: (data: ArticleOptimization) => void; onManual: (manual: boolean) => void;
}) {
  const text = (key: "meta_title" | "meta_description" | "direct_answer" | "context", label: string) => value && <label className="block space-y-2 text-sm font-semibold">{label}
    <textarea aria-label={label} rows={key === "meta_title" ? 2 : 3} value={value[key]} disabled={disabled || busy}
      onChange={(e) => onChange({ ...value, [key]: e.target.value })} className="w-full rounded-md border border-input bg-background p-3 font-normal" />
    <span className="block text-xs font-normal text-muted-foreground">{value[key].length} characters</span>
  </label>;
  const list = (key: "keywords" | "takeaways" | "people" | "locations" | "organizations", label: string) => value && <label className="block space-y-2 text-sm font-semibold">{label}
    <textarea aria-label={label} rows={3} value={value[key].join("\n")} disabled={disabled || busy}
      onChange={(e) => onChange({ ...value, [key]: e.target.value.split("\n").filter((x) => x.trim()) })} className="w-full rounded-md border border-input bg-background p-3 font-normal" />
  </label>;
  return <section className="min-w-0 space-y-4 border-y border-border py-5">
    <div className="flex flex-wrap items-center justify-between gap-3"><h2 className="font-bold">Search Optimization</h2>
      <Button type="button" variant="outline" disabled={disabled || busy} onClick={onGenerate}>
        {busy ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <WandSparkles className="mr-2 h-4 w-4" />} Optimize All with AI
      </Button></div>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={manual} onChange={(e) => onManual(e.target.checked)} disabled={disabled || busy} /> Preserve manual overrides</label>
    <Tabs defaultValue="seo"><TabsList className="flex h-auto flex-wrap justify-start"><TabsTrigger value="seo">SEO</TabsTrigger><TabsTrigger value="aeo">AEO</TabsTrigger><TabsTrigger value="geo">GEO</TabsTrigger><TabsTrigger value="technical">Technical</TabsTrigger></TabsList>
      {!value && <p className="py-4 text-sm text-muted-foreground">Pending automatic optimization before publication.</p>}
      <TabsContent value="seo" className="space-y-4">{text("meta_title", "Meta Title")}{text("meta_description", "Meta Description")}{list("keywords", "Keywords (one per line)")}</TabsContent>
      <TabsContent value="aeo" className="space-y-4">{text("direct_answer", "Direct Answer")}{list("takeaways", "Key Takeaways (one per line)")}
        {value && <JsonField label="Questions and Answers" value={value.faq} onChange={(faq) => { if (!Array.isArray(faq) || faq.some((x) => typeof x?.question !== "string" || typeof x?.answer !== "string")) return false; onChange({ ...value, faq }); return true; }} />}
      </TabsContent>
      <TabsContent value="geo" className="space-y-4">{list("people", "People")}{list("organizations", "Organizations")}{list("locations", "Locations")}{text("context", "Source Context")}
        {value && <JsonField label="Source-supported Facts" value={value.facts} onChange={(facts) => { if (!Array.isArray(facts) || facts.some((x) => typeof x?.fact !== "string" || typeof x?.evidence !== "string")) return false; onChange({ ...value, facts }); return true; }} />}
      </TabsContent>
      <TabsContent value="technical" className="space-y-4 break-words text-sm"><TechnicalOptimization {...{ value, busy, disabled, onChange, onSlug, post, status }} /></TabsContent>
    </Tabs>
  </section>;
}