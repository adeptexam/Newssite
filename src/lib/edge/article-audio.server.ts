import { env } from "./env";
import { createClient } from "@supabase/supabase-js";
const corsHeaders: Record<string, string> = {};

const GATEWAY = "https://ai.gateway.lovable.dev/v1";
const TTS_MODEL = "google/gemini-3.1-flash-tts-preview";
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
  const out = (data.output ?? []).flatMap((o: { content?: Array<{ type?: string; text?: string }> }) => o.content ?? []).find((c: { type?: string; text?: string }) => c.type === "output_text")?.text ?? "";
  return String(JSON.parse(out).summary ?? "").slice(0, 400);
}

/** One chunk -> raw 24kHz 16-bit mono PCM (WAV header stripped). */
async function speak(key: string, text: string): Promise<Uint8Array> {
  const res = await fetch(`${GATEWAY}/audio/speech`, {
    method: "POST",
    headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
    body: JSON.stringify({
      model: TTS_MODEL,
      contents: [{ role: "user", parts: [{ text: `Read this Nepali news report aloud like a calm news anchor, pronouncing any English words naturally: ${text}` }] }],
      generationConfig: { responseModalities: ["AUDIO"], speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: "Kore" } } } },
      stream_format: "audio",
    }),
  });
  if (!res.ok) throw await gatewayError(res);
  const buf = new Uint8Array(await res.arrayBuffer());
  // locate the "data" sub-chunk
  for (let i = 12; i < buf.length - 8; i++) {
    if (buf[i] === 0x64 && buf[i + 1] === 0x61 && buf[i + 2] === 0x74 && buf[i + 3] === 0x61) return buf.slice(i + 8);
  }
  return buf;
}

function wav(pcm: Uint8Array, rate = 24000) {
  const h = new DataView(new ArrayBuffer(44));
  const w = (o: number, s: string) => [...s].forEach((c, i) => h.setUint8(o + i, c.charCodeAt(0)));
  w(0, "RIFF"); h.setUint32(4, 36 + pcm.length, true); w(8, "WAVE"); w(12, "fmt ");
  h.setUint32(16, 16, true); h.setUint16(20, 1, true); h.setUint16(22, 1, true);
  h.setUint32(24, rate, true); h.setUint32(28, rate * 2, true); h.setUint16(32, 2, true); h.setUint16(34, 16, true);
  w(36, "data"); h.setUint32(40, pcm.length, true);
  const out = new Uint8Array(44 + pcm.length);
  out.set(new Uint8Array(h.buffer), 0); out.set(pcm, 44);
  return out;
}


// eslint-disable-next-line @typescript-eslint/no-explicit-any
type Admin = ReturnType<typeof createClient<any>>;
/** Writes a missing summary and the read-aloud audio for one post. Shared by the editor button and the scheduled-publish job. */
export async function generateArticleExtras(admin: Admin, key: string, postId: string) {
  const { data: post, error } = await admin.from("posts").select("id,title,excerpt,content").eq("id", postId).maybeSingle();
  if (error || !post) return null;
  await admin.from("posts").update({ audio_status: "processing" }).eq("id", postId);

  const bodyText = plain(post.content ?? "");
  let summary = (post.excerpt ?? "").trim();
  if (!summary && bodyText.length > 80) {
    summary = await summarize(key, bodyText);
    if (summary) await admin.from("posts").update({ excerpt: summary }).eq("id", postId);
  }

  const script = `${post.title}। ${bodyText}`.slice(0, MAX_CHARS);
  const chunks = chunkText(script);
  const parts: Uint8Array[] = new Array(chunks.length);
  // three at a time, kept in reading order
  for (let i = 0; i < chunks.length; i += 3) {
    const batch = await Promise.all(chunks.slice(i, i + 3).map((c) => speak(key, c)));
    batch.forEach((p, j) => (parts[i + j] = p));
  }
  const total = parts.reduce((n, p) => n + p.length, 0);
  const pcm = new Uint8Array(total);
  let off = 0;
  for (const p of parts) { pcm.set(p, off); off += p.length; }

  const path = `${postId}.wav`;
  const up = await admin.storage.from("article-audio").upload(path, wav(pcm), { contentType: "audio/wav", upsert: true });
  if (up.error) throw up.error;
  const signed = await admin.storage.from("article-audio").createSignedUrl(path, 60 * 60 * 24 * 365 * 10);
  if (signed.error) throw signed.error;
  const audio_url = `${signed.data.signedUrl}&v=${Date.now()}`;
  await admin.from("posts").update({ audio_url, audio_status: "ready" }).eq("id", postId);
  return { audio_url, summary, seconds: Math.round(total / 48000) };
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
