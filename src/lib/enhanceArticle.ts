/** Adds interactivity to saved article blocks (lazy YouTube, tabs, copy, TOC, gallery). Returns cleanup. */
export function enhanceArticle(root: HTMLElement | null): () => void {
  if (!root) return () => {};
  const offs: (() => void)[] = [];
  const on = (el: Element, ev: string, fn: (e: Event) => void) => {
    el.addEventListener(ev, fn);
    offs.push(() => el.removeEventListener(ev, fn));
  };

  // Lazy YouTube: load iframe only when clicked
  root.querySelectorAll<HTMLElement>(".ok-yt").forEach((el) => {
    const id = el.getAttribute("title") ?? "";
    if (!/^[\w-]{6,}$/.test(id)) return;
    el.setAttribute("role", "button");
    el.setAttribute("aria-label", "भिडियो चलाउनुहोस्");
    on(el, "click", () => {
      el.outerHTML = `<div class="ok-embed"><iframe src="https://www.youtube-nocookie.com/embed/${id}?autoplay=1" title="भिडियो" allow="autoplay; encrypted-media" allowfullscreen></iframe></div>`;
    });
  });

  // Heading ids + table of contents
  const heads = Array.from(root.querySelectorAll<HTMLElement>("h2, h3, h4"));
  heads.forEach((h, i) => { if (!h.id) h.id = `section-${i + 1}`; });
  root.querySelectorAll<HTMLElement>(".ok-toc").forEach((toc) => {
    if (!heads.length) { toc.remove(); return; }
    toc.innerHTML = `<strong>विषयसूची</strong><ol>${heads
      .map((h) => `<li class="lvl-${h.tagName[1]}"><a href="#${h.id}">${h.textContent ?? ""}</a></li>`)
      .join("")}</ol>`;
  });

  // Code tabs + copy buttons
  root.querySelectorAll<HTMLElement>(".ok-codetabs").forEach((box) => {
    const tabs = Array.from(box.querySelectorAll<HTMLElement>(":scope > .ok-codetab"));
    if (!tabs.length) return;
    const bar = document.createElement("div");
    bar.className = "ok-codetabs-bar";
    tabs.forEach((t, i) => {
      const b = document.createElement("button");
      b.type = "button";
      b.textContent = t.getAttribute("title") || `ट्याब ${i + 1}`;
      b.onclick = () => select(i);
      bar.appendChild(b);
    });
    const select = (i: number) => {
      tabs.forEach((t, j) => (t.hidden = i !== j));
      bar.querySelectorAll("button").forEach((b, j) => b.classList.toggle("active", i === j));
    };
    box.prepend(bar);
    select(0);
    offs.push(() => bar.remove());
  });
  root.querySelectorAll<HTMLElement>("pre").forEach((pre) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ok-copy";
    b.textContent = "कपी";
    b.onclick = () => {
      void navigator.clipboard?.writeText(pre.innerText.replace(/कपी(गरियो)?$/, "").trim());
      b.textContent = "कपी गरियो";
      setTimeout(() => (b.textContent = "कपी"), 1500);
    };
    pre.appendChild(b);
    offs.push(() => b.remove());
  });

  // Gallery "show all"
  root.querySelectorAll<HTMLElement>(".ok-showall").forEach((g) => {
    const imgs = g.querySelectorAll("img");
    if (imgs.length <= 6) return;
    g.classList.add("collapsed");
    const b = document.createElement("button");
    b.type = "button";
    b.className = "ok-showall-btn";
    b.textContent = `सबै ${imgs.length} फोटो हेर्नुहोस्`;
    b.onclick = () => { g.classList.remove("collapsed"); b.remove(); };
    g.after(b);
    offs.push(() => b.remove());
  });

  return () => offs.forEach((f) => f());
}
