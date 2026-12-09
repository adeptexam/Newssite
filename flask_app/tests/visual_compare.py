"""Screenshot the React dev server and the Flask port and compare them.

Run both apps first:
  React  http://127.0.0.1:5173
  Flask  http://127.0.0.1:5000
"""

import json
from pathlib import Path

from PIL import Image, ImageChops, ImageDraw, ImageOps
from playwright.sync_api import sync_playwright

REACT = "http://127.0.0.1:5173"
FLASK = "http://127.0.0.1:5000"
OUT = Path("/opt/cursor/artifacts/visual")
OUT.mkdir(parents=True, exist_ok=True)

PAGES = [
    ("home", "/"),
    ("latest", "/latest"),
    ("search", "/search?q=%E0%A4%95%E0%A4%BE%E0%A4%A0%E0%A4%AE%E0%A4%BE%E0%A4%A1%E0%A5%8C%E0%A4%82"),
    ("category", "/category/politics"),
    ("post", "/post/texas-science-and-it-exhibition-2083-begins"),
    ("about", "/about"),
    ("contact", "/contact"),
    ("privacy", "/privacy"),
    ("terms", "/terms"),
    ("advertise", "/advertise"),
    ("auth", "/auth"),
    ("missing", "/this-page-does-not-exist"),
]
WIDTHS = [("desktop", 1280), ("tablet", 768), ("mobile", 390)]

FREEZE = """
*, *::before, *::after { animation: none !important; transition: none !important; caret-color: transparent !important; }
"""


def shot(page, path):
    page.screenshot(path=str(path), full_page=False, animations="disabled")


def diff_ratio(a_path, b_path, out_path):
    a = Image.open(a_path).convert("RGB")
    b = Image.open(b_path).convert("RGB")
    w = min(a.width, b.width)
    h = min(a.height, b.height)
    a = a.crop((0, 0, w, h))
    b = b.crop((0, 0, w, h))
    delta = ImageChops.difference(a, b)
    hist = delta.convert("L").histogram()
    changed = sum(hist[12:])  # ignore tiny antialias noise
    total = w * h
    ratio = changed / total if total else 0
    side = Image.new("RGB", (w * 2 + 8, h), (255, 255, 255))
    side.paste(a, (0, 0))
    side.paste(b, (w + 8, 0))
    draw = ImageDraw.Draw(side)
    draw.text((8, 8), "React", fill=(180, 0, 0))
    draw.text((w + 16, 8), "Flask", fill=(0, 70, 140))
    side.save(out_path, optimize=True)
    return round(ratio, 4)


def fonts(page):
    return page.evaluate(
        """() => {
          const pick = (sel) => {
            const el = document.querySelector(sel);
            if (!el) return null;
            const s = getComputedStyle(el);
            return {sel, family: s.fontFamily, weight: s.fontWeight, size: s.fontSize};
          };
          return {
            body: pick('body'),
            h1: pick('h1'),
            h2: pick('h2'),
            nav: pick('nav a, nav button'),
          };
        }"""
    )


def main():
    report = []
    with sync_playwright() as p:
        browser = p.chromium.launch(channel="chrome", headless=True)
        for width_name, width in WIDTHS:
            for name, path in PAGES:
                row = {"page": name, "path": path, "width": width_name}
                contexts = {}
                shots = {}
                for label, origin in (("react", REACT), ("flask", FLASK)):
                    ctx = browser.new_context(viewport={"width": width, "height": 900}, device_scale_factor=1)
                    ctx.add_init_script(
                        "localStorage.setItem('popup-ad-seen', String(Date.now()));"
                        "localStorage.setItem('article-font-level','1');"
                    )
                    page = ctx.new_page()
                    try:
                        page.goto(origin + path, wait_until="domcontentloaded", timeout=45000)
                        page.add_style_tag(content=FREEZE)
                        # The React shell holds a skeleton for up to 4s while ad metadata loads.
                        page.wait_for_timeout(4500)
                        try:
                            page.wait_for_selector("nav[aria-label='मुख्य नेभिगेसन'], h1", timeout=12000)
                        except Exception:
                            pass
                        page.wait_for_timeout(600)
                        dest = OUT / f"{name}-{width_name}-{label}.png"
                        shot(page, dest)
                        shots[label] = dest
                        row[label + "_fonts"] = fonts(page)
                        row[label + "_status"] = "ok"
                    except Exception as exc:  # noqa: BLE001
                        row[label + "_status"] = str(exc)[:240]
                    finally:
                        ctx.close()
                if "react" in shots and "flask" in shots:
                    row["diff"] = diff_ratio(shots["react"], shots["flask"], OUT / f"{name}-{width_name}-side.png")
                report.append(row)
                print(name, width_name, row.get("diff"), row.get("react_status"), row.get("flask_status"))
        browser.close()
    (OUT / "report.json").write_text(json.dumps(report, ensure_ascii=False, indent=2))
    print("wrote", OUT / "report.json")


if __name__ == "__main__":
    main()
