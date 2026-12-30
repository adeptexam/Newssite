import { ANCHOR_PACE, pauseAfter, speechUnits, type SpeechUnit } from "@/lib/newsSpeech";
export { normalizeForSpeech, pauseAfter, speechUnits, splitSentences } from "@/lib/newsSpeech";
import { useCallback, useEffect, useRef, useState } from "react";

/**
 * Free in-browser newsreader. First choice is a neural voice model (Piper, runs on the reader's
 * device via WebAssembly; the voice file downloads once and is cached). If that cannot run, it
 * falls back to the most natural system voice. No calls to our servers, no AI credits.
 */
const NEURAL_VOICE = { ne: "ne_NP-google-medium", en: "en_US-lessac-medium" } as const;
// The smaller ne_NP x_low model is not usable: its phoneme table rejects common Nepali text, so every device uses medium.
/** How long a first-time voice download may take before the reader starts with the system voice instead. */
const NEURAL_WAIT_MS = 40_000;
/** 10 ms of silence: played inside the tap so mobile browsers allow the later, delayed playback. */
const SILENT_WAV = "data:audio/wav;base64,UklGRsQAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YaAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA";

const scoreVoice = (v: SpeechSynthesisVoice) => {
  const lang = v.lang.toLowerCase();
  const name = v.name.toLowerCase();
  let s = 0;
  if (lang.startsWith("ne")) s += 100;
  else if (lang.startsWith("hi")) s += 70;
  else if (lang.startsWith("en-in")) s += 20;
  else return -1;
  if (/natural|neural|online|premium|enhanced/.test(name)) s += 40;
  if (/google|microsoft|samsung|apple/.test(name)) s += 10;
  if (/espeak|compact/.test(name)) s -= 50;
  return s;
};

export function pickNewsVoice(voices: SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  let best: SpeechSynthesisVoice | null = null; let bs = -1;
  for (const v of voices) { const s = scoreVoice(v); if (s > bs) { bs = s; best = v; } }
  return best;
}

/** Nepali model when the text is mostly Devanagari, English model otherwise. */
/** iPhone/iPad Safari closes and reloads the tab when a ~77 MB voice model loads, so they use the built-in voice. */
const isAppleMobile = () =>
  typeof navigator !== "undefined" &&
  (/iPad|iPhone|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1));

export function neuralVoiceFor(text: string): string {
  const dev = (text.match(/[\u0900-\u097F]/g) ?? []).length;
  const lat = (text.match(/[A-Za-z]/g) ?? []).length;
  return dev >= lat ? NEURAL_VOICE.ne : NEURAL_VOICE.en;
}

type Session = { predict: (t: string) => Promise<Blob> };
const sessions = new Map<string, Promise<Session>>();
let progressListener: (pct: number) => void = () => {};
function neuralSession(voiceId: string, onProgress: (pct: number) => void): Promise<Session> {
  // Only called by the hydrated play handler; keep the binary out of the server module graph.
  if (typeof window === "undefined") return Promise.reject(new Error("Speech requires a browser"));
  const ortWasmUrl = new URL("/wasm/ort-wasm-simd-threaded-1.31.1.wasm", window.location.origin).href;
  progressListener = onProgress;
  let s = sessions.get(voiceId);
  if (!s) {
    s = import("@mintplex-labs/piper-tts-web").then(async ({ TtsSession }) => {
      // The library keeps one shared session; a different voice needs a fresh one or the old model would speak.
      if (TtsSession._instance && TtsSession._instance.voiceId !== voiceId) TtsSession._instance = null;
      const defaults = TtsSession.WASM_LOCATIONS;
      // create() waits for the single built-in init (calling init() again would download the model twice).
      return TtsSession.create({
        voiceId: voiceId as Parameters<typeof TtsSession.create>[0]["voiceId"],
        progress: (p) => { if (p.total) progressListener(Math.round((p.loaded / p.total) * 100)); },
        // Static public file matches the pinned runtime; no source-level binary imports.
        wasmPaths: { ...defaults, onnxWasm: { wasm: ortWasmUrl } as unknown as string },
      });
    });
    s.catch(() => sessions.delete(voiceId));
    sessions.set(voiceId, s);
  }
  return s;
}

