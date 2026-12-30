import { useEffect, useState } from "react";
import { WifiOff } from "lucide-react";

const bar = "animate-pulse rounded-sm bg-muted";

/** After 15s of loading, a fixed bottom bar with a steady Retry button (fixed so pulsing placeholders can't move it). */
export function SlowLoadNotice() {
  const admin = typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
  const [slow, setSlow] = useState(false);
  useEffect(() => { const t = window.setTimeout(() => setSlow(true), 15000); return () => window.clearTimeout(t); }, []);
  if (!slow) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-[70] flex flex-wrap items-center justify-center gap-3 border-t border-border bg-card p-4 text-sm text-foreground shadow-lg">
      <span>{admin ? "This is taking longer than usual. Check your connection." : "लोड हुन धेरै समय लाग्यो। इन्टरनेट जडान जाँच्नुहोस्।"}</span>
      <button type="button" onClick={() => window.location.reload()} className="min-h-11 min-w-[120px] rounded-md bg-accent px-4 py-2 font-semibold text-accent-foreground">{admin ? "Retry" : "फेरि प्रयास गर्नुहोस्"}</button>
    </div>
  );
}

/** Newsroom content-area placeholder; sidebar and top bar stay mounted around it. */
export function AdminContentSkeleton() {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      <div className={`${bar} h-8 w-1/3`} />
      <div className={`${bar} h-64 w-full rounded-lg`} />
      <SlowLoadNotice />
    </div>
  );
}

/** Route-switch placeholder shaped like a news page so the screen never flashes blank. */
export function PageSkeleton() {
  const admin = typeof window !== "undefined" && window.location.pathname.startsWith("/admin");
  return (
    <div role="status" aria-label={admin ? "Loading" : "लोड हुँदैछ"} className="min-h-[100svh]">
      {!admin && <div className="h-14 border-b border-border bg-card sm:h-16" />}
      <div className="container mx-auto space-y-6 px-4 py-6">
        <SlowLoadNotice />
        <div className={`${bar} h-8 w-2/3 max-w-xl`} />
        <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
          <div className="space-y-3">
            <div className={`${bar} aspect-video w-full rounded-lg`} />
            <div className={`${bar} h-5 w-11/12`} />
            <div className={`${bar} h-5 w-3/4`} />
          </div>
          <div className="space-y-4">
            {[0, 1, 2].map((i) => (
              <div key={i} className="flex gap-3">
                <div className={`${bar} h-16 w-24 shrink-0 rounded-md`} />
                <div className="flex-1 space-y-2"><div className={`${bar} h-4 w-full`} /><div className={`${bar} h-4 w-2/3`} /></div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/** Pulsing rows for newsroom tables while data loads. */
export function TableRowsSkeleton({ cols, rows = 5 }: { cols: number; rows?: number | undefined }) {
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <tr key={r} aria-hidden="true">
          {Array.from({ length: cols }, (_, c) => (
            <td key={c} className="px-3 py-3"><div className={`${bar} h-4 ${c === 1 ? "w-48" : "w-16"}`} /></td>
          ))}
        </tr>
      ))}
    </>
  );
}

/** Small notice when the device loses its connection; already-loaded pages keep working. */
export function OfflineBanner() {
  // Start "online" so server and browser markup match, then read the device's real status.
  const [offline, setOffline] = useState(false);
  useEffect(() => {
    setOffline(!navigator.onLine);
    const on = () => setOffline(false);
    const off = () => setOffline(true);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);
  if (!offline) return null;
  return (
    <div role="status" className="fixed inset-x-0 bottom-0 z-[60] flex items-center justify-center gap-2 bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
      <WifiOff className="h-4 w-4" /> इन्टरनेट जडान छैन — जडान फर्किएपछि नयाँ समाचार आफैं आउनेछ।
    </div>
  );
}

/** Homepage placeholder shaped like the real lead story, latest row and category blocks. */
export function HomeSkeleton() {
  return (
    <div role="status" aria-label="समाचार लोड हुँदैछ" className="space-y-10">
      <div className="mx-auto max-w-4xl space-y-3 text-center">
        <div className={`${bar} mx-auto h-9 w-11/12`} />
        <div className={`${bar} mx-auto h-9 w-2/3`} />
      </div>
      <div className="mx-auto max-w-2xl space-y-2"><div className={`${bar} mx-auto h-4 w-full`} /><div className={`${bar} mx-auto h-4 w-4/5`} /></div>
      <div className="flex justify-center gap-3"><div className={`${bar} h-8 w-8 rounded-full`} /><div className={`${bar} h-4 w-40 self-center`} /></div>
      <div className={`${bar} aspect-[16/9] w-full rounded-lg sm:aspect-[21/9]`} />
      <div className="grid gap-6 md:grid-cols-2">{[0, 1].map((i) => <CardSkeleton key={i} tall />)}</div>
      <div className={`${bar} h-7 w-32`} />
      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((i) => <CardSkeleton key={i} />)}
      </div>
      {[0, 1].map((s) => (
        <div key={s} className="space-y-5">
          <div className={`${bar} h-7 w-40`} />
          <div className="grid gap-6 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)]">
            <CardSkeleton tall />
            <div className="space-y-4">{[0, 1, 2].map((i) => <RowSkeleton key={i} />)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

/** Story page placeholder: label, headline, meta, photo and paragraphs, with the side list. */
export function ArticleSkeleton() {
  return (
    <div role="status" aria-label="समाचार लोड हुँदैछ" className="min-h-[100svh] space-y-5">
      <div className={`${bar} h-5 w-24`} />
      <div className="space-y-3"><div className={`${bar} h-10 w-full`} /><div className={`${bar} h-10 w-3/4`} /></div>
      <div className="flex gap-3"><div className={`${bar} h-10 w-10 rounded-full`} /><div className="space-y-2"><div className={`${bar} h-4 w-32`} /><div className={`${bar} h-3 w-24`} /></div></div>
      <div className={`${bar} aspect-[16/9] w-full rounded-lg`} />
      <div className="space-y-3">{[100, 95, 98, 80, 92, 60].map((w, i) => <div key={i} className={`${bar} h-4`} style={{ width: `${w}%` }} />)}</div>
    </div>
  );
}

/** Grid placeholder for category, latest and search lists. */
export function CardGridSkeleton({ count = 6 }: { count?: number | undefined }) {
  return (
    <div role="status" aria-label="समाचार लोड हुँदैछ" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: count }, (_, i) => <CardSkeleton key={i} />)}
    </div>
  );
}

function CardSkeleton({ tall = false }: { tall?: boolean | undefined }) {
  return (
    <div className="space-y-3" aria-hidden="true">
      <div className={`${bar} ${tall ? "aspect-[16/9]" : "aspect-[16/10]"} w-full rounded-lg`} />
      <div className={`${bar} h-5 w-11/12`} />
      <div className={`${bar} h-5 w-2/3`} />
      <div className={`${bar} h-3 w-24`} />
    </div>
  );
}

function RowSkeleton() {
  return (
    <div className="flex gap-3" aria-hidden="true">
      <div className={`${bar} h-16 w-24 shrink-0 rounded-md`} />
      <div className="flex-1 space-y-2"><div className={`${bar} h-4 w-full`} /><div className={`${bar} h-4 w-2/3`} /></div>
    </div>
  );
}
