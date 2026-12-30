/** Reads symbols and abbreviations the way a Nepali news anchor says them, and drops things nobody reads aloud. */
const SPOKEN: [RegExp, string][] = [
  [/https?:\/\/\S+/g, " "],
  [/[\u{1F300}-\u{1FAFF}\u{2600}-\u{27BF}]/gu, " "],
  [/रु\.\s?/g, "रुपैयाँ "], [/डा\.\s?/g, "डाक्टर "], [/प्रा\.\s?/g, "प्राध्यापक "],
  [/नं\.\s?/g, "नम्बर "], [/वि\.\s?सं\.?/g, "विक्रम संवत "], [/ई\.\s?सं\.?/g, "इस्वी संवत "],
  [/\s?%/g, " प्रतिशत"], [/&/g, " र "], [/\s[-–—]\s/g, ", "],
  [/[()[\]{}"“”‘’'«»*#_|/\\]+/g, " "],
  [/([।?!])\1+/g, "$1"], [/\.{2,}|…/g, ", "],
];
export function normalizeForSpeech(text: string): string {
  let t = text;
  for (const [re, to] of SPOKEN) t = t.replace(re, to);
  return t.replace(/[ \t]+/g, " ").replace(/ *\n */g, "\n").trim();
}

/** Splits a long sentence into natural breath groups at commas or Nepali joining words, never mid-word. */
function breathGroups(p: string, max = 160): string[] {
  if (p.length <= max) return [p];
  const out: string[] = [];
  let rest = p;
  while (rest.length > max) {
    const win = rest.slice(0, max);
    const comma = win.lastIndexOf(",");
    const joiner = Math.max(...[" तर ", " भने ", " र ", " भन्दै ", " पनि ", " and ", " but "].map((w) => win.lastIndexOf(w)));
    const space = win.lastIndexOf(" ");
    const cut = comma > 60 ? comma + 1 : joiner > 60 ? joiner : space > 60 ? space : max;
    out.push(rest.slice(0, cut).trim()); rest = rest.slice(cut).trim();
  }
  if (rest) out.push(rest);
  return out;
}

/** Splits text into short spoken sentences on danda, ?, ! and full stops, keeping each under a breath length. */
export function splitSentences(text: string): string[] {
  return speechUnits(text).map((u) => u.text);
}

export type SpeechUnit = { text: string; pause: number; pace: number };

/** Small deterministic variation so delivery never sounds metronomic, but replays sound identical. */
const jitter = (seed: string, spread: number) => {
  let h = 0; for (let i = 0; i < seed.length; i++) h = (h * 31 + seed.charCodeAt(i)) | 0;
  return ((Math.abs(h) % 1000) / 1000 - 0.5) * 2 * spread;
};

/**
 * Turns article text into spoken units with anchor-style timing: a slower headline and a beat after it,
 * a breath at commas, a fuller stop at danda, a longer rest between paragraphs, and slight pace variation.
 */
export function speechUnits(text: string, maxChunk = 160): SpeechUnit[] {
  const units: SpeechUnit[] = [];
  const paragraphs = normalizeForSpeech(text).split(/\n+/).map((x) => x.trim()).filter(Boolean);
  paragraphs.forEach((para, pi) => {
    // A full stop inside a decimal is not a sentence boundary.
    const sentences = para.split(/(?<=[।?!])\s*|(?<![0-9०-९])(?<=\.)\s+|(?<=[0-9०-९]\.)\s+(?![0-9०-९])/u).map((x) => x.trim()).filter(Boolean);
    sentences.forEach((sent, si) => {
      const groups = breathGroups(sent, maxChunk);
      groups.forEach((g, gi) => {
        const lastInSentence = gi === groups.length - 1;
        const lastInPara = lastInSentence && si === sentences.length - 1;
        const first = units.length === 0;
        // A breath-group is still one sentence: avoid a full restart or slow-down at each short chunk.
        let pause = lastInSentence ? (/\?\s*$/.test(g) ? 420 : 360) : /,\s*$/.test(g) ? 150 : 80;
        if (lastInPara && pi < paragraphs.length - 1) pause = 700;
        if (first) pause = 650;
        pause = Math.round(pause + jitter(g, pause * 0.15));
        // Headline slower and deliberate; short sentences a touch slower; long ones flow a little quicker.
        let pace = pi === 0 ? 0.9 : sent.length < 50 ? 0.94 : 0.97;
        // Every chunk in the same sentence shares its pace, keeping the spoken thought coherent.
        pace = Math.round((pace + jitter(sent + "p", 0.008)) * 1000) / 1000;
        units.push({ text: g, pause, pace });
      });
    });
  });
  return units;
}

/** Calm newsroom delivery: slightly slower than raw synthesis, with editorial pauses. */
export const ANCHOR_PACE = 0.94;
export function pauseAfter(sentence: string, n: number): number {
  if (n === 0) return 650; // after the headline
  if (/[।.!?]\s*$/.test(sentence)) return 360; // full stop / danda
  return 170; // breath between clauses
}

