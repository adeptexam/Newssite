import { createClient } from "@supabase/supabase-js";
import { env } from "./env";
import { STORY_AUDIO_KEY, storyAudioOn } from "../storyAudio";
import { allowedSoFar, audioAllowance, audioPath, BACKFILL_DAYS, chunkNarration, hasCurrentVoice, monthKey, monthlyLimit, narrationText, voiceIdFrom } from "../ttsBudget";

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Admin = ReturnType<typeof createClient<any>>;

/** The narration voice: ELEVENLABS_VOICE_ID (a Nepali voice) when saved, otherwise a premade fallback. */
const voiceId = () => voiceIdFrom(env("ELEVENLABS_VOICE_ID"));
const MODEL = "eleven_v3"; // the ElevenLabs model that reads Nepali
const BUCKET = "article-audio";
const QUEUE = "story_audio_queue";
const TEN_YEARS = 60 * 60 * 24 * 365 * 10;

const plain = (html: string) =>
  html.replace(/<(script|style|figure|figcaption)[\s\S]*?<\/\1>/gi, " ").replace(/<\/(p|h\d|li|div|blockquote)>/gi, "।\n").replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&[a-z#0-9]+;/gi, " ").replace(/https?:\/\/\S+/g, " ")
    .replace(/।[ \t]*।/g, "।").replace(/[ \t]+/g, " ").replace(/\n[ \t]*\n+/g, "\n\n").trim();

export type StoryAudioResult = { status: "ready" | "off" | "no-key" | "budget" | "busy" | "missing" | "failed"; audio_url: string | null };

async function speak(key: string, voice: string, text: string): Promise<Uint8Array> {
  const lang = /[\u0900-\u097F]/.test(text) ? "ne" : "en";
  const res = await fetch(`https://api.elevenlabs.io/v1/text-to-speech/${voice}?output_format=mp3_44100_128`, {
    method: "POST",
    headers: { "xi-api-key": key, "Content-Type": "application/json", Accept: "audio/mpeg" },
    body: JSON.stringify({ text, model_id: MODEL, language_code: lang, voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.2, use_speaker_boost: true, speed: 0.96 } }),
  });
  if (!res.ok) {
    const body = await res.text().catch(() => "");
    console.error(`ElevenLabs request failed [${res.status}]: ${body.slice(0, 500)}`);
    throw new Error(`ElevenLabs ${res.status}`);
  }
  return new Uint8Array(await res.arrayBuffer());
}

/** False while an admin has switched story audio off; nothing is recorded then, so no allowance is spent. */
async function audioEnabled(admin: Admin): Promise<boolean> {
  const { data } = await admin.from("site_settings").select("value").eq("key", STORY_AUDIO_KEY).maybeSingle();
  return storyAudioOn((data as { value?: string | null } | null)?.value);
}

/**
 * Makes and stores one story's ElevenLabs MP3 when the monthly allowance has room.
 * Characters are booked before any request and handed back if generation fails, so the plan is never exceeded.
 */
