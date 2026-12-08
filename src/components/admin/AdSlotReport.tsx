import { Button } from "@/components/ui/button";
import { adminNumber } from "@/lib/adminLanguage";
import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Download, Loader2, Monitor, Smartphone, Tablet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";

import { adStatus, AD_STATUS_LABEL, runPeriod, type Ad } from "@/lib/adReport";

type Ev = { ad_id: string | null; kind: string; device: string; created_at: string };

const RANGES = [
  { days: 7, label: "7 Days" },
  { days: 30, label: "30 Days" },
  { days: 90, label: "90 Days" },
  { days: 0, label: "All" },
];

const fmtDate = (d: Date) => d.toLocaleDateString("en-GB", { year: "numeric", month: "short", day: "numeric" });
const n = (v: number) => adminNumber(v.toLocaleString("en-IN"));
const pct = (a: number, b: number) => (b ? ((a / b) * 100).toFixed(2) : "0.00");

const AdSlotReport = ({ slot, label, ads, open, onOpenChange, inline = false }: { slot: string; label: string; ads: Ad[]; open: boolean; onOpenChange: (v: boolean) => void; inline?: boolean | undefined }) => {
  const [days, setDays] = useState(30);
  const { data: events = [], isLoading, error } = useQuery({
    queryKey: ["ad-slot-report", slot, days],
    enabled: open,
    queryFn: async () => {
      const events: Ev[] = [];
      for (let offset = 0; ; offset += 1000) {
        let q = supabase.from("ad_events").select("ad_id,kind,device,created_at").eq("slot", slot).order("created_at", { ascending: false }).order("id").range(offset, offset + 999);
        if (days) q = q.gte("created_at", new Date(Date.now() - days * 86400000).toISOString());
        const { data, error } = await q;
        if (error) throw error;
        events.push(...(data ?? []));
        if (!data || data.length < 1000) break;
      }
      return events;
    },
  });

  const rows = useMemo(() => {
    const now = new Date();
    return ads
      .map((ad) => {
        const ev = events.filter((e) => e.ad_id === ad.id);
        const views = ev.filter((e) => e.kind === "impression").length;
        const clicks = ev.filter((e) => e.kind === "click").length;
        const dev = { mobile: 0, tablet: 0, desktop: 0 } as Record<string, number>;
        ev.forEach((e) => { if (e.kind === "impression") dev[e.device] = (dev[e.device] ?? 0) + 1; });
        return { ad, status: adStatus(ad, now), period: runPeriod(ad, now), views, clicks, dev };
      })
      .sort((a, b) => (a.status === "active" ? 0 : 1) - (b.status === "active" ? 0 : 1) || +new Date(b.ad.created_at) - +new Date(a.ad.created_at));
  }, [ads, events]);

  const total = rows.reduce((t, r) => ({ v: t.v + r.views, c: t.c + r.clicks, m: t.m + (r.dev["mobile"] ?? 0), tb: t.tb + (r.dev["tablet"] ?? 0), d: t.d + (r.dev["desktop"] ?? 0) }), { v: 0, c: 0, m: 0, tb: 0, d: 0 });

  const daily = useMemo(() => {
    const span = days || 30;
    const map = new Map<string, number>();
    events.forEach((e) => e.kind === "impression" && map.set(e.created_at.slice(0, 10), (map.get(e.created_at.slice(0, 10)) ?? 0) + 1));
    return Array.from({ length: span }, (_, i) => {
      const d = new Date(Date.now() - (span - 1 - i) * 86400000).toISOString().slice(0, 10);
      return { d, v: map.get(d) ?? 0 };
    });
  }, [events, days]);
  const max = Math.max(1, ...daily.map((x) => x.v));

  const exportCsv = () => {
    const head = ["Ad", "Status", "Start", "End", "Days", "Views", "Clicks", "CTR %", "Mobile", "Tablet", "Desktop"];
    const lines = rows.map((r) => [r.ad.name, r.status, r.period.start.toISOString().slice(0, 10), r.period.end.toISOString().slice(0, 10), r.period.days, r.views, r.clicks, pct(r.clicks, r.views), r.dev["mobile"], r.dev["tablet"], r.dev["desktop"]]);
    const csv = [head, ...lines].map((l) => l.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(",")).join("\n");
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8" }));
    a.download = `ad-report-${slot}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const content = <div className="space-y-5">
        <h2 className="text-lg font-bold">{label} — History & Reports</h2>
        {error && <p role="alert" className="text-destructive">Statistics could not be loaded. Try again.</p>}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex gap-1 rounded-lg bg-secondary p-1">
            {RANGES.map((r) => (
              <Button variant="ghost" key={r.days} onClick={() => setDays(r.days)}
                className={`rounded-md px-3 py-1.5 text-xs font-semibold ${days === r.days ? "bg-card text-accent shadow-xs" : "text-muted-foreground"}`}>{r.label}</Button>
            ))}
          </div>
          <Button onClick={exportCsv} disabled={isLoading || !rows.length} className="inline-flex items-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:bg-secondary disabled:opacity-40">
            <Download className="h-4 w-4" /> Export CSV
          </Button>
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {[
            { k: "Total Impressions", v: n(total.v) },
            { k: "Total Clicks", v: n(total.c) },
            { k: "CTR", v: `${adminNumber(pct(total.c, total.v))}%` },
            { k: "Ad Count", v: n(rows.length) },
          ].map((s) => (
            <div key={s.k} className="border-b border-border p-3">
              <p className="text-xs text-muted-foreground">{s.k}</p>
              <p className="mt-1 text-xl font-extrabold text-foreground">{s.v}</p>
            </div>
          ))}
        </div>

        <div className="grid gap-3 lg:grid-cols-[1fr_260px]">
          <div className="border-b border-border p-3">
            <p className="mb-2 text-xs font-semibold text-muted-foreground">Daily Impressions</p>
            <div className="flex h-28 items-end gap-0.5">
              {daily.map((x) => (
                <div key={x.d} title={`${x.d}: ${x.v}`} className="flex-1 rounded-t bg-accent/70" style={{ height: `${Math.max(2, (x.v / max) * 100)}%` }} />
              ))}
            </div>
          </div>
          <div className="space-y-2 border-b border-border p-3">
            <p className="text-xs font-semibold text-muted-foreground">Impressions by Device</p>
            {[
              { k: "Mobile", v: total.m, I: Smartphone },
              { k: "Tablet", v: total.tb, I: Tablet },
              { k: "Desktop", v: total.d, I: Monitor },
            ].map(({ k, v, I }) => (
              <div key={k}>
                <div className="flex items-center justify-between text-sm"><span className="flex items-center gap-1.5"><I className="h-3.5 w-3.5" />{k}</span><span className="font-semibold">{adminNumber(pct(v, total.v))}%</span></div>
                <div className="mt-1 h-1.5 rounded-full bg-secondary"><div className="h-full rounded-full bg-accent" style={{ width: `${total.v ? (v / total.v) * 100 : 0}%` }} /></div>
              </div>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto rounded-lg border border-border">
          {isLoading ? <div className="grid place-items-center p-8"><Loader2 className="h-5 w-5 animate-spin text-accent" /></div> : (
            <table className="w-full min-w-[760px] text-sm">
              <thead className="bg-secondary/60 text-left text-xs text-muted-foreground">
                <tr>
                  <th className="px-3 py-2">Ads</th><th className="px-3 py-2">Status</th><th className="px-3 py-2">Run Period</th>
                  <th className="px-3 py-2 text-right">Days</th><th className="px-3 py-2 text-right">Impressions</th><th className="px-3 py-2 text-right">Clicks</th>
                  <th className="px-3 py-2 text-right">CTR</th><th className="px-3 py-2 text-right">Mobile / Desktop</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {rows.map((r) => (
                  <tr key={r.ad.id} className={r.status === "active" ? "" : "text-muted-foreground"}>
                    <td className="px-3 py-2.5">
                      <div className="flex items-center gap-2">
                        {r.ad.image_url ? <img src={r.ad.image_url} alt="" className="h-8 w-12 shrink-0 rounded-sm object-cover" /> : <span className="h-8 w-12 shrink-0 rounded-sm bg-secondary" />}
                        <span className="font-semibold text-foreground">{r.ad.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5"><span className={`rounded-sm px-2 py-0.5 text-xs font-bold ${r.status === "active" ? "bg-accent/15 text-accent" : "bg-secondary"}`}>{AD_STATUS_LABEL[r.status]}</span></td>
                    <td className="whitespace-nowrap px-3 py-2.5">{fmtDate(r.period.start)} – {r.period.ongoing ? "Present" : fmtDate(r.period.end)}</td>
                    <td className="px-3 py-2.5 text-right">{n(r.period.days)}</td>
                    <td className="px-3 py-2.5 text-right font-semibold">{n(r.views)}</td>
                    <td className="px-3 py-2.5 text-right">{n(r.clicks)}</td>
                    <td className="px-3 py-2.5 text-right">{adminNumber(pct(r.clicks, r.views))}%</td>
                    <td className="px-3 py-2.5 text-right">{n((r.dev["mobile"] ?? 0) + (r.dev["tablet"] ?? 0))} / {n(r.dev["desktop"] ?? 0)}</td>
                  </tr>
                ))}
                {!rows.length && <tr><td colSpan={8} className="p-6 text-center text-muted-foreground">No ads have run in this placement yet.</td></tr>}
              </tbody>
            </table>
          )}
        </div>
        <p className="text-xs text-muted-foreground">Website-tracked impressions and clicks only; these are not AdSense earnings or unique-reader counts.</p>
    </div>;
  if (inline) return <section className="border-t border-border py-6">{content}</section>;
  return <Dialog open={open} onOpenChange={onOpenChange}><DialogContent className="max-h-[92vh] max-w-5xl overflow-y-auto"><DialogHeader><DialogTitle>{label}</DialogTitle><DialogDescription>Website-tracked advertising activity.</DialogDescription></DialogHeader>{content}</DialogContent></Dialog>;
};

export default AdSlotReport;
