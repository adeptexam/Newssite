import { useEffect, useState } from "react";

const KEY = "ok:sticky-menu";
const EVENT = "ok:sticky-menu-change";

export function getStickyMenu(): boolean {
  if (typeof window === "undefined") return true;
  return window.localStorage.getItem(KEY) !== "off";
}

export function setStickyMenu(enabled: boolean) {
  window.localStorage.setItem(KEY, enabled ? "on" : "off");
  window.dispatchEvent(new CustomEvent(EVENT, { detail: enabled }));
}

/** Site-wide preference controlling whether the main nav sticks to the top. */
export function useStickyMenu() {
  // Start from the server default and apply this browser's saved choice after mounting.
  const [enabled, setEnabled] = useState<boolean>(true);

  useEffect(() => {
    const sync = () => setEnabled(getStickyMenu());
    sync();
    window.addEventListener(EVENT, sync);
    window.addEventListener("storage", sync);
    return () => {
      window.removeEventListener(EVENT, sync);
      window.removeEventListener("storage", sync);
    };
  }, []);

  return { sticky: enabled, setSticky: setStickyMenu, toggleSticky: () => setStickyMenu(!getStickyMenu()) };
}
