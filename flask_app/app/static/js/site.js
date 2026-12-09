document.addEventListener("DOMContentLoaded", () => {
  const open = (id) => document.getElementById(id)?.classList.remove("hidden");
  const shut = (id) => document.getElementById(id)?.classList.add("hidden");
  document.querySelectorAll("[data-open]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-open") === "menu" ? "menu-dialog" : btn.getAttribute("data-open") === "search" ? "search-dialog" : btn.getAttribute("data-open") === "admin-nav" ? "admin-nav" : btn.getAttribute("data-open");
      const el = document.getElementById(id);
      if (!el) return;
      el.classList.toggle("hidden");
      if (id === "menu-dialog" || id === "search-dialog" || id === "admin-nav") el.classList.add("grid");
    });
  });
  document.querySelectorAll("[data-close]").forEach((el) => el.addEventListener("click", () => {
    el.closest("[role='dialog'], #menu-dialog, #search-dialog, #admin-nav, #popup-ad, #video-dialog, #story-viewer")?.classList.add("hidden");
  }));
  document.addEventListener("keydown", (event) => {
    if (event.key === "/" && !event.metaKey && !event.ctrlKey && !event.altKey) {
      const t = event.target;
      if (t && (t.closest("input, textarea, select") || t.isContentEditable)) return;
      if (document.querySelector("[data-hide-search]")) return;
      event.preventDefault();
      document.getElementById("search-dialog")?.classList.remove("hidden");
    }
    if (event.key === "Escape") ["menu-dialog", "search-dialog", "admin-nav", "popup-ad", "video-dialog", "story-viewer"].forEach((id) => document.getElementById(id)?.classList.add("hidden"));
  });
  document.querySelector("[data-rail-next]")?.addEventListener("click", () => {
    document.getElementById("category-rail")?.scrollBy({ left: 180, behavior: "smooth" });
  });
  const track = document.getElementById("latest-track");
  document.querySelector("[data-carousel='next']")?.addEventListener("click", () => track?.scrollBy({ left: track.clientWidth * 0.8, behavior: "smooth" }));
  document.querySelector("[data-carousel='prev']")?.addEventListener("click", () => track?.scrollBy({ left: -track.clientWidth * 0.8, behavior: "smooth" }));
  document.querySelectorAll("[data-province]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.getAttribute("data-province");
      document.querySelectorAll("[data-province]").forEach((b) => b.className = b.className.replace("border-accent bg-accent text-accent-foreground", "border-border bg-card text-muted-foreground"));
      btn.className = btn.className.replace("border-border bg-card text-muted-foreground", "border-accent bg-accent text-accent-foreground");
      document.querySelectorAll("[data-province-panel]").forEach((panel) => panel.classList.toggle("hidden", panel.getAttribute("data-province-panel") !== id));
    });
  });
  const sizes = [18, 20, 22, 24, 26, 28, 30, 32, 34, 36];
  const body = document.getElementById("article-body");
  const title = document.getElementById("article-title");
  let level = Number(localStorage.getItem("article-font-level") || 1);
  const applyFont = () => {
    level = Math.max(0, Math.min(sizes.length - 1, level));
    const px = sizes[level];
    if (body) body.style.setProperty("--article-fs", px + "px");
    if (title) {
      const scale = 1 + ((px / 20) - 1) * 0.4;
      title.style.fontSize = scale + "em";
    }
    localStorage.setItem("article-font-level", String(level));
  };
  if (body) applyFont();
  document.querySelectorAll("[data-font]").forEach((btn) => btn.addEventListener("click", () => { level += Number(btn.getAttribute("data-font")); applyFont(); }));
  document.querySelectorAll("[data-copy]").forEach((btn) => btn.addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(btn.getAttribute("data-copy") || location.href); } catch (e) { /* ignore */ }
  }));
  document.querySelector("[data-toggle-pw]")?.addEventListener("click", () => {
    const input = document.getElementById("password");
    if (!input) return;
    input.type = input.type === "password" ? "text" : "password";
  });
  document.querySelectorAll("[data-auth-tab]").forEach((btn) => btn.addEventListener("click", () => {
    const mode = btn.getAttribute("data-auth-tab");
    const field = document.getElementById("auth-mode");
    if (field) field.value = mode;
    document.getElementById("name-wrap")?.classList.toggle("hidden", mode !== "signup");
    document.getElementById("forgot-wrap")?.classList.toggle("hidden", mode !== "signin");
    const heading = document.getElementById("auth-heading");
    const submit = document.getElementById("submit-label");
    if (heading) heading.textContent = mode === "signin" ? "फेरि स्वागत छ" : "नयाँ खाता खोल्नुहोस्";
    if (submit) submit.textContent = mode === "signin" ? "लगइन गर्नुहोस्" : "खाता खोल्नुहोस्";
    document.querySelectorAll("[data-auth-tab]").forEach((b) => {
      b.classList.toggle("bg-primary", b === btn);
      b.classList.toggle("text-primary-foreground", b === btn);
      b.classList.toggle("shadow-xs", b === btn);
    });
  }));
  document.getElementById("lang-toggle")?.addEventListener("click", () => {
    document.querySelectorAll("[data-np]").forEach((el) => el.classList.toggle("hidden"));
    document.querySelectorAll("[data-en]").forEach((el) => el.classList.toggle("hidden"));
  });
  const popup = document.getElementById("popup-ad");
  if (popup) {
    const last = Number(localStorage.getItem("popup-ad-seen") || 0);
    if (Date.now() - last > 86400000) {
      setTimeout(() => popup.classList.remove("hidden"), 2500);
      popup.classList.add("grid");
      let left = 5;
      const count = document.getElementById("popup-count");
      const close = () => { localStorage.setItem("popup-ad-seen", String(Date.now())); popup.classList.add("hidden"); };
      document.getElementById("popup-close")?.addEventListener("click", close);
      popup.addEventListener("click", (e) => { if (e.target === popup) close(); });
      const tick = setInterval(() => { left -= 1; if (count) count.textContent = Math.max(left, 0) + " सेकेन्डमा बन्द हुन्छ"; if (left <= 0) { clearInterval(tick); close(); } }, 1000);
    }
  }
  document.getElementById("sticky-close")?.addEventListener("click", () => document.getElementById("sticky-ad")?.remove());
  const stories = (() => { try { return JSON.parse(document.getElementById("story-data")?.textContent || "[]"); } catch (e) { return []; } })();
  let storyIndex = 0, slideIndex = 0;
  const viewer = document.getElementById("story-viewer");
  const showStory = () => {
    const slides = stories[storyIndex] || [];
    const slide = slides[slideIndex] || {};
    const img = document.getElementById("story-image");
    if (img) img.src = slide.image || "";
    const cap = document.getElementById("story-caption");
    if (cap) cap.textContent = slide.caption || "";
    viewer?.classList.remove("hidden");
    viewer?.classList.add("grid");
  };
  document.querySelectorAll("[data-story]").forEach((btn) => btn.addEventListener("click", () => { storyIndex = Number(btn.getAttribute("data-story")); slideIndex = 0; showStory(); }));
  document.querySelector("[data-story-close]")?.addEventListener("click", () => viewer?.classList.add("hidden"));
  document.querySelector("[data-story-next]")?.addEventListener("click", () => {
    const slides = stories[storyIndex] || [];
    if (slideIndex + 1 < slides.length) slideIndex += 1; else if (storyIndex + 1 < stories.length) { storyIndex += 1; slideIndex = 0; } else { viewer?.classList.add("hidden"); return; }
    showStory();
  });
  document.querySelector("[data-story-prev]")?.addEventListener("click", () => { if (slideIndex > 0) slideIndex -= 1; else if (storyIndex > 0) { storyIndex -= 1; slideIndex = 0; } showStory(); });
  const videoDialog = document.getElementById("video-dialog");
  document.querySelectorAll("[data-video]").forEach((btn) => btn.addEventListener("click", () => {
    const url = btn.getAttribute("data-video") || "";
    const frame = document.getElementById("video-frame");
    const yt = url.match(/(?:v=|youtu\.be\/|embed\/)([\w-]{6,})/);
    if (frame) frame.innerHTML = yt ? `<iframe class="h-full w-full" src="https://www.youtube-nocookie.com/embed/${yt[1]}?autoplay=1" allowfullscreen title=""></iframe>` : `<video class="h-full w-full" src="${url}" controls autoplay></video>`;
    const title = document.getElementById("video-title");
    if (title) title.textContent = btn.getAttribute("data-video-title") || "";
    videoDialog?.classList.remove("hidden");
    videoDialog?.classList.add("grid");
  }));
  document.querySelector("[data-video-close]")?.addEventListener("click", () => { videoDialog?.classList.add("hidden"); const frame = document.getElementById("video-frame"); if (frame) frame.innerHTML = ""; });
  document.querySelectorAll("[data-ad-id]").forEach((el) => {
    const body = new FormData();
    body.set("slot", el.getAttribute("data-ad-slot") || "");
    body.set("ad_id", el.getAttribute("data-ad-id") || "");
    const token = document.querySelector('meta[name="csrf"]')?.content || document.querySelector("input[name=csrf]")?.value;
    if (token) body.set("csrf", token);
    fetch("/ad/impression", { method: "POST", body }).catch(() => {});
  });
  const editor = document.getElementById("editor-surface");
  const htmlBox = document.getElementById("editor-html");
  const preview = document.getElementById("editor-preview");
  const modeButtons = document.querySelectorAll("[data-editor-mode]");
  const setMode = (mode) => {
    if (!editor || !htmlBox) return;
    if (mode !== "html") htmlBox.value = editor.innerHTML;
    if (mode === "write" || mode === "split") editor.innerHTML = htmlBox.value;
    if (preview && (mode === "preview" || mode === "split")) preview.innerHTML = htmlBox.value;
    document.getElementById("content-field").value = htmlBox.value;
    ["write", "html", "split", "preview"].forEach((name) => {
      document.getElementById("pane-" + name)?.classList.toggle("hidden", mode === "write" ? name !== "write" : mode === "html" ? name !== "html" : mode === "preview" ? name !== "preview" : name === "preview");
    });
    if (mode === "split") { document.getElementById("pane-write")?.classList.remove("hidden"); document.getElementById("pane-html")?.classList.remove("hidden"); }
  };
  modeButtons.forEach((btn) => btn.addEventListener("click", () => setMode(btn.getAttribute("data-editor-mode"))));
  editor?.addEventListener("input", () => { if (htmlBox) htmlBox.value = editor.innerHTML; const field = document.getElementById("content-field"); if (field) field.value = editor.innerHTML; });
  htmlBox?.addEventListener("input", () => { const field = document.getElementById("content-field"); if (field) field.value = htmlBox.value; });
  document.querySelector("[data-editor-cmd]")?.addEventListener("click", (event) => {
    const cmd = event.target?.getAttribute?.("data-editor-cmd");
    if (!cmd) return;
    document.execCommand(cmd, false, cmd === "createLink" ? prompt("Link") : cmd === "insertImage" ? prompt("Image URL") : null);
    editor?.dispatchEvent(new Event("input"));
  });
});
