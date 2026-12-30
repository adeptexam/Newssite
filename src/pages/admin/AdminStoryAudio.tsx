import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, CheckCircle2, Loader2, Play, Plus, Trash2, TrendingUp, Volume2 } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/hooks/useAuth";
import { adminTimeAgo } from "@/lib/adminLanguage";
import { STORY_CHAR_CAP } from "@/lib/ttsBudget";
import { STORY_AUDIO_KEY, storyAudioOn } from "@/lib/storyAudio";
import { Switch } from "@/components/admin/SettingsFields";
import { useSaveSettings, useSiteSettings } from "@/hooks/useSettings";
import { getStoryAudioDashboard, queueStoryAudioFn, unqueueStoryAudioFn } from "@/lib/story-audio.functions";

type Story = { id: string; title: string; slug: string; published_at: string | null; views: number | null; state: "ready" | "processing" | "waiting"; queued: boolean; reason: string | null };
const REASON: Record<string, string> = { top: "Most visited", week: "This week", manual: "Added by hand" };
const num = (n: number) => n.toLocaleString("en-US");

const Bar = ({ value, max }: { value: number; max: number }) => (
  <div className="mt-2 h-2 overflow-hidden rounded-full bg-secondary" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
    <div className="h-full bg-accent" style={{ width: `${max > 0 ? Math.min(100, (value / max) * 100) : 0}%` }} />
  </div>
);

const State = ({ s }: { s: Story }) => s.state === "ready"
  ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-accent"><CheckCircle2 className="h-3.5 w-3.5" /> Has audio</span>
  : s.state === "processing"
    ? <span className="inline-flex items-center gap-1 text-xs font-semibold text-foreground"><Loader2 className="h-3.5 w-3.5 animate-spin" /> Recording</span>
    : <span className="text-xs text-muted-foreground">{s.queued ? "In queue" : "No audio yet"}</span>;

