import { adminNumber } from "@/lib/adminLanguage";
import { useMemo, useState } from "react";
import {
  BarChart3, CalendarRange, Clock, Eye, MousePointerClick, ScrollText,
} from "lucide-react";
import { useReadStats } from "@/hooks/useReadAnalytics";
import { useAuth } from "@/hooks/useAuth";
import { useAdminPosts } from "@/hooks/useNews";
import ContentInsights from "@/components/admin/ContentInsights";
import { DAY, customRange, presetRange, type DateRange } from "@/lib/analyticsRange";
import { Button } from "@/components/ui/button";


const RANGES = [
  { days: 1, label: "Last 24 Hours" },
  { days: 7, label: "Last 7 Days" },
  { days: 30, label: "Last 30 Days" },
  { days: 365, label: "Last 365 Days" },
];

function durationNp(sec: number): string {
  const rounded = Math.round(sec);
  if (rounded < 60) return `${adminNumber(rounded)} seconds`;
  const m = Math.floor(rounded / 60);
  const s = rounded % 60;
  return `${adminNumber(m)} min ${adminNumber(s)} sec`;
}

const Kpi = ({ icon: Icon, label, value, hint }: {
  icon: typeof Eye; label: string; value: string; hint?: string | undefined;
}) => (
  <div className="ok-surface p-4">
    <div className="flex items-center gap-2 text-muted-foreground">
      <Icon className="w-4 h-4 text-accent" />
      <span className="text-[11px] font-bold uppercase tracking-wider">{label}</span>
    </div>
    <p className="mt-2 text-2xl font-extrabold text-foreground">{value}</p>
    {hint && <p className="text-[11px] text-muted-foreground mt-0.5">{hint}</p>}
  </div>
);

const Bar = ({ pct, tone = "bg-accent" }: { pct: number; tone?: string | undefined }) => (
  <div className="h-1.5 w-full rounded-full bg-secondary overflow-hidden">
    <div className={`h-full rounded-full ${tone}`} style={{ width: `${Math.min(100, pct)}%` }} />
  </div>
);

const AdminAnalytics = () => {
  const [days, setDays] = useState<number | "custom">(30);
  const today = new Date().toISOString().slice(0, 10);
  const [cFrom, setCFrom] = useState(new Date(Date.now() - 30 * DAY).toISOString().slice(0, 10));
  const [cTo, setCTo] = useState(today);
  const custom = customRange(cFrom, cTo);
  const range: DateRange = useMemo(
    () => (days === "custom" ? custom ?? presetRange(30) : presetRange(days)),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [days, cFrom, cTo],
  );
  const { data: allStats = [], isPending, isError, refetch } = useReadStats(range);
  const { isAdmin, user } = useAuth();
  const { data: myPosts = [] } = useAdminPosts();
  // Editors and reporters see analytics for their own posts only.
  const stats = useMemo(() => {
    if (isAdmin) return allStats;
    const own = new Set(myPosts.filter((p) => p.author_id === user?.id).map((p) => p.id));
    return allStats.filter((r) => own.has(r.post_id));
  }, [allStats, isAdmin, myPosts, user?.id]);

  const totals = useMemo(() => {
    const readers = stats.reduce((s, r) => s + r.readers, 0);
    const seconds = stats.reduce((s, r) => s + r.total_seconds, 0);
    const finished = stats.reduce((s, r) => s + r.depth_100, 0);
    const comments = stats.reduce((s, r) => s + r.reached_comments, 0);
    return {
      readers,
      avg: readers ? seconds / readers : 0,
      finishRate: readers ? (finished / readers) * 100 : 0,
      commentRate: readers ? (comments / readers) * 100 : 0,
    };
  }, [stats]);

  const filterClass = "px-3 py-1.5 text-xs font-bold";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-extrabold text-foreground flex items-center gap-2">
            <BarChart3 className="w-5 h-5 text-accent" /> Analytics
          </h1>
          <p className="text-sm text-muted-foreground">What readers read: trending stories, popular categories and topics, and author output.</p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex flex-wrap gap-1.5">
            {RANGES.map((r) => (
              <Button size="sm" variant={days === r.days ? "default" : "secondary"} key={r.days} onClick={() => setDays(r.days)} className={filterClass}>{r.label}</Button>
            ))}
            <Button size="sm" variant={days === "custom" ? "default" : "secondary"} onClick={() => setDays("custom")} className={`${filterClass} inline-flex items-center gap-1`}>
              <CalendarRange className="w-3.5 h-3.5" /> Custom Range
            </Button>
          </div>
          {days === "custom" && (
            <div className="flex flex-wrap items-center gap-2 text-xs">
              <label className="flex items-center gap-1 text-muted-foreground">From
                <input type="date" value={cFrom} max={cTo || today} onChange={(e) => setCFrom(e.target.value)}
                  className="rounded-md border border-border bg-background px-2 py-1 text-foreground" />
              </label>
              <label className="flex items-center gap-1 text-muted-foreground">To
                <input type="date" value={cTo} min={cFrom} max={today} onChange={(e) => setCTo(e.target.value)}
                  className="rounded-md border border-border bg-background px-2 py-1 text-foreground" />
              </label>
              {!custom && <span className="text-destructive">Choose a valid date range</span>}
            </div>
          )}
        </div>
      </div>

      {isError && <div role="alert" className="flex items-center gap-3 text-sm text-destructive">Reader analytics could not load.<Button size="sm" variant="outline" onClick={() => refetch()}>Retry</Button></div>}
      <div aria-busy={isPending} className="grid gap-4 grid-cols-2 xl:grid-cols-4">
        <Kpi icon={Eye} label="Total Readers" value={adminNumber(totals.readers)} hint="Readers who opened a post" />
        <Kpi icon={Clock} label="Average Time" value={durationNp(totals.avg)} hint="Per reader" />
        <Kpi icon={ScrollText} label="Completed Reads" value={`${adminNumber(totals.finishRate.toFixed(0))}%`} hint="Scrolled to the end" />
        <Kpi icon={MousePointerClick} label="Reached Comments" value={`${adminNumber(totals.commentRate.toFixed(0))}%`} hint="Reached the comments section" />
      </div>


      <ContentInsights range={range} />
    </div>
  );
};

export default AdminAnalytics;
