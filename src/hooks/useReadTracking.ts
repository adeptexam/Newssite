import { useEffect, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";

const SESSION_KEY = "ok_reader_session";
const ORDER = ["intro", "body", "reactions", "related", "comments", "end"] as const;
export type ReadSection = (typeof ORDER)[number];

function sessionId(): string {
  let id = localStorage.getItem(SESSION_KEY);
  if (!id || id.length < 8) {
    id = `s_${Math.random().toString(36).slice(2)}${Date.now().toString(36)}`;
    localStorage.setItem(SESSION_KEY, id);
  }
  return id;
}

/**
 * Measures how long a reader stays on an article, how far they scroll and which
 * sections they reach. Sections are marked in the DOM with `data-read-section`.
 */
export function useReadTracking(postId?: string | undefined, articleRef?: React.RefObject<HTMLElement | null> | undefined) {
  const seconds = useRef(0);
  const depth = useRef(0);
  const section = useRef<ReadSection>("intro");
  const sent = useRef(0);

  useEffect(() => {
    if (!postId) return;
    seconds.current = 0;
    depth.current = 0;
    section.current = "intro";
    sent.current = 0;

    const session = sessionId();

    const flush = (force = false) => {
      if (!force && seconds.current - sent.current < 15) return;
      sent.current = seconds.current;
      void supabase
        .rpc("record_post_read", {
          _post_id: postId,
          _session_id: session,
          _seconds: Math.round(seconds.current),
          _scroll_depth: Math.round(depth.current),
          _section: section.current,
        })
        .then(() => undefined);

    };

    const tick = window.setInterval(() => {
      if (document.visibilityState !== "visible") return;
      seconds.current += 1;
      flush();
    }, 1000);

    const onScroll = () => {
      const el = articleRef?.current;
      const total = el ? el.scrollHeight : document.body.scrollHeight - window.innerHeight;
      const top = el ? window.scrollY - el.offsetTop + window.innerHeight : window.scrollY + window.innerHeight;
      const pct = total > 0 ? Math.min(100, Math.max(0, (top / total) * 100)) : 0;
      if (pct > depth.current) depth.current = pct;
      if (depth.current >= 99) section.current = "end";
    };

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const name = (entry.target as HTMLElement).dataset["readSection"] as ReadSection | undefined;
          if (!name) continue;
          if (ORDER.indexOf(name) > ORDER.indexOf(section.current)) section.current = name;
        }
      },
      { threshold: 0.25 },
    );
    document
      .querySelectorAll<HTMLElement>("[data-read-section]")
      .forEach((el) => observer.observe(el));

    const onHide = () => {
      if (document.visibilityState === "hidden") flush(true);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onHide);
    onScroll();

    return () => {
      window.clearInterval(tick);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onHide);
      observer.disconnect();
      if (seconds.current > 2) flush(true);
    };
  }, [postId, articleRef]);
}
