import { useState } from "react";
import { CheckCircle2, Link2, Loader2, PlugZap, RefreshCw, Unlink, AlertTriangle } from "lucide-react";
import { toast } from "sonner";
import { useSaveSettings, type SettingsMap } from "@/hooks/useSettings";

/**
 * Google AdSense account connection.
 *
 * The flow is built and testable, but kept switched off until a real Google
 * AdSense OAuth app is available. Turning on "Connection feature" runs the flow in
 * test mode so the whole journey can be verified without spending anything.
 */
const AdSenseConnect = ({ settings }: { settings: SettingsMap }) => {
  const save = useSaveSettings();
  const [busy, setBusy] = useState<"connect" | "sync" | null>(null);

  const featureOn = settings["adsense_connect_enabled"] === "true";
  const connected = settings["adsense_connected"] === "true";
  const account = settings["adsense_account_id"] ?? "";
  const syncedAt = settings["adsense_synced_at"] ?? "";

  const persist = (values: SettingsMap, message: string) =>
    save.mutate(values, {
      onSuccess: () => toast.success(message),
      onError: (e) => toast.error((e as Error).message),
    });

  const connect = async () => {
    setBusy("connect");
    // Placeholder for the Google OAuth handshake — runs in test mode for now.
    await new Promise((r) => setTimeout(r, 900));
    setBusy(null);
    persist(
      {
        adsense_connected: "true",
        adsense_account_id: account || "pub-TEST-0000000000000000",
        adsense_synced_at: new Date().toISOString(),
      },
      "Test connection successful.",
    );
  };

  const sync = async () => {
    setBusy("sync");
    await new Promise((r) => setTimeout(r, 700));
    setBusy(null);
    persist({ adsense_synced_at: new Date().toISOString() }, "Test earnings data refreshed.");
  };

  const disconnect = () =>
    persist(
      { adsense_connected: "false", adsense_account_id: "", adsense_synced_at: "" },
      "Disconnected.",
    );

  return (
    <section className="rounded-xl border border-border bg-card p-4 sm:p-6 space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h2 className="ok-section-title text-foreground inline-flex items-center gap-2">
            <PlugZap className="w-5 h-5 text-accent" /> AdSense Account Connection
          </h2>
          <p className="mt-1 text-xs text-muted-foreground max-w-xl">
            Direct account connection is currently disabled. This is a test interface only, not a live AdSense connection.
          </p>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-[11px] font-bold ${
            connected
              ? "bg-accent/15 text-accent"
              : featureOn
                ? "bg-secondary text-muted-foreground"
                : "bg-muted text-muted-foreground"
          }`}
        >
          {connected ? "Connected" : featureOn ? "Not connected" : "Disabled"}
        </span>
      </div>

      <label className="flex items-start gap-2.5 rounded-lg border border-border bg-secondary/50 p-3.5 text-sm text-foreground">
        <input
          type="checkbox"
          className="mt-0.5 accent-[hsl(var(--accent))]"
          checked={featureOn}
          onChange={(e) =>
            persist(
              {
                adsense_connect_enabled: String(e.target.checked),
                ...(e.target.checked ? {} : { adsense_connected: "false" }),
              },
              e.target.checked ? "Connection feature enabled for testing." : "Connection feature disabled.",
            )
          }
        />
        <span>
          Enable connection feature (test mode)
          <span className="block text-xs text-muted-foreground mt-0.5">
            No connections or earnings are fetched while disabled.
          </span>
        </span>
      </label>

      {!featureOn && (
        <p className="flex items-start gap-2 text-xs text-muted-foreground">
          <AlertTriangle className="w-4 h-4 text-accent shrink-0" />
          This section is reserved for a future integration. Enable test mode to preview it.
        </p>
      )}

      <div className="grid sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="adsense_account" className="block mb-1.5 text-sm font-semibold text-foreground">
            AdSense Account (Publisher ID)
          </label>
          <input
            id="adsense_account"
            disabled={!featureOn || connected}
            placeholder="pub-XXXXXXXXXXXXXXXX"
            defaultValue={account}
            onBlur={(e) =>
              e.target.value !== account && persist({ adsense_account_id: e.target.value }, "Account saved.")
            }
            className="w-full rounded-lg border border-border bg-background px-3 py-2 text-sm text-foreground outline-hidden focus:border-accent disabled:opacity-60"
          />
        </div>
        <div>
          <span className="block mb-1.5 text-sm font-semibold text-foreground">Last Updated</span>
          <p className="px-3 py-2 text-sm text-muted-foreground">
            {syncedAt ? new Date(syncedAt).toLocaleString() : "—"}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap gap-2.5">
        {!connected ? (
          <button
            type="button"
            disabled={!featureOn || busy !== null}
            onClick={connect}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-accent text-accent-foreground font-bold hover:bg-accent/90 disabled:opacity-50"
          >
            {busy === "connect" ? <Loader2 className="w-4 h-4 animate-spin" /> : <Link2 className="w-4 h-4" />}
            Connect Google AdSense
          </button>
        ) : (
          <>
            <span className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-lg bg-accent/10 text-accent text-sm font-semibold">
              <CheckCircle2 className="w-4 h-4" /> {account || "Connected account"}
            </span>
            <button
              type="button"
              disabled={busy !== null}
              onClick={sync}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-border font-semibold text-foreground hover:border-accent hover:text-accent disabled:opacity-50"
            >
              {busy === "sync" ? <Loader2 className="w-4 h-4 animate-spin" /> : <RefreshCw className="w-4 h-4" />}
              Refresh Test Earnings
            </button>
            <button
              type="button"
              onClick={disconnect}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-destructive/40 font-semibold text-destructive hover:bg-destructive/10"
            >
              <Unlink className="w-4 h-4" /> Disconnect
            </button>
          </>
        )}
      </div>
    </section>
  );
};

export default AdSenseConnect;
