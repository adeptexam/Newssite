import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { KeyRound, Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { confirmDialog } from "@/components/ConfirmDialog";
import { addAiKeys, getAiUsage, listAiKeys, setAiLimit, updateAiKey } from "@/lib/ai-keys.functions";

const PROVIDERS: Record<string, string> = { gemini: "Google Gemini", openai: "OpenAI", openrouter: "OpenRouter" };
const BUILTIN = [
  { engine: "builtin:rewrite", task: "News rewrite & merging", model: "GPT-6.1 Sol", backup: "Your backup keys" },
  { engine: "builtin:image", task: "News photo (no photo / watermark)", model: "GPT-Image 2.5", backup: "—" },
  { engine: "builtin:summary", task: "Article summary", model: "GPT-6 Astra", backup: "—" },
  { engine: "builtin:assist", task: "Editor assist (headlines)", model: "GPT-6 Astra", backup: "—" },
  { engine: "builtin:seo", task: "Search optimization", model: "GPT-6 Astra", backup: "—" },
  { engine: "builtin:audio", task: "Nepali voice audio", model: "Gemini 3.1 Flash TTS", backup: "—" },
];
type Usage = { requests: number; tokens: number; limit: number };
const fmt = (n: number) => n >= 1e6 ? `${(n / 1e6).toFixed(n >= 1e7 ? 0 : 1)}M` : n >= 1e3 ? `${(n / 1e3).toFixed(1)}k` : String(n);

/** Today's tokens vs the daily limit, with a bar and an editable limit. */
function UsageCell({ engine, u, onLimit }: { engine: string; u: Usage | undefined; onLimit: (engine: string, current: number) => void }) {
  const used = u?.tokens ?? 0, limit = u?.limit ?? 1_000_000, pct = Math.min(100, (used / limit) * 100);
  return (
    <div className="min-w-[180px]">
      <div className="flex items-baseline justify-between gap-2 text-xs">
        <span className="font-semibold text-foreground">{fmt(used)} / {fmt(limit)} tokens</span>
        <button type="button" onClick={() => onLimit(engine, limit)} className="text-accent underline-offset-2 hover:underline">Edit limit</button>
      </div>
      <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-secondary"><div className={`h-full ${pct >= 100 ? "bg-destructive" : "bg-accent"}`} style={{ width: `${pct}%` }} /></div>
      <div className="mt-0.5 text-[11px] text-muted-foreground">{u?.requests ?? 0} requests today · {pct.toFixed(1)}% used</div>
    </div>
  );
}

/** Backup AI keys used only when the built-in AI is busy or out of credits. */
export default function AiKeysPanel() {
  const qc = useQueryClient();
  const list = useServerFn(listAiKeys), add = useServerFn(addAiKeys), upd = useServerFn(updateAiKey);
  const [label, setLabel] = useState(""); const [provider, setProvider] = useState("gemini"); const [keys, setKeys] = useState(""); const [busy, setBusy] = useState(false);
  const { data = [], isLoading } = useQuery({ queryKey: ["admin", "ai-keys"], queryFn: () => list() });
  const usageFn = useServerFn(getAiUsage), limitFn = useServerFn(setAiLimit);
  const { data: usageData } = useQuery({ queryKey: ["admin", "ai-keys", "usage"], queryFn: () => usageFn(), refetchInterval: 60_000 });
  const usage = (usageData?.usage ?? {}) as Record<string, Usage>;
  const reload = () => qc.invalidateQueries({ queryKey: ["admin", "ai-keys"] });
  const editLimit = async (engine: string, current: number) => {
    const v = window.prompt("Daily token limit", String(current));
    if (!v) return;
    try { await limitFn({ data: { engine, limit: Number(v.replace(/[,\s]/g, "")) } }); toast.success("Limit saved"); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not save limit"); }
  };
  const save = async () => {
    setBusy(true);
    try { const r = await add({ data: { label, keys, provider } }); toast.success(`${r.added} key(s) added`); setKeys(""); setLabel(""); reload(); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Could not add keys"); } finally { setBusy(false); }
  };
  const act = async (id: string, p: { is_active?: boolean; remove?: boolean }) => {
    if (p.remove && !(await confirmDialog("Delete this key?", { title: "Delete key", confirmLabel: "Delete", destructive: true }))) return;
    try { await upd({ data: { id, ...p } }); reload(); } catch (e) { toast.error(e instanceof Error ? e.message : "Failed"); }
  };
  const field = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground";
  return (
    <div className="space-y-4 rounded-lg border border-border bg-card p-4">
      <div>
        <h3 className="flex items-center gap-2 font-bold text-foreground"><KeyRound className="h-4 w-4 text-accent" /> AI engines</h3>
        <p className="mt-1 text-sm text-muted-foreground">Built-in models are listed below. News imports use enabled backup keys when configured, otherwise built-in AI. Payment or permission failures pause AI rewriting, not source news updates. Keys remain masked; usage resets at midnight UTC. Internal news work is bounded per run, not by these displayed token targets. Voice and editor-assist token counts are estimated.</p>
      </div>
      <div className="overflow-x-auto rounded-md border border-border">
        <table className="w-full text-sm">
          <thead className="bg-secondary text-left text-xs uppercase text-muted-foreground"><tr><th className="px-3 py-2">Task</th><th className="px-3 py-2">Built-in model</th><th className="px-3 py-2">Tokens today (UTC)</th><th className="px-3 py-2">Backup</th></tr></thead>
          <tbody>
            {BUILTIN.map((b) => <tr key={b.task} className="border-t border-border"><td className="px-3 py-2 font-medium text-foreground">{b.task}</td><td className="px-3 py-2"><code>{b.model}</code> <span className="ml-1 rounded bg-accent/10 px-1.5 text-[11px] text-accent">Configured</span></td><td className="px-3 py-2"><UsageCell engine={b.engine} u={usage[b.engine]} onLimit={editLimit} /></td><td className="px-3 py-2 text-muted-foreground">{b.backup}</td></tr>)}
          </tbody>
        </table>
      </div>
      <h4 className="font-semibold text-foreground">Backup keys</h4>
      <div className="grid gap-2 sm:grid-cols-[140px_180px_1fr_auto]">
        <select className={field} value={provider} onChange={(e) => setProvider(e.target.value)} aria-label="Provider">{Object.entries(PROVIDERS).map(([v, l]) => <option key={v} value={v}>{l}</option>)}</select>
        <input className={field} placeholder="Label (optional)" value={label} onChange={(e) => setLabel(e.target.value)} />
        <textarea className={field} rows={2} placeholder="Paste one or more keys (one per line)" value={keys} onChange={(e) => setKeys(e.target.value)} />
        <button type="button" disabled={busy || !keys.trim()} onClick={save} className="rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground disabled:opacity-50">{busy ? <Loader2 className="h-4 w-4 animate-spin" /> : "Add keys"}</button>
      </div>
      {isLoading ? <p className="text-sm text-muted-foreground">Loading…</p> : data.length === 0 ? <p className="text-sm text-muted-foreground">No backup keys yet — built-in AI only.</p> : (
        <ul className="divide-y divide-border text-sm">
          {data.map((k) => {
            const resting = k.cooldown_until && new Date(k.cooldown_until) > new Date();
            return (
              <li key={k.id} className="flex flex-wrap items-center gap-3 py-2">
                <span className="rounded bg-secondary px-1.5 text-[11px] text-muted-foreground">{PROVIDERS[(k as { provider?: string }).provider ?? "gemini"] ?? "Gemini"}</span>
                <span className="font-medium text-foreground">{k.label}</span>
                <code className="text-muted-foreground">{k.masked}</code>
                <span className="text-xs text-muted-foreground">{!k.is_active ? "Off" : (usage[`key:${k.id}`]?.tokens ?? 0) >= (usage[`key:${k.id}`]?.limit ?? 1_000_000) ? "Daily limit reached" : resting ? `Resting (${k.last_error})` : k.last_error ? `Last error: ${k.last_error}` : k.last_used_at ? `Used ${new Date(k.last_used_at).toLocaleString()}` : "Ready"}</span>
                <UsageCell engine={`key:${k.id}`} u={usage[`key:${k.id}`]} onLimit={editLimit} />
                <span className="ml-auto flex gap-2">
                  <button type="button" onClick={() => act(k.id, { is_active: !k.is_active })} className="rounded border border-border px-2 py-1 text-xs">{k.is_active ? "Turn off" : "Turn on"}</button>
                  <button type="button" aria-label="Delete key" onClick={() => act(k.id, { remove: true })} className="rounded border border-border px-2 py-1 text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                </span>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
