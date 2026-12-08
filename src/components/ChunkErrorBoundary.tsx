import { Component, type ReactNode } from "react";
import { RefreshCw, Home } from "lucide-react";

export const CHUNK_RELOAD_KEY = "ok:chunk-reload";
export const isChunkError = (e: unknown) =>
  /Failed to fetch dynamically imported module|Importing a module script failed|error loading dynamically imported module|ChunkLoadError|Loading chunk/i.test(
    String((e as Error)?.message ?? e ?? ""),
  );

/** Reload at most once per session window; returns false when the one reload was already used. */
export function reloadOnce(): boolean {
  try {
    // A reload used more than 30s ago doesn't count: later site updates must also recover automatically.
    const last = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || 0);
    if (last && Date.now() - last < 30_000) return false;
    sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
  } catch { /* storage blocked: still reload once */ }
  window.location.reload(); // keeps the current URL, query and hash
  return true;
}

type State = { error: unknown };

/** Catches page-load failures (stale code after an update, offline) and shows a retry screen instead of a blank page. */
export class ChunkErrorBoundary extends Component<{ children: ReactNode }, State> {
  override state: State = { error: null };
  static getDerivedStateFromError(error: unknown): State { return { error }; }
  override componentDidCatch(error: unknown) {
    if (isChunkError(error)) reloadOnce();
  }
  retry = () => {
    try { sessionStorage.removeItem(CHUNK_RELOAD_KEY); } catch { /* ignore */ }
    window.location.reload();
  };
  override render() {
    if (!this.state.error) return this.props.children;
    const chunk = isChunkError(this.state.error);
    const admin = window.location.pathname.startsWith("/admin");
    return (
      <div role="alert" className="flex min-h-[100svh] items-center justify-center bg-background p-6">
        <div className="w-full max-w-md rounded-lg border border-border bg-card p-8 text-center shadow-xs">
          <span className="mx-auto mb-4 grid h-12 w-12 place-items-center rounded-full bg-accent-soft text-accent">
            <RefreshCw className="h-6 w-6" />
          </span>
          <h1 className="text-2xl font-bold text-foreground">
            {admin ? "This page couldn't load" : "पेज खुल्न सकेन"}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted-foreground">
            {admin
              ? chunk ? "The site was updated or your connection dropped. Retry to load the latest version — you'll stay on this page." : "Something went wrong while showing this page. Retry, or go back to the dashboard."
              : chunk ? "साइट अपडेट भएको वा इन्टरनेट अवरुद्ध भएको हुन सक्छ। फेरि प्रयास गर्दा यही पेज खुल्छ।" : "पेज देखाउँदा समस्या आयो। फेरि प्रयास गर्नुहोस्।"}
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button onClick={this.retry} className="inline-flex items-center gap-2 rounded-md bg-primary px-4 py-2.5 text-sm font-semibold text-primary-foreground hover:bg-primary/90">
              <RefreshCw className="h-4 w-4" /> {admin ? "Retry" : "फेरि प्रयास गर्नुहोस्"}
            </button>
            <a href={admin ? "/admin" : "/"} className="inline-flex items-center gap-2 rounded-md border border-border px-4 py-2.5 text-sm font-semibold text-foreground hover:bg-secondary">
              <Home className="h-4 w-4" /> {admin ? "Dashboard" : "गृहपृष्ठ"}
            </a>
          </div>
        </div>
      </div>
    );
  }
}