export async function makeStoryAudio(admin: Admin, postId: string): Promise<StoryAudioResult> {
  const key = env("ELEVENLABS_API_KEY");
  if (!(await audioEnabled(admin))) return { status: "off", audio_url: null };
  if (!key) return { status: "no-key", audio_url: null };
  const { data: post } = await admin.from("posts").select("id,title,content,audio_url,audio_status").eq("id", postId).maybeSingle();
  if (!post) return { status: "missing", audio_url: null };
  const voice = voiceId();
  if (hasCurrentVoice(post.audio_url, voice)) {
    await admin.from(QUEUE).delete().eq("post_id", postId);
    return { status: "ready", audio_url: post.audio_url };
  }

  // Claim the story so two requests never pay for the same narration. "ready" here means an older voice.
  const { data: claimed } = await admin.from("posts").update({ audio_status: "processing" })
    .eq("id", postId).in("audio_status", ["none", "browser", "failed", "ready"]).select("id");
  if (!claimed?.length) return { status: "busy", audio_url: null };

  const text = narrationText(String(post.title ?? ""), plain(String(post.content ?? "")));
  const now = new Date();
  const month = monthKey(now);
  // Stories an admin queued may use the rest of the month's allowance now; the others wait for their daily share.
  const { data: queued } = await admin.from(QUEUE).select("post_id").eq("post_id", postId).maybeSingle();
  const allowed = audioAllowance(monthlyLimit(env("ELEVENLABS_MONTHLY_CHARS")), now, !!queued);
  const { data: reserved } = await admin.rpc("reserve_tts_chars", { _month: month, _chars: text.length, _allowed: allowed });
  const restore = post.audio_url && /\.mp3/.test(post.audio_url) ? "ready" : "browser";
  if (!reserved) {
    await admin.from("posts").update({ audio_status: restore }).eq("id", postId);
    return { status: "budget", audio_url: null };
  }

  try {
    // One piece at a time: small plans allow only a couple of parallel requests. MP3 frames join cleanly.
    const parts: Uint8Array[] = [];
    for (const piece of chunkNarration(text)) parts.push(await speak(key, voice, piece));
    const bytes = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
    let off = 0; for (const p of parts) { bytes.set(p, off); off += p.length; }

    const path = audioPath(voice, postId);
    const up = await admin.storage.from(BUCKET).upload(path, bytes, { contentType: "audio/mpeg", upsert: true });
    if (up.error) throw new Error(up.error.message);
    const signed = await admin.storage.from(BUCKET).createSignedUrl(path, TEN_YEARS);
    if (signed.error || !signed.data?.signedUrl) throw new Error(signed.error?.message ?? "no signed url");
    await admin.from("posts").update({ audio_url: signed.data.signedUrl, audio_status: "ready" }).eq("id", postId);
    await admin.from(QUEUE).delete().eq("post_id", postId);
    return { status: "ready", audio_url: signed.data.signedUrl };
  } catch (e) {
    console.error("story audio failed", e instanceof Error ? e.message : e);
    await admin.rpc("reserve_tts_chars", { _month: month, _chars: -text.length, _allowed: null as unknown as number });
    await admin.from("posts").update({ audio_status: restore }).eq("id", postId);
    return { status: "failed", audio_url: null };
  }
}

type PostRow = { id: string; title: string; slug: string; published_at: string | null; audio_url: string | null; audio_status: string | null; status: string; views?: number | null };
const POST_COLS = "id,title,slug,published_at,audio_url,audio_status,status";
const weekStart = () => new Date(Date.now() - BACKFILL_DAYS * 86_400_000).toISOString();

/** Queued stories that still need the current voice, oldest request first; finished ones leave the queue. */
async function queuedPosts(admin: Admin, voice: string): Promise<(PostRow & { reason: string })[]> {
  const { data: q } = await admin.from(QUEUE).select("post_id,reason").order("requested_at").limit(200);
  const rows = (q ?? []) as { post_id: string; reason: string }[];
  if (!rows.length) return [];
  const { data: posts } = await admin.from("posts").select(POST_COLS).in("id", rows.map((r) => r.post_id));
  const byId = new Map(((posts ?? []) as PostRow[]).map((p) => [p.id, p]));
  const done = rows.filter((r) => { const p = byId.get(r.post_id); return !p || p.status !== "published" || hasCurrentVoice(p.audio_url, voice); });
  if (done.length) await admin.from(QUEUE).delete().in("post_id", done.map((r) => r.post_id));
  return rows.flatMap((r) => { const p = byId.get(r.post_id); return p && !done.includes(r) ? [{ ...p, reason: r.reason }] : []; });
}

/** Last week's newest published stories without an MP3 in the current voice, newest first. */
async function weekPending(admin: Admin, voice: string, limit: number): Promise<PostRow[]> {
  const { data: rows } = await admin.from("posts").select(POST_COLS)
    .eq("status", "published").eq("is_sample", false).gte("published_at", weekStart())
    .order("published_at", { ascending: false }).limit(500);
  return ((rows ?? []) as PostRow[]).filter((r) => !hasCurrentVoice(r.audio_url, voice)).slice(0, limit);
}

/**
 * Stories to voice next: the admin's queue first, then last week's newest stories.
 * The hourly job and the dashboard hand these to the database queue, which calls the story-audio route.
 */
export async function storyAudioBackfillIds(admin: Admin, limit = 3): Promise<string[]> {
  if (!env("ELEVENLABS_API_KEY") || !(await audioEnabled(admin))) return [];
  const voice = voiceId();
  const [queue, week] = await Promise.all([queuedPosts(admin, voice), weekPending(admin, voice, limit)]);
  const ids = [...queue, ...week].filter((p) => p.audio_status !== "processing").map((p) => p.id);
  return [...new Set(ids)].slice(0, limit);
}

