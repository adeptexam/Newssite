import { Suspense, useEffect, type ReactNode } from "react";
import type { QueryClient } from "@tanstack/react-query";
import { QueryClientProvider } from "@tanstack/react-query";
import {
  createRootRouteWithContext,
  HeadContent,
  Link,
  Outlet,
  Scripts,
  useRouter,
  type ErrorComponentProps,
} from "@tanstack/react-router";
import appCss from "../styles.css?url";
import muktaBody from "@fontsource/mukta/files/mukta-devanagari-400-normal.woff2?url";
import tekoHeadline from "@fontsource/teko/files/teko-devanagari-700-normal.woff2?url";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/hooks/useAuth";
import { ChunkErrorBoundary, CHUNK_RELOAD_KEY, isChunkError, reloadOnce } from "@/components/ChunkErrorBoundary";
import { CustomFontLoader } from "@/lib/customFonts";
import { ConfirmHost } from "@/components/ConfirmDialog";
import { OfflineBanner, PageSkeleton } from "@/components/Skeletons";
import BrandMetadata from "@/components/BrandMetadata";
import NotFound from "@/pages/NotFound";
import { reportLovableError } from "@/lib/lovable-error-reporting";

const TITLE = "RONB Update — नेपाली समाचार र अपडेट";
const DESCRIPTION =
  "RONB Update — Routine of Nepal Banda Update। नेपाल र विश्वका ताजा समाचार, राजनीति, अर्थतन्त्र, समाज, प्रविधि र खेलकुदका अपडेट।";

export const Route = createRootRouteWithContext<{ queryClient: QueryClient }>()({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: TITLE },
      { name: "description", content: DESCRIPTION },
      { name: "author", content: "RONB Update" },
      { name: "google-site-verification", content: "pnzAPNjx93smHKkrBJeWSjee3O-Rq59k9UChawQC5Mw" },
      { property: "og:title", content: TITLE },
      { property: "og:description", content: DESCRIPTION },
      { property: "og:site_name", content: "RONB Update" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { property: "og:locale", content: "ne_NP" },
      { property: "og:locale:alternate", content: "en_US" },
      { name: "geo.region", content: "NP" },
      { name: "geo.placename", content: "Kathmandu, Nepal" },
      { name: "content-language", content: "ne-NP" },
    ],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "NewsMediaOrganization",
          name: "RONB Update",
          url: "https://newsify-your-spot.lovable.app",
          logo: "https://newsify-your-spot.lovable.app/favicon.png",
          areaServed: { "@type": "Country", name: "Nepal" },
          knowsLanguage: ["ne", "en"],
          address: { "@type": "PostalAddress", addressLocality: "Kathmandu", addressCountry: "NP" },
        }),
      },
    ],
    links: [
      { rel: "stylesheet", href: appCss },
      { rel: "preload", as: "font", type: "font/woff2", href: tekoHeadline, crossOrigin: "anonymous" },
      { rel: "preload", as: "font", type: "font/woff2", href: muktaBody, crossOrigin: "anonymous" },
      { rel: "icon", href: "/favicon.png", type: "image/png" },
      {
        rel: "alternate",
        type: "application/rss+xml",
        title: "RONB Update RSS",
        href: "/rss.xml",
      },
    ],
  }),
  shellComponent: RootShell,
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: RootError,
});

function RootShell({ children }: { children: ReactNode }) {
  return (
    <html lang="ne" suppressHydrationWarning>
      <head>
        <HeadContent />
      </head>
      <body>
        {children}
        <Scripts />
      </body>
    </html>
  );
}

function RootComponent() {
  const { queryClient } = Route.useRouteContext();

  // ported from main.tsx: recover from stale lazy-loaded chunks with at most one reload; the URL is kept.
  useEffect(() => {
    const onPreload = (e: Event) => { e.preventDefault(); reloadOnce(); };
    const onRejection = (e: PromiseRejectionEvent) => { if (isChunkError(e.reason)) reloadOnce(); };
    window.addEventListener("vite:preloadError", onPreload);
    window.addEventListener("unhandledrejection", onRejection);
    // Re-arm the single reload once the page has stayed healthy for 10s (not while the retry screen is showing).
    const t = window.setTimeout(() => {
      if (!document.querySelector('[role="alert"] h1')) sessionStorage.removeItem(CHUNK_RELOAD_KEY);
    }, 10000);
    return () => {
      window.removeEventListener("vite:preloadError", onPreload);
      window.removeEventListener("unhandledrejection", onRejection);
      window.clearTimeout(t);
    };
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <ConfirmHost />
        <OfflineBanner />
        <BrandMetadata />
        <CustomFontLoader />
        <AuthProvider>
          <ChunkErrorBoundary>
            <Suspense fallback={<PageSkeleton />}>
              <Outlet />
            </Suspense>
          </ChunkErrorBoundary>
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

function RootError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  useEffect(() => {
    console.error(error);
    reportLovableError(error, { boundary: "tanstack_root_error_component" });
  }, [error]);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4 text-foreground">
      <div className="max-w-md text-center">
        <h1 className="text-2xl font-bold">This page didn't load</h1>
        <p className="mt-2 text-sm text-muted-foreground">पृष्ठ खुल्न सकेन। फेरि प्रयास गर्नुहोस्।</p>
        <div className="mt-6 flex justify-center gap-3">
          <button
            type="button"
            className="rounded-md bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground"
            onClick={() => { router.invalidate(); reset(); }}
          >
            Try again
          </button>
          <Link to="/" className="rounded-md border border-border px-4 py-2 text-sm font-semibold">
            Go home
          </Link>
        </div>
      </div>
    </div>
  );
}
