import { decodeHTML } from "entities";

/** Decode feed text (including double-encoded entities), never article HTML. */
export function decodeNewsText(raw: string): string {
  let text = raw;
  for (let i = 0; i < 3; i++) {
    const decoded = decodeHTML(text);
    if (decoded === text) break;
    text = decoded;
  }
  return text;
}