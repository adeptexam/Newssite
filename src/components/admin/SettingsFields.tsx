import type { ReactNode } from "react";
import { Loader2, Upload } from "lucide-react";

export const settingsField = "w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:border-accent focus:ring-2 focus:ring-accent/20 disabled:opacity-50";

export const Field = ({ label, hint, children }: { label: string; hint?: string | undefined; children: ReactNode }) => (
  <label className="block space-y-1.5">
    <span className="text-sm font-semibold text-foreground">{label}</span>
    {children}
    {hint && <span className="block text-xs text-muted-foreground">{hint}</span>}
  </label>
);

export const Switch = ({ on, onChange, label, disabled }: { on: boolean; onChange: (v: boolean) => void; label: string; disabled?: boolean | undefined }) => (
  <button type="button" role="switch" aria-checked={on} aria-label={label} disabled={disabled} onClick={() => onChange(!on)}
    className={`relative h-7 w-12 shrink-0 rounded-full transition-colors disabled:opacity-50 ${on ? "bg-accent" : "bg-muted-foreground/40"}`}>
    <span className={`absolute left-1 top-1 h-5 w-5 rounded-full bg-background shadow-sm transition-transform ${on ? "translate-x-5" : ""}`} />
  </button>
);

/** One replaceable site image (logo, favicon, share image). */
export const ImageSetting = ({ label, hint, src, custom, busy, onFile, onReset }: { label: string; hint: string; src: string | undefined; custom: boolean; busy: boolean; onFile: (file?: File) => void; onReset: () => void }) => (
  <div className="rounded-lg border border-border p-4">
    <p className="text-sm font-semibold text-foreground">{label}</p>
    <p className="text-xs text-muted-foreground">{hint}</p>
    <div className="mt-3 h-32 overflow-hidden rounded-md bg-secondary"><img src={src} alt="" className="h-full w-full object-contain p-3" /></div>
    <div className="mt-3 flex gap-2">
      <label className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-lg border border-border px-3 py-2 text-sm font-semibold hover:bg-secondary">
        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />} Replace
        <input type="file" accept="image/*" aria-label={`Replace ${label}`} className="sr-only" onChange={(e) => onFile(e.target.files?.[0])} />
      </label>
      {custom && <button type="button" onClick={onReset} className="rounded-lg px-3 py-2 text-sm text-muted-foreground hover:bg-secondary">Restore Default</button>}
    </div>
  </div>
);
