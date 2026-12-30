import { generateSpeech, GatewayError as SdkGatewayError } from "@lovable.dev/ai-gateway";
import { env } from "./env";
import { createClient } from "@supabase/supabase-js";
import { trackAi, usageTokens } from "./ai-usage.server";
const corsHeaders: Record<string, string> = {};

const GATEWAY = "https://ai.gateway.lovable.dev/v1";
const TEXT_MODEL = "openai/gpt-6-astra";
const MAX_CHARS = 7000; // keeps synthesis within the function's time budget
const CHUNK = 1100;

const json = (body: unknown, status = 200) =>
  new Response(JSON.stringify(body), { status, headers: { ...corsHeaders, "Content-Type": "application/json" } });

const plain = (html: string) =>
  html.replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ").replace(/<\/(p|h\d|li|div)>/gi, "। ").replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&[a-z]+;/g, " ").replace(/(।\s*)+/g, "। ").replace(/\s+/g, " ").trim();

/** Split at sentence boundaries (Nepali danda and Latin punctuation), never mid-word. */
function chunkText(text: string): string[] {
  const sentences = text.match(/[^।.!?]+[।.!?]*/g) ?? [text];
  const out: string[] = [];
  let cur = "";
  for (const s of sentences) {
    if ((cur + s).length > CHUNK && cur) { out.push(cur.trim()); cur = ""; }
    if (s.length > CHUNK) {
      for (let i = 0; i < s.length; i += CHUNK) out.push(s.slice(i, i + CHUNK));
    } else cur += s;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

class GatewayError extends Error { constructor(public status: number, msg: string) { super(msg); } }

async function gatewayError(res: Response) {
  let m = "";
  try { const p = await res.json(); m = String(p?.message ?? p?.error?.message ?? ""); } catch { /* ignore */ }
  return new GatewayError(res.status, m || (res.status === 402 ? "AI क्रेडिट सकियो" : res.status === 429 ? "धेरै अनुरोध भयो, पछि प्रयास गर्नुहोस्" : `AI त्रुटि (${res.status})`));
}

async function summarize(key: string, text: string): Promise<string> {
  const res = await fetch(`${GATEWAY}/responses`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: TEXT_MODEL,
      store: false,
      reasoning: { effort: "low" },
      instructions: "You are a senior Nepali news editor. Write a factual 2-3 sentence summary (max 350 characters) in the article's language, usually Unicode Nepali.",
      input: text.slice(0, 15000),
      text: { format: { type: "json_schema", name: "summary", strict: true, schema: {
        type: "object", additionalProperties: false, required: ["summary"], properties: { summary: { type: "string" } },
      } } },
    }),
  });
  if (!res.ok) throw await gatewayError(res);
  const data = await res.json();
  await trackAi("builtin:summary", usageTokens(data));
  const out = (data.output ?? []).flatMap((o: { content?: Array<{ type?: string; text?: string }> }) => o.content ?? []).find((c: { type?: string; text?: string }) => c.type === "output_text")?.text ?? "";
  return String(JSON.parse(out).summary ?? "").slice(0, 400);
}

