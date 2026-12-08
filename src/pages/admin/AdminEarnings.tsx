import { adminNumber } from "@/lib/adminLanguage";
import { useEffect, useMemo, useState } from "react";
import { BarChart3, Coins, Loader2, MousePointerClick, Eye, Save } from "lucide-react";
import { toast } from "sonner";
import { AD_SLOTS, SLOT_LABEL } from "@/hooks/useAds";
import { dailySeries, estimateRevenue, summarize, useAdEvents } from "@/hooks/useAdStats";
import { adsenseSlotKey, useSaveSettings, useSiteSettings } from "@/hooks/useSettings";
import AdSenseConnect from "./AdSenseConnect";


const RANGES = [
  { days: 7, label: "7 Days" },
  { days: 30, label: "30 Days" },
  { days: 90, label: "90 Days" },
];

const field =
  "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:border-accent";

const AdminEarnings = () => {
  const [days, setDays] = useState(30);
  const { data: rows = [], isLoading } = useAdEvents(days);
  const { data: settings = {} } = useSiteSettings();
  const saveSettings = useSaveSettings();
  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    setForm({
      adsense_client: settings["adsense_client"] ?? "",
      adsense_enabled: settings["adsense_enabled"] ?? "false",
      rate_cpm: settings["rate_cpm"] ?? "120",
      rate_cpc: settings["rate_cpc"] ?? "8",
      currency: settings["currency"] ?? "रु",
      ...Object.fromEntries(
        AD_SLOTS.map((s) => [adsenseSlotKey(s.key), settings[adsenseSlotKey(s.key)] ?? ""]),
      ),
    });
  }, [settings]);

  const stats = useMemo(() => summarize(rows), [rows]);
  const series = useMemo(() => dailySeries(rows, Math.min(days, 14)), [rows, days]);
  const cpm = Number(form["rate_cpm"]) || 0;
  const cpc = Number(form["rate_cpc"]) || 0;
  const cur = form["currency"] || "रु";
  const revenue = estimateRevenue(stats.impressions, stats.clicks, cpm, cpc);
  const ctr = stats.impressions ? (stats.clicks / stats.impressions) * 100 : 0;
  const maxDay = Math.max(1, ...series.map((d) => d.impressions));

  const kpis = [
    { label: "Ad Impressions", value: adminNumber(stats.impressions), icon: Eye },
    { label: "Clicks", value: adminNumber(stats.clicks), icon: MousePointerClick },
    { label: "Click-through Rate", value: `${adminNumber(ctr.toFixed(2))}%`, icon: BarChart3 },
    {
      label: "Estimated Earnings",
      value: `${cur} ${adminNumber(Math.round(revenue).toLocaleString("en-US"))}`,
      icon: Coins,
      highlight: true,
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center gap-2">
        {RANGES.map((r) => (
          <button
            key={r.days}
            onClick={() => setDays(r.days)}
            className={`px-4 py-2 rounded-lg text-sm font-semibold border transition-colors ${
              days === r.days
                ? "bg-accent text-accent-foreground border-accent"
                : "border-border text-muted-foreground hover:text-accent hover:border-accent"
            }`}
          >
            {r.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-4">
        {kpis.map((k) => (
          <div
            key={k.label}
            className={`rounded-xl border p-4 sm:p-5 ${
              k.highlight ? "border-accent bg-accent/5" : "border-border bg-card"
            }`}
          >
            <k.icon className={`w-5 h-5 ${k.highlight ? "text-accent" : "text-muted-foreground"}`} />
            <p className="mt-3 text-xl sm:text-2xl font-extrabold text-foreground">{k.value}</p>
            <p className="mt-0.5 text-xs text-muted-foreground">{k.label}</p>
          </div>
        ))}
      </div>

      <section className="rounded-xl border border-border bg-card p-4 sm:p-6">
        <h2 className="ok-section-title text-foreground">Daily Ad Performance</h2>
        {isLoading ? (
          <div className="grid place-items-center py-12">
            <Loader2 className="w-5 h-5 animate-spin text-accent" />
          </div>
        ) : (
          <div className="mt-5 flex items-end gap-1.5 h-40">
            {series.map((d) => (
              <div key={d.day} className="flex-1 flex flex-col items-center gap-1" title={`${d.day}: ${d.impressions}`}>
                <div
                  className="w-full rounded-t bg-accent/80"
                  style={{ height: `${(d.impressions / maxDay) * 100}%`, minHeight: 2 }}
                />
                <span className="text-[9px] text-muted-foreground">{d.day.slice(8)}</span>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="rounded-xl border border-border bg-card overflow-hidden">
        <h2 className="px-4 sm:px-6 py-3 ok-section-title text-foreground border-b border-border">
          Earnings by Placement
        </h2>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-secondary/60 text-muted-foreground">
              <tr>
                <th className="text-left px-4 py-2.5 font-semibold">Ad Placement</th>
                <th className="text-right px-4 py-2.5 font-semibold">Impressions</th>
                <th className="text-right px-4 py-2.5 font-semibold">Clicks</th>
                <th className="text-right px-4 py-2.5 font-semibold">Estimated Earnings</th>
              </tr>
            </thead>
            <tbody>
              {stats.bySlot.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-muted-foreground">
                    No ad activity recorded yet.
                  </td>
                </tr>
              )}
              {stats.bySlot.map((s) => (
                <tr key={s.slot} className="border-t border-border">
                  <td className="px-4 py-2.5 text-foreground">{SLOT_LABEL[s.slot] ?? s.slot}</td>
                  <td className="px-4 py-2.5 text-right">{adminNumber(s.impressions)}</td>
                  <td className="px-4 py-2.5 text-right">{adminNumber(s.clicks)}</td>
                  <td className="px-4 py-2.5 text-right font-semibold text-foreground">
                    {cur} {adminNumber(Math.round(estimateRevenue(s.impressions, s.clicks, cpm, cpc)))}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <AdSenseConnect settings={settings} />

      <section className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-5">
        <div>
          <h2 className="ok-section-title text-foreground">Google AdSense — Manual Setup</h2>
          <p className="mt-1 text-xs text-muted-foreground">
            AdSense appears in placements without a custom banner.
          </p>
        </div>

        <div className="grid sm:grid-cols-2 gap-4">
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-foreground">Publisher ID</label>
            <input
              className={field}
              placeholder="ca-pub-XXXXXXXXXXXXXXXX"
              value={form["adsense_client"] ?? ""}
              onChange={(e) => setForm({ ...form, adsense_client: e.target.value })}
            />
          </div>
          <div className="flex items-end">
            <label className="inline-flex items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                className="accent-[hsl(var(--accent))]"
                checked={form["adsense_enabled"] === "true"}
                onChange={(e) => setForm({ ...form, adsense_enabled: String(e.target.checked) })}
              />
              Enable AdSense
            </label>
          </div>
        </div>

        <div className="grid sm:grid-cols-2 xl:grid-cols-3 gap-4">
          {AD_SLOTS.map((s) => (
            <div key={s.key}>
              <label className="block mb-1.5 text-xs font-semibold text-foreground">{s.label}</label>
              <input
                className={field}
                placeholder="Ad unit ID"
                value={form[adsenseSlotKey(s.key)] ?? ""}
                onChange={(e) => setForm({ ...form, [adsenseSlotKey(s.key)]: e.target.value })}
              />
            </div>
          ))}
        </div>

        <div className="grid sm:grid-cols-3 gap-4 border-t border-border pt-5">
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-foreground">Rate per 1,000 Impressions</label>
            <input
              type="number"
              className={field}
              value={form["rate_cpm"] ?? ""}
              onChange={(e) => setForm({ ...form, rate_cpm: e.target.value })}
            />
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-foreground">Rate per Click</label>
            <input
              type="number"
              className={field}
              value={form["rate_cpc"] ?? ""}
              onChange={(e) => setForm({ ...form, rate_cpc: e.target.value })}
            />
          </div>
          <div>
            <label className="block mb-1.5 text-sm font-semibold text-foreground">Currency</label>
            <input
              className={field}
              value={form["currency"] ?? ""}
              onChange={(e) => setForm({ ...form, currency: e.target.value })}
            />
          </div>
        </div>

        <button
          onClick={() =>
            saveSettings.mutate(form, {
              onSuccess: () => toast.success("Settings saved."),
              onError: (e) => toast.error((e as Error).message),
            })
          }
          disabled={saveSettings.isPending}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-accent-foreground font-bold hover:bg-accent/90 disabled:opacity-60"
        >
          {saveSettings.isPending ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
          Save Changes
        </button>

        <p className="text-xs text-muted-foreground">
          Earnings are estimates based on measured activity and your configured rates. Actual AdSense earnings are not connected.
        </p>
      </section>
    </div>
  );
};

export default AdminEarnings;