const withTimeout = <T,>(p: Promise<T>, ms: number) =>
  new Promise<T>((resolve, reject) => {
    const t = window.setTimeout(() => reject(new Error("timeout")), ms);
    p.then((v) => { window.clearTimeout(t); resolve(v); }, (e) => { window.clearTimeout(t); reject(e); });
  });

export function useNewsSpeaker(getText: () => string) {
  const [supported, setSupported] = useState(true);
  const [state, setState] = useState<"idle" | "loading" | "playing" | "paused">("idle");
  const [engine, setEngine] = useState<"neural" | "system" | null>(null);
  const [progress, setProgress] = useState(0);
  const [index, setIndex] = useState(0);
  const [total, setTotal] = useState(0);
  const sentences = useRef<string[]>([]);
  const units = useRef<SpeechUnit[]>([]);
  const rate = useRef(1);
  const voice = useRef<SpeechSynthesisVoice | null>(null);
  const runId = useRef(0);
  const audio = useRef<HTMLAudioElement | null>(null);
  const neural = useRef<Session | null>(null);
  const cache = useRef(new Map<number, Promise<string>>());

  useEffect(() => {
    if (typeof window === "undefined") return;
    const hasNeural = typeof WebAssembly === "object" && typeof Worker === "function";
    const hasSystem = "speechSynthesis" in window;
    setSupported(hasNeural || hasSystem);
    if (!hasSystem) return;
    const load = () => { voice.current = pickNewsVoice(window.speechSynthesis.getVoices()); };
    load();
    window.speechSynthesis.addEventListener("voiceschanged", load);
    return () => { window.speechSynthesis.removeEventListener("voiceschanged", load); window.speechSynthesis.cancel(); };
  }, []);

  const clearCache = () => {
    for (const p of cache.current.values()) void p.then((u) => URL.revokeObjectURL(u)).catch(() => {});
    cache.current.clear();
  };
  useEffect(() => () => { runId.current++; audio.current?.pause(); clearCache(); }, []);

  const clip = (n: number) => {
    let p = cache.current.get(n);
    if (!p && neural.current && n < sentences.current.length) {
      p = neural.current.predict(sentences.current[n] ?? "").then((b) => URL.createObjectURL(b));
      cache.current.set(n, p);
    }
    return p;
  };

  const speakSystemRef = useRef<(i: number) => void>(() => {});
  const speakSystemFrom = useCallback((i: number) => {
    const synth = window.speechSynthesis;
    const id = ++runId.current;
    synth.cancel();
    const next = (n: number) => {
      if (id !== runId.current) return;
      if (n >= sentences.current.length) { setState("idle"); setIndex(0); return; }
      setIndex(n);
      const u = new SpeechSynthesisUtterance(sentences.current[n]);
      if (voice.current) { u.voice = voice.current; u.lang = voice.current.lang; } else u.lang = isAppleMobile() ? "hi-IN" : "ne-NP"; // iOS has no Nepali voice; its Hindi voice reads Devanagari
      const unit = units.current[n];
      u.rate = rate.current * (unit?.pace ?? 0.95); u.pitch = 1;
      u.onend = () => window.setTimeout(() => next(n + 1), unit?.pause ?? pauseAfter(sentences.current[n] ?? "", n));
      u.onerror = () => { if (id === runId.current) next(n + 1); };
      synth.speak(u);
    };
    setState("playing");
    next(i);
  }, []);
  speakSystemRef.current = speakSystemFrom;

  const speakNeuralFrom = useCallback((i: number) => {
    const id = ++runId.current;
    audio.current?.pause();
    let failures = 0;
    const next = async (n: number) => {
      if (id !== runId.current) return;
      if (n >= sentences.current.length) { setState("idle"); setIndex(0); return; }
      setIndex(n);
      try {
        const url = await clip(n);
        if (!url || id !== runId.current) return;
        void clip(n + 1)?.catch(() => {}); // prepare the next sentence while this one plays
        const a = audio.current ?? (audio.current = new Audio());
        const unit = units.current[n];
        a.src = url; a.playbackRate = rate.current * (unit?.pace ?? ANCHOR_PACE); a.preservesPitch = true;
        a.onended = () => window.setTimeout(() => void next(n + 1), unit?.pause ?? pauseAfter(sentences.current[n] ?? "", n));
        setState("playing");
        await a.play();
        failures = 0;
      } catch {
        if (id !== runId.current) return;
        // Two failures in a row: this device cannot run the neural voice, so continue with the system voice.
        if (++failures >= 2 && "speechSynthesis" in window) { neural.current = null; setEngine("system"); speakSystemRef.current(n); return; }
        void next(n + 1);
      }
    };
    void next(i);
  }, []);

  const speakFrom = useCallback((i: number) => (neural.current ? speakNeuralFrom(i) : speakSystemFrom(i)), [speakNeuralFrom, speakSystemFrom]);

  /**
   * Mobile browsers only allow sound that starts inside the tap itself. Before any download we play a
   * silent clip on the reader's audio element and queue a silent utterance, so the later, delayed
   * playback is allowed on iPhone, iPad and Android as well as desktop.
   */
  const unlockAudio = () => {
    try {
      const a = audio.current ?? (audio.current = new Audio());
      a.setAttribute("playsinline", ""); a.preload = "auto";
      a.src = SILENT_WAV; void a.play().catch(() => {});
    } catch { /* no audio element support */ }
    try {
      if ("speechSynthesis" in window) {
        const u = new SpeechSynthesisUtterance(" "); u.volume = 0;
        window.speechSynthesis.cancel(); window.speechSynthesis.speak(u);
      }
    } catch { /* no system voice */ }
  };

  const play = useCallback(async () => {
    if (!supported) return;
    if (state === "paused") {
      if (engine === "neural") void audio.current?.play().catch(() => {}); else window.speechSynthesis.resume();
      setState("playing"); return;
    }
    const text = getText();
    units.current = speechUnits(text, isAppleMobile() ? 100 : 120); // short pieces: browsers stall on long utterances
    sentences.current = units.current.map((u) => u.text);
    setTotal(sentences.current.length);
    if (!sentences.current.length) return;
    unlockAudio();
    clearCache();
    setState("loading"); setProgress(0);
    const id = ++runId.current;
    try {
      if (isAppleMobile() && "speechSynthesis" in window) throw new Error("apple-mobile");
      const vid = neuralVoiceFor(text);
      // One retry for a dropped download; if the voice is still not ready in time, start with the system voice
      // (the download keeps going and the next play uses the natural voice).
      const load = neuralSession(vid, setProgress).catch(() => neuralSession(vid, setProgress));
      neural.current = "speechSynthesis" in window ? await withTimeout(load, NEURAL_WAIT_MS) : await load;
      setEngine("neural");
    } catch {
      neural.current = null;
      setEngine("system");
      if (!("speechSynthesis" in window)) { if (id === runId.current) setState("idle"); return; }
    }
    if (id === runId.current) speakFrom(0);
  }, [supported, state, engine, getText, speakFrom]);

  const pause = useCallback(() => {
    if (engine === "neural") audio.current?.pause(); else window.speechSynthesis.pause();
    setState("paused");
  }, [engine]);
  const stop = useCallback(() => {
    runId.current++; audio.current?.pause();
    if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    setState("idle"); setIndex(0);
  }, []);
  const seek = useCallback((i: number) => { if (sentences.current.length) speakFrom(Math.max(0, Math.min(i, sentences.current.length - 1))); }, [speakFrom]);
  const setRate = useCallback((r: number) => {
    rate.current = r;
    if (engine === "neural") { if (audio.current) audio.current.playbackRate = r * ANCHOR_PACE; }
    else if (state === "playing") speakFrom(index);
  }, [engine, state, index, speakFrom]);

  return { supported, state, engine, progress, index, total, play, pause, stop, seek, setRate };
}