/** Starts the next few stories now. Returns how many were handed to the generator. */
export async function startStoryAudio(admin: Admin, limit = 3): Promise<number> {
  const ids = await storyAudioBackfillIds(admin, limit);
  if (!ids.length) return 0;
  const { error } = await admin.rpc("queue_story_audio", { _ids: ids });
  if (error) throw new Error(error.message);
  return ids.length;
}

/** The 20 most visited published stories, by real reader visits. */
async function topVisited(admin: Admin): Promise<PostRow[]> {
  const { data } = await admin.from("posts").select(`${POST_COLS},views`).eq("status", "published").eq("is_sample", false)
    .order("views", { ascending: false }).order("published_at", { ascending: false }).limit(20);
  return (data ?? []) as PostRow[];
}

/** Adds stories to the admin's queue; "top" = most visited without audio, "next" = last week's newest without audio. */
export async function queueStoryAudio(admin: Admin, pick: { mode: "top" | "next" } | { ids: string[] }, userId: string): Promise<number> {
  const voice = voiceId();
  let ids: string[]; let reason = "manual";
  if ("ids" in pick) ids = pick.ids;
  else if (pick.mode === "top") { reason = "top"; ids = (await topVisited(admin)).filter((p) => !hasCurrentVoice(p.audio_url, voice)).map((p) => p.id); }
  else { reason = "week"; ids = (await weekPending(admin, voice, 5)).map((p) => p.id); }
  if (!ids.length) return 0;
  const { error } = await admin.from(QUEUE).upsert(ids.map((post_id) => ({ post_id, reason, requested_by: userId })), { onConflict: "post_id", ignoreDuplicates: true });
  if (error) throw new Error(error.message);
  return ids.length;
}

export async function unqueueStoryAudio(admin: Admin, ids: string[] | "all"): Promise<void> {
  const q = admin.from(QUEUE).delete();
  const { error } = await (ids === "all" ? q.not("post_id", "is", null) : q.in("post_id", ids));
  if (error) throw new Error(error.message);
}

/** "ok" when ElevenLabs accepts the saved key; "invalid" when it rejects it; "missing" when none is saved. */
async function keyState(): Promise<"ok" | "invalid" | "missing"> {
  const key = env("ELEVENLABS_API_KEY");
  if (!key) return "missing";
  try {
    const res = await fetch("https://api.elevenlabs.io/v1/user", { headers: { "xi-api-key": key }, signal: AbortSignal.timeout(8_000) });
    if (res.ok) return "ok";
    const body = await res.text().catch(() => "");
    // A working key limited to speech only is refused here for a missing permission, not for being wrong.
    return /missing_permissions/.test(body) ? "ok" : "invalid";
  } catch { return "ok"; }
}

export type AudioStory = { id: string; title: string; slug: string; published_at: string | null; views: number | null; state: "ready" | "processing" | "waiting"; queued: boolean; reason: string | null };

/** Numbers and lists for the newsroom's Story Audio page. */
export async function storyAudioDashboard(admin: Admin) {
  const voice = voiceId(); const now = new Date();
  const week = () => admin.from("posts").select("id", { count: "exact", head: true }).eq("status", "published").eq("is_sample", false).gte("published_at", weekStart());
  const [total, voiced, usage, queue, next, top, key] = await Promise.all([
    week(), week().like("audio_url", `%/eleven/${voice}/%`),
    admin.from("tts_usage").select("chars").eq("month", monthKey(now)).maybeSingle(),
    queuedPosts(admin, voice), weekPending(admin, voice, 10), topVisited(admin), keyState(),
  ]);
  const queuedIds = new Map(queue.map((p) => [p.id, p.reason]));
  const row = (p: PostRow): AudioStory => ({
    id: p.id, title: p.title, slug: p.slug, published_at: p.published_at, views: p.views ?? null,
    state: hasCurrentVoice(p.audio_url, voice) ? "ready" : p.audio_status === "processing" ? "processing" : "waiting",
    queued: queuedIds.has(p.id), reason: queuedIds.get(p.id) ?? null,
  });
  const limit = monthlyLimit(env("ELEVENLABS_MONTHLY_CHARS"));
  return {
    key,
    week: { total: total.count ?? 0, withAudio: voiced.count ?? 0 },
    month: { used: Number((usage.data as { chars?: number } | null)?.chars ?? 0), limit, releasedSoFar: allowedSoFar(limit, now) },
    queue: queue.map(row), next: next.map(row), top: top.map(row),
  };
}
