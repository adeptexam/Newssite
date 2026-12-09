"""Offline article audio and editorial ranking. No paid API and no network."""

from __future__ import annotations

import re
import shutil
import subprocess
import wave
from pathlib import Path

STOP = {
    "र", "छ", "छन्", "छु", "हो", "होस्", "भएको", "भएका", "भने", "लाई", "ले", "को", "का", "की",
    "मा", "बाट", "तथा", "यो", "त्यो", "एक", "पनि", "छैन", "गर्न", "गर्ने", "भएकोछ", "आज",
    "the", "and", "for", "with", "that", "this", "from", "are", "was", "were",
}


def plain(html: str) -> str:
    text = re.sub(r"<(script|style)[\s\S]*?</\1>", " ", html or "", flags=re.I)
    text = re.sub(r"</(p|h\d|li|div)>", "। ", text, flags=re.I)
    text = re.sub(r"<[^>]*>", " ", text)
    text = text.replace("&nbsp;", " ").replace("&amp;", "&")
    text = re.sub(r"&[a-z]+;", " ", text)
    text = re.sub(r"(।\s*)+", "। ", text)
    return re.sub(r"\s+", " ", text).strip()


def sentences(text: str) -> list[str]:
    parts = re.findall(r"[^।.!?]+[।.!?]*", text or "")
    return [part.strip() for part in parts if part.strip()]


def summarize(text: str) -> str:
    chosen = sentences(text)[:3]
    return " ".join(chosen)[:350].strip()


def keywords(text: str, limit: int = 8) -> list[str]:
    counts: dict[str, int] = {}
    for word in re.findall(r"[\u0900-\u097F]{2,}|[A-Za-z]{3,}", text or ""):
        word = word.strip("।॥.,;:!?")
        if len(word) < 2:
            continue
        key = word.lower() if word.isascii() else word
        if key in STOP:
            continue
        counts[key] = counts.get(key, 0) + 1
    ranked = sorted(counts, key=lambda item: (-counts[item], item))
    return ranked[:limit]


def headlines(title: str, text: str, keys: list[str]) -> list[str]:
    first = sentences(text)
    lead = (first[0] if first else title or "समाचार").strip(" ।")
    options = [title.strip(), lead, f"{keys[0]} — {lead}" if keys else lead]
    unique: list[str] = []
    for option in options:
        clipped = option.strip()[:90].strip(" ।-—")
        if clipped and clipped not in unique:
            unique.append(clipped)
    return unique[:3]


def rank_article(text: str, title: str = "") -> dict:
    body = plain(text)
    keys = keywords(f"{title} {body}")
    return {
        "headlines": headlines(title, body, keys),
        "summary": summarize(body)[:400],
        "keywords": keys,
    }


def _voice(text: str) -> str:
    latin = len(re.findall(r"[A-Za-z]", text))
    devanagari = len(re.findall(r"[\u0900-\u097F]", text))
    return "en" if latin > devanagari * 2 else "ne"


def synthesize(text: str, dest: Path) -> float:
    binary = shutil.which("espeak-ng") or shutil.which("espeak")
    if not binary:
        raise RuntimeError("espeak-ng is not installed")
    spoken = (text or "समाचार").strip()[:7000]
    chunks: list[str] = []
    current = ""
    for sentence in sentences(spoken) or [spoken]:
        if len(current) + len(sentence) > 450 and current:
            chunks.append(current.strip())
            current = ""
        current += sentence + " "
    if current.strip():
        chunks.append(current.strip())
    chunks = chunks[:16] or ["समाचार"]
    dest.parent.mkdir(parents=True, exist_ok=True)
    parts: list[Path] = []
    try:
        for index, chunk in enumerate(chunks):
            part = dest.with_name(f"{dest.stem}.part{index}.wav")
            subprocess.run(
                [binary, "-v", _voice(chunk), "-s", "132", "-w", str(part), chunk],
                check=True,
                capture_output=True,
            )
            parts.append(part)
        with wave.open(str(parts[0])) as first:
            params = first.getparams()
            frames = [first.readframes(first.getnframes())]
        for part in parts[1:]:
            with wave.open(str(part)) as later:
                frames.append(later.readframes(later.getnframes()))
        with wave.open(str(dest), "w") as output:
            output.setparams(params)
            for block in frames:
                output.writeframes(block)
    finally:
        for part in parts:
            part.unlink(missing_ok=True)
    with wave.open(str(dest)) as ready:
        rate = ready.getframerate() or 1
        return ready.getnframes() / float(rate)