/** Recorded-voice coverage for the last 7 days, with a queue admins can fill and start. */
const AdminStoryAudio = () => {
  const { isAdmin } = useAuth();
  const qc = useQueryClient();
  const load = useServerFn(getStoryAudioDashboard), queue = useServerFn(queueStoryAudioFn), unqueue = useServerFn(unqueueStoryAudioFn);
  const [busy, setBusy] = useState<string | null>(null);
  const { data: settings } = useSiteSettings();
  const saveSettings = useSaveSettings();
  const audioOn = storyAudioOn(settings?.[STORY_AUDIO_KEY]);
  const switchAudio = (on: boolean) => saveSettings.mutate({ [STORY_AUDIO_KEY]: String(on) }, {
    onSuccess: () => toast.success(on ? "Story audio is on for every story." : "Story audio is off for every story."),
    onError: (e) => toast.error(e instanceof Error ? e.message : "Could not change story audio."),
  });
  const { data, isLoading, error } = useQuery({ queryKey: ["admin", "story-audio"], queryFn: () => load(), enabled: isAdmin, refetchInterval: 20_000 });

  if (!isAdmin) return <p className="text-muted-foreground">This page is available to administrators only.</p>;

  const act = async (id: string, run: () => Promise<string>) => {
    setBusy(id);
    try { toast.success(await run()); await qc.invalidateQueries({ queryKey: ["admin", "story-audio"] }); }
    catch (e) { toast.error(e instanceof Error ? e.message : "Something went wrong"); }
    finally { setBusy(null); }
  };
  const started = (n: number) => !audioOn ? "Recording starts once story audio is switched on." : data?.key !== "ok" ? "Recording starts once the ElevenLabs key works." : n ? `Recording ${n} now.` : "Nothing could start right now.";
  const add = (id: string, input: { mode?: string; ids?: string[] }) => act(id, async () => {
    const r = await queue({ data: input });
    return input.mode === "run" ? started(r.started) : `${r.added} added to the queue. ${started(r.started)}`;
  });
  const remove = (id: string, input: { ids?: string[]; all?: boolean }) => act(id, async () => { await unqueue({ data: input }); return "Removed from the queue."; });

  const left = data ? Math.max(0, data.month.limit - data.month.used) : 0;
  const fits = Math.floor(left / STORY_CHAR_CAP);

  const table = (rows: Story[], opts: { views?: boolean; empty: string }) => (
    <div className="overflow-x-auto rounded-lg border border-border bg-card">
      <table className="w-full text-sm">
        <thead className="bg-muted/60 text-left text-xs text-muted-foreground">
          <tr><th className="p-3">Story</th>{opts.views && <th className="p-3 text-right">Visits</th>}<th className="p-3">Audio</th><th className="p-3 text-right">Queue</th></tr>
        </thead>
        <tbody>
          {rows.length === 0 && <tr><td colSpan={4} className="p-4 text-muted-foreground">{opts.empty}</td></tr>}
          {rows.map((s) => (
            <tr key={s.id} className="border-t border-border align-top">
              <td className="p-3">
                <Link to="/post/$slug" params={{ slug: s.slug }} className="line-clamp-2 font-semibold text-foreground hover:text-accent">{s.title}</Link>
                <div className="mt-0.5 text-xs text-muted-foreground">
                  {s.published_at ? adminTimeAgo(s.published_at) : "—"}{s.reason ? ` · ${REASON[s.reason] ?? s.reason}` : ""}
                </div>
              </td>
              {opts.views && <td className="p-3 text-right tabular-nums">{num(s.views ?? 0)}</td>}
              <td className="p-3 whitespace-nowrap"><State s={s} /></td>
              <td className="p-3 text-right whitespace-nowrap">
                {s.state === "ready" ? null : s.queued
                  ? <Button size="sm" variant="ghost" disabled={busy !== null} aria-label="Remove from queue" onClick={() => remove(s.id, { ids: [s.id] })}><Trash2 className="h-3.5 w-3.5" /> Remove</Button>
                  : <Button size="sm" variant="outline" disabled={busy !== null} onClick={() => add(s.id, { ids: [s.id] })}><Plus className="h-3.5 w-3.5" /> Add</Button>}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="flex items-center gap-2 text-2xl font-extrabold text-foreground"><Volume2 className="h-6 w-6" /> Story Audio</h1>
        <p className="text-sm text-muted-foreground">Recorded Nepali voice for stories. Each story is recorded once and then plays for every reader.</p>
      </header>

      <div className={`flex items-center gap-4 rounded-lg border bg-card p-4 ${audioOn ? "border-border" : "border-accent"}`}>
        <div className="min-w-0 flex-1">
          <h2 className="font-bold text-foreground">Audio on all stories: {settings ? (audioOn ? "On" : "Off") : "…"}</h2>
          <p className="text-sm text-muted-foreground">{audioOn ? "Readers see the listen player on every story. Switch off to hide it everywhere and pause new recordings." : "The listen player is hidden on every story and nothing new is recorded. Saved recordings are kept."}</p>
        </div>
        <Switch label="Audio on all stories" on={audioOn} disabled={!settings || saveSettings.isPending} onChange={switchAudio} />
      </div>

      {isLoading && <p className="flex items-center gap-2 text-sm text-muted-foreground"><Loader2 className="h-4 w-4 animate-spin" /> Loading…</p>}
      {error && <p className="text-sm text-destructive">{error instanceof Error ? error.message : "Could not load story audio."}</p>}

      {data && (
        <>
          {data.key !== "ok" && (
            <div className="flex items-start gap-3 rounded-lg border border-destructive/40 bg-destructive/5 p-4 text-sm">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-destructive" />
              <div>
                <p className="font-semibold text-foreground">{data.key === "missing" ? "No ElevenLabs key is saved." : "ElevenLabs does not accept the saved key."}</p>
                <p className="text-muted-foreground">Nothing is being recorded. Save the key that starts with “sk_” as ELEVENLABS_API_KEY; queued stories start on their own within the hour.</p>
              </div>
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-3">
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Last 7 days with audio</div>
              <div className="mt-1 text-2xl font-extrabold text-foreground tabular-nums">{num(data.week.withAudio)} <span className="text-base font-semibold text-muted-foreground">of {num(data.week.total)}</span></div>
              <Bar value={data.week.withAudio} max={data.week.total} />
              <div className="mt-1 text-xs text-muted-foreground">{num(data.week.total - data.week.withAudio)} stories still use the free reader</div>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Characters used this month</div>
              <div className="mt-1 text-2xl font-extrabold text-foreground tabular-nums">{num(data.month.used)} <span className="text-base font-semibold text-muted-foreground">of {num(data.month.limit)}</span></div>
              <Bar value={data.month.used} max={data.month.limit} />
              <div className="mt-1 text-xs text-muted-foreground">Room for about {fits} more {fits === 1 ? "story" : "stories"} this month</div>
            </div>
            <div className="rounded-lg border border-border bg-card p-4">
              <div className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">Waiting in queue</div>
              <div className="mt-1 text-2xl font-extrabold text-foreground tabular-nums">{num(data.queue.length)}</div>
              <div className="mt-2 text-xs text-muted-foreground">Queued stories go first and may use the month's remaining characters right away. Three start every hour.</div>
            </div>
          </div>

          <section className="space-y-3">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:flex sm:justify-between">
              <h2 className="min-w-0 text-lg font-bold text-foreground">Queue</h2>
              <div className="flex shrink-0 flex-wrap justify-end gap-2">
                <Button size="sm" disabled={!audioOn || busy !== null || data.queue.length === 0} onClick={() => add("run", { mode: "run" })}>
                  {busy === "run" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Play className="h-3.5 w-3.5" />} Record next 3 now
                </Button>
                <Button size="sm" variant="outline" disabled={busy !== null || data.queue.length === 0} onClick={() => remove("clear", { all: true })}>Clear queue</Button>
              </div>
            </div>
            {table(data.queue, { empty: "The queue is empty. Add stories from the lists below." })}
          </section>

          <section className="space-y-3">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:flex sm:justify-between">
              <h2 className="flex min-w-0 items-center gap-2 text-lg font-bold text-foreground"><TrendingUp className="h-5 w-5 shrink-0" /> <span className="truncate">Top 20 most visited</span></h2>
              <Button size="sm" variant="outline" className="shrink-0" disabled={busy !== null} onClick={() => add("top", { mode: "top" })}>
                {busy === "top" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Queue all without audio
              </Button>
            </div>
            {table(data.top, { views: true, empty: "No published stories yet." })}
          </section>

          <section className="space-y-3">
            <div className="grid grid-cols-[minmax(0,1fr)_auto] items-end gap-3 sm:flex sm:justify-between">
              <h2 className="min-w-0 truncate text-lg font-bold text-foreground">Newest this week without audio</h2>
              <Button size="sm" variant="outline" className="shrink-0" disabled={busy !== null || data.next.length === 0} onClick={() => add("next", { mode: "next" })}>
                {busy === "next" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Plus className="h-3.5 w-3.5" />} Queue next 5
              </Button>
            </div>
            {table(data.next, { empty: "Every story from the last 7 days has audio." })}
          </section>
        </>
      )}
    </div>
  );
};

export default AdminStoryAudio;
