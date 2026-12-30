/** Reject outlet identity/placeholder graphics, not genuine credited news photographs.
 * URL checks cannot detect a watermark baked into otherwise normally named photo pixels.
 */
export function editorialPhoto(url: string | null | undefined): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    if (!/^https?:$/.test(parsed.protocol)) return null;
    const path = decodeURIComponent(parsed.pathname).toLowerCase();
    const file = path.split('/').pop() ?? '';
    if (/(?:^|[._\s-])(default|placeholder|favicon|watermark|no[-_]?image|no[-_]?photo|og[-_]?image)(?:[._\s-]|$)/i.test(file)) return null;
    if (/^logo(?:[._-]|$)|(?:setopati|ratopati|onlinekhabar|techpana|ictframe|publisher)[._-]*logo|logo[._-]*(?:setopati|ratopati|onlinekhabar|techpana|ictframe)/i.test(file)) return null;
    if (/\/(?:themes?|logos?|branding|favicons?)\//i.test(path)) return null;
    return url;
  } catch { return null; }
}