/** One chunk -> MP3 bytes from ElevenLabs v3 (multilingual newsreader voice; Nepali text with natural English words). MP3 frames concatenate cleanly. */
const VOICE_ID = "hpp4J3VqNfWAUOO0d1Us" as const;
async function speak(_key: string, text: string): Promise<Uint8Array> {
  const lang = /[\u0900-\u097F]/.test(text) ? "ne" : "en";
  try {
    const res = await generateSpeech({
      model: "elevenlabs/eleven_v3",
      voice_id: VOICE_ID,
      text,
      language_code: lang,
      output_format: "mp3_44100_128",
      voice_settings: { stability: 0.5, similarity_boost: 0.8, style: 0.2, use_speaker_boost: true, speed: 1 },
    });
    const buf = new Uint8Array(await (await res.blob()).arrayBuffer());
    await trackAi("builtin:audio", Math.ceil(text.length / 3));
    return buf;
  } catch (e) {
    if (e instanceof SdkGatewayError) console.error("elevenlabs", e.code, e.httpStatus, e.message);
    if (e instanceof SdkGatewayError) throw new GatewayError(e.httpStatus ?? 500, e.httpStatus === 402 ? "AI क्रेडिट सकियो" : e.httpStatus === 429 ? "धेरै अनुरोध भयो, पछि प्रयास गर्नुहोस्" : "अडियो बनाउन सकिएन");
    throw e;
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Admin = ReturnType<typeof createClient<any>>;
/** Writes a missing summary and the read-aloud audio for one post. Shared by the editor button and the scheduled-publish job. */
export async function generateArticleExtras(admin: Admin, key: string, postId: string) {
  const { data: post, error } = await admin.from("posts").select("id,title,excerpt,content").eq("id", postId).maybeSingle();
  if (error || !post) return null;

  const bodyText = plain(post.content ?? "");
  let summary = (post.excerpt ?? "").trim();
  if (!summary && bodyText.length > 80) {
    summary = await summarize(key, bodyText);
    if (summary) await admin.from("posts").update({ excerpt: summary }).eq("id", postId);
  }

  // Narration uses the site's own ElevenLabs key within its monthly allowance; otherwise readers hear the free newsreader.
  void MAX_CHARS; void chunkText; void speak;
  const { makeStoryAudio } = await import("./elevenlabs-audio.server");
  const audio = await makeStoryAudio(admin, postId);
  if (audio.status !== "ready" && audio.status !== "busy") await admin.from("posts").update({ audio_status: "browser" }).eq("id", postId);
  return { audio_url: audio.audio_url, audio_status: audio.status, summary, seconds: 0 };
}

export async function handle(req: Request): Promise<Response> {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  const url = env("SUPABASE_URL")!;
  const admin = createClient(url, env("SUPABASE_SERVICE_ROLE_KEY")!);
  let postId = "";
  try {
    const sb = createClient(url, env("SUPABASE_ANON_KEY")!, {
      global: { headers: { Authorization: req.headers.get("Authorization") ?? "" } },
    });
    const { data: u } = await sb.auth.getUser();
    if (!u.user) return json({ error: "लगइन आवश्यक छ" }, 401);
    const [{ data: staff }, { data: writer }] = await Promise.all([
      sb.rpc("is_staff", { _user_id: u.user.id }),
      sb.rpc("is_writer", { _user_id: u.user.id }),
    ]);
    if (!staff && !writer) return json({ error: "सम्पादकलाई मात्र अनुमति छ" }, 403);

    const body = await req.json().catch(() => ({}));
    postId = String(body?.post_id ?? "");
    if (!/^[0-9a-f-]{36}$/i.test(postId)) return json({ error: "post_id चाहिन्छ" }, 400);

    // Editors may only regenerate extras for their own stories; admins/superadmins for any.
    const { data: owner } = await admin.from("posts").select("author_id").eq("id", postId).maybeSingle();
    if (!owner) { postId = ""; return json({ error: "समाचार भेटिएन" }, 404); }
    if (owner.author_id !== u.user.id) {
      const [{ data: isAdm }, { data: isSup }] = await Promise.all([
        sb.rpc("has_role", { _user_id: u.user.id, _role: "admin" }),
        sb.rpc("has_role", { _user_id: u.user.id, _role: "superadmin" }),
      ]);
      if (!isAdm && !isSup) { postId = ""; return json({ error: "You can only edit your own posts" }, 403); }
    }

    const key = env("LOVABLE_API_KEY");
    if (!key) return json({ error: "AI कन्फिगर गरिएको छैन" }, 500);

    const result = await generateArticleExtras(admin, key, postId);
    if (!result) return json({ error: "समाचार भेटिएन" }, 404);
    return json(result);
  } catch (e) {
    console.error(e instanceof Error ? e.message : "error");
    if (postId) await admin.from("posts").update({ audio_status: "failed" }).eq("id", postId);
    const status = e instanceof GatewayError ? e.status : 500;
    return json({ error: e instanceof GatewayError ? e.message : "अडियो बनाउन सकिएन" }, status);
  }
}

/** Reader-triggered narration: only for published stories without ElevenLabs audio yet; one generation per story (processing lock). */
export async function ensureReaderAudio(postId: string): Promise<{ audio_url: string | null; status: string }> {
  if (!/^[0-9a-f-]{36}$/i.test(postId)) return { audio_url: null, status: "invalid" };
  const admin = createClient(env("SUPABASE_URL")!, env("SUPABASE_SERVICE_ROLE_KEY")!);
  const { data: post } = await admin.from("posts").select("id,status,audio_url,audio_status,updated_at").eq("id", postId).maybeSingle();
  if (!post || post.status !== "published") return { audio_url: null, status: "missing" };
  if (post.audio_url && /\.mp3/.test(post.audio_url)) return { audio_url: post.audio_url, status: "ready" };
  return { audio_url: null, status: "browser" }; // no paid generation for readers
}
