/** Blocks server-side requests to private, loopback, link-local or internal hosts (SSRF guard). */
const BLOCKED_HOST = /^(localhost|.*\.localhost|.*\.local|.*\.internal|metadata\.google\.internal)$/i;

function ipv4Private(h: string): boolean {
  const m = h.match(/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/);
  if (!m) return false;
  const [a, b] = [Number(m[1]), Number(m[2])];
  return a === 0 || a === 10 || a === 127 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31)
    || (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224;
}

export function isPublicHttpUrl(raw: string): boolean {
  let u: URL;
  try { u = new URL(raw); } catch { return false; }
  if (!/^https?:$/.test(u.protocol) || u.username || u.password) return false;
  if (u.port && !["80", "443"].includes(u.port)) return false;
  const host = u.hostname.replace(/^\[|\]$/g, "").toLowerCase();
  if (!host || BLOCKED_HOST.test(host) || ipv4Private(host)) return false;
  if (host.includes(":")) return false; // literal IPv6 not allowed
  if (/^\d+$/.test(host) || /^0x/i.test(host)) return false; // integer/hex IP forms
  return true;
}

export function assertPublicHttpUrl(raw: string): string {
  if (!isPublicHttpUrl(raw)) throw new Error("This address is not allowed");
  return new URL(raw).toString();
}

/** fetch that validates the URL and every redirect hop. */
export async function safeFetch(url: string, init: RequestInit = {}, maxRedirects = 3): Promise<Response> {
  let current = assertPublicHttpUrl(url);
  for (let i = 0; i <= maxRedirects; i++) {
    const res = await fetch(current, { ...init, redirect: "manual" });
    if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
      current = assertPublicHttpUrl(new URL(res.headers.get("location")!, current).toString());
      continue;
    }
    return res;
  }
  throw new Error("Too many redirects");
}
