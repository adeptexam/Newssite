import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import DOMPurify from "dompurify";
import {
  Bold, Italic, Underline, Strikethrough, List, ListOrdered, Quote, Link2, Unlink,
  Image as ImageIcon, Undo2, Redo2, Code2, Eraser, AlignLeft, AlignCenter, AlignRight, AlignJustify,
  Minus, Maximize2, Minimize2, Youtube, Indent, Outdent, Highlighter, Subscript, Superscript,
  Images, LayoutGrid, MousePointerClick, Download, StickyNote, Info, CheckCircle2, AlertTriangle, OctagonAlert,
  Table2, FileCode2, PanelsTopLeft, EyeOff, ListCollapse, ListTree, CaseSensitive, Eye, Columns2, PenLine,
  Copy, Wand2, type LucideIcon,
} from "lucide-react";
import { toast } from "sonner";
import { BLOCKS } from "@/lib/editorBlocks";
import { askForm, EditorDialogHost } from "@/components/editor/MediaDialogs";
import EditorToolbar, { type ToolbarApi } from "@/components/editor/EditorToolbar";

export const sanitizeHtml = (html: string) =>
  DOMPurify.sanitize(html, {
    ALLOWED_TAGS: [
      "p","br","strong","b","em","i","u","s","sub","sup","mark","h1","h2","h3","h4","h5","h6","ul","ol","li",
      "blockquote","a","img","figure","figcaption","hr","span","div","code","pre",
      "table","thead","tbody","tr","th","td","iframe","details","summary","video","source",
    ],
    ALLOWED_ATTR: [
      "href","target","rel","src","alt","title","class","style","loading","id","open",
      "allow","allowfullscreen","frameborder","width","height","controls","preload","playsinline","poster","type",
    ],
    ALLOWED_URI_REGEXP: /^(?:https?:|mailto:|tel:|#|data:image\/)/i,
  });

/** Plain text (legacy posts) → paragraphs. */
export const toHtml = (value?: string | null | undefined) => {
  const raw = (value ?? "").trim();
  if (!raw) return "";
  if (/<\/?[a-z][\s\S]*>/i.test(raw)) return sanitizeHtml(raw);
  return raw
    .split(/\n{2,}/)
    .filter(Boolean)
    .map((p) => `<p>${p.replace(/\n/g, "<br />")}</p>`)
    .join("");
};

interface Props {
  value: string;
  onChange: (html: string) => void;
  label?: string | undefined;
}

type Tool = { icon: LucideIcon; label: string; run: () => void; wide?: boolean | undefined };
type Group = { title: string; tools: Tool[] };
type Mode = "visual" | "html";

const BLOCK_ICONS: Record<string, LucideIcon> = {
  dropcap: CaseSensitive, video: Youtube, image: ImageIcon, grid: LayoutGrid, gallery: Images, youtube: Youtube,
  button: MousePointerClick, download: Download, note: StickyNote, info: Info, success: CheckCircle2,
  warning: AlertTriangle, danger: OctagonAlert, table: Table2, code: Code2, codetabs: FileCode2,
  spoiler: EyeOff, accordion: ListCollapse, toc: ListTree,
};
const INSERT_GROUPS: { title: string; keys: string[] }[] = [
  { title: "Media", keys: ["image", "grid", "gallery", "video", "youtube"] },
  { title: "Text & Notices", keys: ["dropcap", "note", "info", "success", "warning", "danger"] },
  { title: "Structure", keys: ["table", "toc", "accordion", "spoiler"] },
  { title: "Links & Code", keys: ["button", "download", "code", "codetabs"] },
];

/** Indents HTML one block per line for the code view. */
export function formatHtml(html: string): string {
  const blocks = "p|h[1-6]|ul|ol|li|blockquote|div|figure|figcaption|table|thead|tbody|tr|details|summary|pre|hr";
  const flat = html.replace(/>\s+</g, "><").replace(new RegExp(`(<\\/?(?:${blocks})\\b[^>]*>)`, "gi"), "\n$1\n");
  let depth = 0;
  const out: string[] = [];
  for (const raw of flat.split("\n")) {
    const line = raw.trim();
    if (!line) continue;
    const close = /^<\//.test(line);
    const open = new RegExp(`^<(?:${blocks})\\b`, "i").test(line) && !/^<hr/i.test(line) && !/\/>$/.test(line);
    if (close) depth = Math.max(0, depth - 1);
    out.push("  ".repeat(depth) + line);
    if (open && !close) depth++;
  }
  return out.join("\n");
}

const GroupBox = ({ title, children }: { title: string; children: ReactNode }) => (
    <div className="flex shrink-0 flex-col items-stretch border-r border-border/70 px-2.5 last:border-r-0">
      <div className="flex flex-1 flex-nowrap items-center gap-0.5 py-1">{children}</div>
      <span className="pb-0.5 text-center text-[10px] font-semibold uppercase tracking-wide text-muted-foreground">{title}</span>
    </div>
  );

const RichTextEditor = ({ value, onChange, label = "Post Content" }: Props) => {
  const ref = useRef<HTMLDivElement>(null);
  const gutter = useRef<HTMLDivElement>(null);
  const [mode, setMode] = useState<Mode>("visual");
  const [full, setFull] = useState(false);
  const editable = mode === "visual";

  useEffect(() => {
    if (!editable || !ref.current) return;
    if (ref.current.innerHTML !== value) ref.current.innerHTML = value || "";
  }, [value, editable]);

  useEffect(() => {
    if (!full) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setFull(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [full]);

  const saved = useRef<Range | null>(null);
  useEffect(() => {
    const onSel = () => {
      const sel = window.getSelection();
      if (sel?.rangeCount && ref.current?.contains(sel.anchorNode)) saved.current = sel.getRangeAt(0).cloneRange();
    };
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, []);
  const restore = () => {
    const el = ref.current;
    if (!el) return;
    el.focus();
    const sel = window.getSelection();
    if (saved.current && sel && !el.contains(sel.anchorNode)) { sel.removeAllRanges(); sel.addRange(saved.current); }
  };
  const push = () => onChange(sanitizeHtml(ref.current?.innerHTML ?? ""));
  const exec = (cmd: string, arg?: string | undefined) => {
    restore();
    document.execCommand("styleWithCSS", false, "true");
    document.execCommand(cmd, false, arg);
    push();
  };
  const styleSelection = (prop: "fontSize" | "fontFamily", v: string) => {
    restore();
    document.execCommand("styleWithCSS", false, "true");
    if (prop === "fontFamily") document.execCommand("fontName", false, v);
    else {
      document.execCommand("fontSize", false, "7");
      ref.current?.querySelectorAll<HTMLElement>('span[style*="xxx-large"], font[size="7"]').forEach((n) => {
        if (n.tagName === "FONT") { const s = document.createElement("span"); s.innerHTML = n.innerHTML; n.replaceWith(s); s.style.fontSize = v; }
        else n.style.fontSize = v;
      });
    }
    push();
  };
  const transformCase = (m: "upper" | "lower" | "title") => {
    restore();
    const t = window.getSelection()?.toString();
    if (!t) return;
    const out = m === "upper" ? t.toUpperCase() : m === "lower" ? t.toLowerCase() : t.toLowerCase().replace(/\b\p{L}/gu, (c) => c.toUpperCase());
    exec("insertText", out);
  };
  const findReplace = (f: string, r: string, all: boolean) => {
    const el = ref.current;
    if (!el || !f) return 0;
    let n = 0;
    const walker = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes: Text[] = [];
    while (walker.nextNode()) nodes.push(walker.currentNode as Text);
    for (const t of nodes) {
      if (!all && n) break;
      const parts = t.data.split(f);
      if (parts.length < 2) continue;
      if (all) { n += parts.length - 1; t.data = parts.join(r); }
      else { n = 1; t.data = t.data.replace(f, r); }
    }
    if (n) push();
    return n;
  };
  const insert = (html: string) => exec("insertHTML", html);
  const block = async (key: string) => { const h = await BLOCKS.find((b) => b.key === key)?.build(); if (h) insert(h); };
  const addLink = async () => {
    const text = window.getSelection()?.toString() ?? "";
    const f = await askForm({ title: "Insert Link", submit: "Apply Link", fields: [
      { name: "url", label: "Link", type: "url", placeholder: "https://", required: true },
      ...(text ? [] : [{ name: "text", label: "Link Text" }]),
      { name: "tab", label: "Open in new tab", type: "checkbox" },
    ] });
    if (!f) return;
    const rawUrl = (f["url"] ?? "").trim();
    const url = /^(https?:|mailto:|tel:|#)/i.test(rawUrl) ? rawUrl : `https://${rawUrl}`;
    const safe = url.replace(/"/g, "&quot;");
    const label = (text || f["text"] || url).replace(/</g, "&lt;");
    insert(`<a href="${safe}"${f["tab"] ? ' target="_blank" rel="noopener noreferrer"' : ""}>${label}</a>`);
  };


  const stats = useMemo(() => {
    const text = (value || "").replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim();
    const words = text ? text.split(" ").length : 0;
    return { words, chars: text.length, minutes: Math.max(1, Math.round(words / 180)) };
  }, [value]);

  const lineSpacing = (lh: string) => {
    const sel = window.getSelection();
    let node = sel?.anchorNode as HTMLElement | null;
    while (node && node !== ref.current && !(node instanceof HTMLElement && /^(P|H\d|LI|BLOCKQUOTE|DIV)$/.test(node.tagName))) node = node.parentElement;
    if (node && node !== ref.current) { node.style.lineHeight = lh; push(); }
  };

  const api: ToolbarApi = {
    exec, insert, block, addLink, styleSelection, transformCase, findReplace,
    lineSpacing: (lh) => { restore(); lineSpacing(lh); },
    root: () => ref.current, full, toggleFull: () => setFull((v) => !v),
  };  const iconBtn = "inline-flex h-8 w-8 items-center justify-center rounded-md text-foreground/75 transition-colors hover:bg-accent/10 hover:text-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent/40";
  const selectCls = "h-8 rounded-md border border-border bg-background px-2 text-xs font-medium text-foreground focus:border-accent focus:outline-hidden";

  const copyHtml = async () => { await navigator.clipboard.writeText(value); toast.success("HTML copied."); };
  const lines = useMemo(() => Math.max(1, value.split("\n").length), [value]);
  const height = full ? "flex-1 min-h-0" : "min-h-[640px] lg:min-h-[780px]";

  const modes: { key: Mode; label: string; icon: LucideIcon }[] = [
    { key: "visual", label: "Visual", icon: PenLine },
    { key: "html", label: "Code", icon: Code2 },
  ];

  const visualPane = (
    <div ref={ref} contentEditable role="textbox" aria-multiline="true" aria-label={label}
      suppressContentEditableWarning onInput={push} onBlur={push}
      onKeyDown={(e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k") { e.preventDefault(); void addLink(); } }}
      onPaste={(e) => {
        e.preventDefault();
        const html = e.clipboardData.getData("text/html");
        const text = e.clipboardData.getData("text/plain");
        document.execCommand("insertHTML", false, html ? sanitizeHtml(html) : text);
        push();
      }}
      className={`ok-prose ok-editor-canvas px-5 py-5 text-[15px] focus:outline-hidden sm:px-8 ${full ? "h-full overflow-y-auto" : "min-h-[640px] lg:min-h-[780px]"}`} />
  );
  const codePane = (
    <div className={`flex bg-[hsl(var(--foreground)/0.03)] font-mono text-xs leading-6 ${full ? "h-full min-h-0 overflow-hidden" : "min-h-[640px] lg:min-h-[780px]"}`}>
      <div ref={gutter} aria-hidden className="select-none overflow-hidden border-r border-border bg-secondary/60 px-2 py-3 text-right text-muted-foreground/70">
        {Array.from({ length: lines }, (_, i) => <div key={i}>{i + 1}</div>)}
      </div>
      <textarea value={value} onChange={(e) => onChange(e.target.value)} spellCheck={false} aria-label="HTML Content" wrap="off"
        onScroll={(e) => { if (gutter.current) gutter.current.scrollTop = e.currentTarget.scrollTop; }}
        className={`flex-1 resize-none bg-transparent px-3 py-3 text-foreground focus:outline-hidden ${full ? "h-full overflow-auto" : "min-h-[640px] lg:min-h-[780px] overflow-hidden [field-sizing:content]"}`} />
    </div>
  );

  return (
    <div className={`flex flex-col overflow-hidden rounded-xl border border-border bg-card shadow-xs focus-within:border-accent/60 ${full ? "fixed inset-2 z-50 shadow-2xl sm:inset-4" : ""}`}>
      {/* Title bar: ribbon tabs + view modes */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border bg-primary px-2 pt-1.5 text-primary-foreground">
        <span className="py-1.5 text-xs font-semibold">{label}</span>
        <div className="mb-1 flex items-center gap-1">
          <div className="flex rounded-lg bg-primary-foreground/10 p-0.5">
            {modes.map(({ key, label, icon: Icon }) => (
              <button key={key} type="button" onClick={() => setMode(key)} aria-pressed={mode === key}
                className={`inline-flex items-center gap-1 rounded-md px-2 py-1 text-[11px] font-semibold transition-colors ${mode === key ? "bg-card text-foreground shadow-xs" : "text-primary-foreground/85 hover:bg-primary-foreground/10"}`}>
                <Icon className="h-3.5 w-3.5" /><span>{label}</span>
              </button>
            ))}
          </div>
          {mode === "html" && <button type="button" title="Fullscreen (Esc to exit)" aria-label="Fullscreen" onClick={() => setFull((v) => !v)}
            className="inline-flex h-7 w-7 items-center justify-center rounded-md text-primary-foreground/85 hover:bg-primary-foreground/10">
            {full ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </button>}
        </div>
      </div>

      <EditorDialogHost />
      {editable && <EditorToolbar api={api} />}
      {(mode === "html") && (
        <div className="flex flex-wrap items-center gap-2 border-b border-border bg-secondary px-3 py-2 text-xs">
          <span className="font-semibold text-muted-foreground">HTML Code</span>
          <button type="button" onClick={() => onChange(formatHtml(value))} className="ml-auto inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 font-semibold hover:border-accent hover:text-accent"><Wand2 className="h-3.5 w-3.5" /> Format</button>
          <button type="button" onClick={copyHtml} className="inline-flex items-center gap-1 rounded-md border border-border bg-background px-2.5 py-1 font-semibold hover:border-accent hover:text-accent"><Copy className="h-3.5 w-3.5" /> Copy</button>
        </div>
      )}

      {/* Workspace */}
      <div className={`${height} bg-background/60`}>
        {mode === "visual" && <div className={`w-full bg-card ${full ? "h-full" : ""}`}>{visualPane}</div>}
        {mode === "html" && codePane}
      </div>

      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t border-border bg-secondary/60 px-3 py-1.5 text-[11px] text-muted-foreground">
        <span><b className="text-foreground">{stats.words}</b> words</span>
        <span><b className="text-foreground">{stats.chars}</b> characters</span>
        <span>~{stats.minutes} min read</span>
        <span className="ml-auto hidden sm:inline">{mode === "visual" ? "Visual" : "Code"} editor</span>
      </div>
    </div>
  );
};

export default RichTextEditor;
