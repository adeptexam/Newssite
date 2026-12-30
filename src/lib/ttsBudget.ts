/**
 * Rules for paid ElevenLabs narration. The monthly character allowance is spread evenly across the month,
 * so a small plan gives a story every few days instead of using everything on the 1st.
 */
export const DEFAULT_MONTHLY_CHARS = 10_000;
/** Longest narration per story, so one long article cannot use a whole small plan. */
export const STORY_CHAR_CAP = 2_500;

export function monthlyLimit(raw: string | undefined): number {
  const n = Number(raw);
  return Number.isFinite(n) && n > 0 ? Math.floor(n) : DEFAULT_MONTHLY_CHARS;
}

/** First day of the current UTC month, as YYYY-MM-01. */
export function monthKey(now: Date): string {
  return `${now.getUTCFullYear()}-${String(now.getUTCMonth() + 1).padStart(2, "0")}-01`;
}

/** Characters the month may have used by `now`: the allowance pro-rated by day of month. */
export function allowedSoFar(limit: number, now: Date): number {
  const days = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() + 1, 0)).getUTCDate();
  return Math.floor((limit * now.getUTCDate()) / days);
}

/**
 * Characters the month may have used when one more story is made. Stories an admin put in the queue may use
 * the whole monthly allowance now; everything else waits for its pro-rated share of the month.
 */
export function audioAllowance(limit: number, now: Date, queued: boolean): number {
  return queued ? limit : allowedSoFar(limit, now);
}

/** Headline plus body, cut at the last full sentence within the cap. */
export function narrationText(title: string, body: string, cap = STORY_CHAR_CAP): string {
  const full = `${title.trim()}।\n${body.trim()}`.trim();
  if (full.length <= cap) return full;
  const win = full.slice(0, cap);
  const end = Math.max(win.lastIndexOf("।"), win.lastIndexOf("? "), win.lastIndexOf("! "), win.lastIndexOf(". "));
  if (end > cap * 0.5) return win.slice(0, end + 1).trim();
  const space = win.lastIndexOf(" ");
  return (space > 0 ? win.slice(0, space) : win).trim();
}

/** Splits narration into request-sized pieces at sentence ends, never mid-word. */
export function chunkNarration(text: string, max = STORY_CHAR_CAP): string[] {
  if (text.length <= max) return text.trim() ? [text.trim()] : [];
  const sentences = text.match(/[^।.!?\n]+[।.!?]*\n?/g) ?? [text];
  const out: string[] = [];
  let cur = "";
  for (const raw of sentences) {
    const s = raw;
    if (cur && (cur + s).length > max) { out.push(cur.trim()); cur = ""; }
    if (s.length > max) {
      let rest = s;
      while (rest.length > max) {
        const cut = rest.lastIndexOf(" ", max);
        const at = cut > 0 ? cut : max;
        out.push(rest.slice(0, at).trim()); rest = rest.slice(at);
      }
      cur = rest;
    } else cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out.filter(Boolean);
}

/** Premade female "Sarah" voice (free-plan usable), read in Nepali by eleven_v3; ELEVENLABS_VOICE_ID overrides it. */
export const FALLBACK_VOICE_ID = "EXAVITQu4vr4xnSDxMaL";
/** How far back older stories are re-voiced, newest first. */
export const BACKFILL_DAYS = 7;

export function voiceIdFrom(raw: string | undefined): string {
  const v = (raw ?? "").trim();
  return /^[A-Za-z0-9]{10,40}$/.test(v) ? v : FALLBACK_VOICE_ID;
}

/** Storage path for a story's MP3; the voice is part of it so a voice change re-voices old stories. */
export function audioPath(voiceId: string, postId: string): string {
  return `eleven/${voiceId}/${postId}.mp3`;
}

/** True when the stored MP3 was made with the current voice. */
export function hasCurrentVoice(audioUrl: string | null | undefined, voiceId: string): boolean {
  return !!audioUrl && audioUrl.includes(`/eleven/${voiceId}/`) && /\.mp3/.test(audioUrl);
}
