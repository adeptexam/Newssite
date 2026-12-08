import { useEffect, useState, type ReactNode } from "react";
import {
  Bold, Italic, Underline, Strikethrough, List, ListOrdered, Quote, Link2, Unlink, Image as ImageIcon,
  Undo2, Redo2, Eraser, AlignLeft, AlignCenter, AlignRight, AlignJustify, Minus, Maximize2, Minimize2,
  Indent, Outdent, Subscript, Superscript, Table2, Omega, Smile, PlaySquare, ChevronDown, Search,
  Type, Baseline, Highlighter, LayoutTemplate, CaseSensitive, ListChecks, Code, PilcrowSquare, ArrowUpDown,
  type LucideIcon,
} from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuLabel, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { BLOCKS } from "@/lib/editorBlocks";
import { fontStack, useCustomFonts } from "@/lib/customFonts";

export interface ToolbarApi {
  exec: (cmd: string, arg?: string | undefined) => void;
  insert: (html: string) => void;
  block: (key: string) => void | Promise<void>;
  addLink: () => void | Promise<void>;
  styleSelection: (prop: "fontSize" | "fontFamily", value: string) => void;
  lineSpacing: (lh: string) => void;
  transformCase: (mode: "upper" | "lower" | "title") => void;
  findReplace: (find: string, repl: string, all: boolean) => number;
  root: () => HTMLElement | null;
  full: boolean;
  toggleFull: () => void;
}

const btn =
  "inline-flex h-8 min-w-8 shrink-0 items-center justify-center gap-0.5 rounded-md px-1.5 text-foreground/75 transition-colors hover:bg-accent/10 hover:text-accent focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-accent/40 data-[on=true]:bg-accent/15 data-[on=true]:text-accent";
const Sep = () => <span aria-hidden className="mx-1 h-6 w-px shrink-0 bg-border" />;
const keep = (e: React.MouseEvent) => e.preventDefault();

const B = ({ icon: Icon, label, onClick, on }: { icon: LucideIcon; label: string; onClick: () => void; on?: boolean | undefined }) => (
  <button type="button" title={label} aria-label={label} data-on={on ? "true" : "false"} onMouseDown={keep} onClick={onClick} className={btn}>
    <Icon className="h-[18px] w-[18px]" />
  </button>
);

const Menu = ({ icon: Icon, label, text, children, wide, narrow }: { icon?: LucideIcon | undefined; label: string; text?: string | undefined; children: ReactNode; wide?: boolean | undefined; narrow?: boolean | undefined }) => (
  <DropdownMenu modal={false}>
    <DropdownMenuTrigger asChild>
      <button type="button" title={label} aria-label={label} onMouseDown={keep} className={`${btn} ${wide ? "w-[150px] justify-between border border-border bg-background px-2 text-xs font-medium" : narrow ? "w-[58px] justify-between border border-border bg-background px-2 text-xs font-medium tabular-nums" : ""}`}>
        {Icon && <Icon className="h-[18px] w-[18px]" />}
        {text && <span className="truncate">{text}</span>}
        <ChevronDown className="h-3 w-3 opacity-60" />
      </button>
    </DropdownMenuTrigger>
    <DropdownMenuContent align="start" side="bottom" collisionPadding={16} onCloseAutoFocus={(e) => e.preventDefault()} className="max-h-[min(480px,var(--radix-dropdown-menu-content-available-height))] w-[min(92vw,280px)] overflow-y-auto overscroll-contain">
      {children}
    </DropdownMenuContent>
  </DropdownMenu>
);

const Pop = ({ icon: Icon, label, children, chevron }: { icon: LucideIcon; label: string; children: (close: () => void) => ReactNode; chevron?: boolean | undefined }) => {
  const [open, setOpen] = useState(false);
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <button type="button" title={label} aria-label={label} onMouseDown={keep} className={btn}>
          <Icon className="h-[18px] w-[18px]" />{chevron && <ChevronDown className="h-3 w-3 opacity-60" />}
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-auto p-3" onOpenAutoFocus={(e) => e.preventDefault()} onCloseAutoFocus={(e) => e.preventDefault()}>
        {children(() => setOpen(false))}
      </PopoverContent>
    </Popover>
  );
};

const COLORS = ["#111827", "#374151", "#6b7280", "#b91c1c", "#c2410c", "#a16207", "#15803d", "#0f766e", "#0b4fa0", "#08315f", "#6d28d9", "#be185d",
  "#ffffff", "#fee2e2", "#ffedd5", "#fef9c3", "#dcfce7", "#ccfbf1", "#dbeafe", "#e0e7ff", "#ede9fe", "#fce7f3", "#f3f4f6", "#fff3a3"];
const SPECIAL = "© ® ™ € £ ¥ ₹ रु ° ± × ÷ ≠ ≤ ≥ ∞ √ ½ ¼ ¾ § ¶ † • … « » “ ” ‘ ’ — – → ← ↑ ↓ ✓ ✗ ★ ☎ ✉ ॐ । ॥ ०१२३४५६७८९".split(/\s+/).flatMap((s) => (s.length > 3 ? [...s] : [s]));
const EMOJI = "😀 😂 😊 😍 🤔 😢 😡 😮 👍 👎 👏 🙏 💪 🎉 🔥 ⭐ ❤️ 💔 ✅ ❌ ⚠️ 📢 📰 📷 🎥 📞 📍 🗳️ 🏆 ⚽ 🏏 🌧️ ☀️ 🌏 🇳🇵 🏔️ 🚗 ✈️ 💰 📈 📉 🏥 🎓".split(" ");
const FONTS: [string, string][] = [["Default", "inherit"], ["Noto Sans Devanagari", "'Noto Sans Devanagari', sans-serif"], ["Mukta", "Mukta, sans-serif"], ["Teko", "Teko, sans-serif"], ["Inter", "Inter, sans-serif"], ["Georgia (serif)", "Georgia, serif"], ["Mono", "ui-monospace, monospace"]];
const SIZES = ["10px", "12px", "14px", "16px", "18px", "20px", "22px", "24px", "28px", "32px", "36px", "40px", "48px"];
const FORMATS: [string, string][] = [["p", "Paragraph"], ["h1", "Heading 1"], ["h2", "Heading 2"], ["h3", "Heading 3"], ["h4", "Heading 4"], ["h5", "Heading 5"], ["h6", "Heading 6"], ["blockquote", "Blockquote"], ["pre", "Preformatted"]];

const ColorGrid = ({ onPick, close }: { onPick: (c: string) => void; close: () => void }) => (
  <div className="grid grid-cols-6 gap-1.5">
    {COLORS.map((c) => (
      <button key={c} type="button" onMouseDown={keep} title={c} aria-label={c} onClick={() => { onPick(c); close(); }}
        className="h-6 w-6 rounded-sm border border-border" style={{ background: c }} />
    ))}
  </div>
);

export default function EditorToolbar({ api }: { api: ToolbarApi }) {
  const [state, setState] = useState<Record<string, boolean>>({});
  const [fmt, setFmt] = useState("Paragraph");
  const [font, setFont] = useState("Default");
  const [size, setSize] = useState("18");
  const customFonts = useCustomFonts();
  const [find, setFind] = useState("");
  const [repl, setRepl] = useState("");
  const [found, setFound] = useState<number | null>(null);
  const [grid, setGrid] = useState<[number, number]>([0, 0]);

  useEffect(() => {
    const onSel = () => {
      const root = api.root();
      const sel = window.getSelection();
      if (!root || !sel?.anchorNode || !root.contains(sel.anchorNode)) return;
      const q = (c: string) => { try { return document.queryCommandState(c); } catch { return false; } };
      setState({
        bold: q("bold"), italic: q("italic"), underline: q("underline"), strikeThrough: q("strikeThrough"),
        subscript: q("subscript"), superscript: q("superscript"), ul: q("insertUnorderedList"), ol: q("insertOrderedList"),
        left: q("justifyLeft"), center: q("justifyCenter"), right: q("justifyRight"), full: q("justifyFull"),
      });
      const tag = String(document.queryCommandValue("formatBlock") || "p").toLowerCase().replace(/[<>]/g, "");
      setFmt(FORMATS.find(([t]) => t === tag)?.[1] ?? "Paragraph");
      const el = sel.anchorNode instanceof HTMLElement ? sel.anchorNode : sel.anchorNode.parentElement;
      if (el) {
        const cs = getComputedStyle(el);
        const first = (cs.fontFamily.split(",")[0] ?? "").replace(/['"]/g, "").trim();
        const own = el.closest("[style*='font-family']");
        setFont(own ? first : "Default");
        setSize(String(Math.round(parseFloat(cs.fontSize))));
      }
    };
    document.addEventListener("selectionchange", onSel);
    return () => document.removeEventListener("selectionchange", onSel);
  }, [api]);

  const { exec, insert } = api;
  const link = () => void api.addLink();
  const image = () => void api.block("image");
  const table = (r: number, c: number) => {
    const head = `<thead><tr>${Array.from({ length: c }, (_, i) => `<th>शीर्षक ${i + 1}</th>`).join("")}</tr></thead>`;
    const body = Array.from({ length: Math.max(1, r - 1) }, () => `<tr>${"<td>&nbsp;</td>".repeat(c)}</tr>`).join("");
    insert(`<table>${head}<tbody>${body}</tbody></table><p><br></p>`);
  };
  const listStyle = (type: string, ordered: boolean) => {
    exec(ordered ? "insertOrderedList" : "insertUnorderedList");
    let n = window.getSelection()?.anchorNode as HTMLElement | null;
    while (n && !(n instanceof HTMLElement && /^(UL|OL)$/.test(n.tagName))) n = n.parentElement;
    if (n && type) { n.style.listStyleType = type; api.exec("insertText", ""); }
  };

  return (
    <div className="border-b border-border bg-card" role="toolbar" aria-label="Editor toolbar">
      {/* Row 1 — insert & structure */}
      <div className="flex flex-wrap items-center gap-0.5 px-2 py-1.5">
        <B icon={Undo2} label="Undo (Ctrl+Z)" onClick={() => exec("undo")} />
        <B icon={Redo2} label="Redo (Ctrl+Y)" onClick={() => exec("redo")} />
        <Sep />
        <Pop icon={Search} label="Find and Replace">
          {() => (
            <div className="flex w-64 flex-col gap-2 text-xs">
              <p className="font-semibold">Find and Replace</p>
              <input value={find} onChange={(e) => setFind(e.target.value)} placeholder="Find text" className="h-8 rounded-md border border-border bg-background px-2" />
              <input value={repl} onChange={(e) => setRepl(e.target.value)} placeholder="Replace with" className="h-8 rounded-md border border-border bg-background px-2" />
              <div className="flex gap-2">
                <button type="button" className="flex-1 rounded-md border border-border px-2 py-1.5 font-semibold hover:border-accent" onClick={() => setFound(api.findReplace(find, repl, false))}>Replace</button>
                <button type="button" className="flex-1 rounded-md bg-accent px-2 py-1.5 font-semibold text-accent-foreground" onClick={() => setFound(api.findReplace(find, repl, true))}>Replace All</button>
              </div>
              {found !== null && <p className="text-muted-foreground">{found} replacements made</p>}
            </div>
          )}
        </Pop>
        <Sep />
        <B icon={Link2} label="Insert Link (Ctrl+K)" onClick={link} />
        <B icon={Unlink} label="Remove Link" onClick={() => exec("unlink")} />
        <B icon={Quote} label="Blockquote" onClick={() => exec("formatBlock", "<blockquote>")} />
        <B icon={ImageIcon} label="Add Media" onClick={image} />
        <Pop icon={Table2} label="Table" chevron>
          {(close) => (
            <div onMouseLeave={() => setGrid([0, 0])}>
              <p className="mb-2 text-xs font-semibold">{grid[0] ? `${grid[0]} × ${grid[1]}` : "Choose table dimensions"}</p>
              <div className="grid grid-cols-8 gap-0.5">
                {Array.from({ length: 64 }, (_, i) => {
                  const r = Math.floor(i / 8) + 1, c = (i % 8) + 1;
                  const on = r <= grid[0] && c <= grid[1];
                  return <button key={i} type="button" aria-label={`${r} × ${c}`} onMouseDown={keep} onMouseEnter={() => setGrid([r, c])}
                    onClick={() => { table(r, c); close(); }} className={`h-4 w-4 rounded-sm border ${on ? "border-accent bg-accent/30" : "border-border"}`} />;
                })}
              </div>
            </div>
          )}
        </Pop>
        <Pop icon={Omega} label="Special Characters">
          {(close) => (
            <div className="grid w-72 grid-cols-10 gap-1">
              {SPECIAL.map((s, i) => <button key={i} type="button" onMouseDown={keep} onClick={() => { exec("insertText", s); close(); }} className="h-7 rounded-sm text-sm hover:bg-accent/10">{s}</button>)}
            </div>
          )}
        </Pop>
        <B icon={Minus} label="Horizontal Rule" onClick={() => insert("<hr /><p><br></p>")} />
        <Pop icon={Smile} label="Emoji">
          {(close) => (
            <div className="grid w-72 grid-cols-9 gap-1">
              {EMOJI.map((s) => <button key={s} type="button" onMouseDown={keep} onClick={() => { exec("insertText", s); close(); }} className="h-7 rounded-sm text-lg hover:bg-accent/10">{s}</button>)}
            </div>
          )}
        </Pop>
        <B icon={PlaySquare} label="Add Video" onClick={() => api.block("video")} />
        <Sep />
        <Menu icon={ListChecks} label="Multilevel List">
          {([["decimal", "1. 1.1"], ["upper-roman", "I. II."], ["lower-alpha", "a. b."]] as [string, string][]).map(([t, l]) => (
            <DropdownMenuItem key={t} onSelect={() => listStyle(t, true)}>{l}</DropdownMenuItem>
          ))}
        </Menu>
        <B icon={ListOrdered} label="Numbered List" on={state["ol"]} onClick={() => exec("insertOrderedList")} />
        <Menu label="Numbering Style">
          {([["decimal", "1, 2, 3"], ["lower-alpha", "a, b, c"], ["upper-alpha", "A, B, C"], ["lower-roman", "i, ii, iii"], ["devanagari", "१, २, ३"]] as [string, string][]).map(([t, l]) => (
            <DropdownMenuItem key={t} onSelect={() => listStyle(t, true)}>{l}</DropdownMenuItem>
          ))}
        </Menu>
        <B icon={List} label="Bulleted List" on={state["ul"]} onClick={() => exec("insertUnorderedList")} />
        <Menu label="Bullet Style">
          {([["disc", "● Filled"], ["circle", "○ Hollow"], ["square", "■ Square"]] as [string, string][]).map(([t, l]) => (
            <DropdownMenuItem key={t} onSelect={() => listStyle(t, false)}>{l}</DropdownMenuItem>
          ))}
        </Menu>
        <Sep />
        <B icon={Indent} label="Increase Indent" onClick={() => exec("indent")} />
        <B icon={Outdent} label="Decrease Indent" onClick={() => exec("outdent")} />
      </div>

      {/* Row 2 — text formatting */}
      <div className="flex flex-wrap items-center gap-0.5 border-t border-border/60 px-2 py-1.5">
        <Menu label="Paragraph Style" text={fmt} wide>
          {FORMATS.map(([t, l]) => (
            <DropdownMenuItem key={t} onSelect={() => exec("formatBlock", `<${t}>`)}>
              <span className={t.startsWith("h") ? `font-bold ${["text-2xl", "text-xl", "text-lg", "text-base", "text-sm", "text-xs"][Number(t.charAt(1)) - 1] ?? ""}` : ""}>{l}</span>
            </DropdownMenuItem>
          ))}
        </Menu>
        <Sep />
        <Menu label="Font" text={font} wide>
          <DropdownMenuLabel className="text-[11px] text-muted-foreground">Built-in fonts</DropdownMenuLabel>
          {FONTS.map(([l, v]) => <DropdownMenuItem key={l} onSelect={() => api.styleSelection("fontFamily", v)}><span style={{ fontFamily: v }}>{l}</span></DropdownMenuItem>)}
          <DropdownMenuSeparator />
          <DropdownMenuLabel className="text-[11px] text-muted-foreground">Uploaded fonts</DropdownMenuLabel>
          {customFonts.length ? customFonts.map((f) => (
            <DropdownMenuItem key={f.name} onSelect={() => api.styleSelection("fontFamily", fontStack(f.name))}><span style={{ fontFamily: fontStack(f.name) }}>{f.name} — नमस्ते</span></DropdownMenuItem>
          )) : <p className="px-2 py-1.5 text-xs text-muted-foreground">Upload fonts in Settings → Fonts.</p>}
        </Menu>
        <Menu label="Font Size" text={size} narrow>
          {SIZES.map((s) => <DropdownMenuItem key={s} onSelect={() => api.styleSelection("fontSize", s)}>{s.replace("px", "")}</DropdownMenuItem>)}
        </Menu>
        <Pop icon={Baseline} label="Text Color" chevron>{(close) => <ColorGrid close={close} onPick={(c) => exec("foreColor", c)} />}</Pop>
        <Pop icon={Highlighter} label="Highlight Color" chevron>{(close) => <ColorGrid close={close} onPick={(c) => exec("hiliteColor", c)} />}</Pop>
        <Sep />
        <B icon={Bold} label="Bold (Ctrl+B)" on={state["bold"]} onClick={() => exec("bold")} />
        <B icon={Italic} label="Italic (Ctrl+I)" on={state["italic"]} onClick={() => exec("italic")} />
        <B icon={Underline} label="Underline (Ctrl+U)" on={state["underline"]} onClick={() => exec("underline")} />
        <B icon={Strikethrough} label="Strikethrough" on={state["strikeThrough"]} onClick={() => exec("strikeThrough")} />
        <B icon={Subscript} label="Subscript" on={state["subscript"]} onClick={() => exec("subscript")} />
        <B icon={Superscript} label="Superscript" on={state["superscript"]} onClick={() => exec("superscript")} />
        <B icon={Code} label="Inline Code" onClick={() => { const t = window.getSelection()?.toString(); if (t) insert(`<code>${t.replace(/</g, "&lt;")}</code>`); }} />
        <Sep />
        <Menu icon={state["center"] ? AlignCenter : state["right"] ? AlignRight : state["full"] ? AlignJustify : AlignLeft} label="Alignment">
          <DropdownMenuItem onSelect={() => exec("justifyLeft")}><AlignLeft className="mr-2 h-4 w-4" />Align Left</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => exec("justifyCenter")}><AlignCenter className="mr-2 h-4 w-4" />Align Center</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => exec("justifyRight")}><AlignRight className="mr-2 h-4 w-4" />Align Right</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => exec("justifyFull")}><AlignJustify className="mr-2 h-4 w-4" />Justify</DropdownMenuItem>
        </Menu>
        <Menu icon={ArrowUpDown} label="Line Spacing">
          {["1", "1.2", "1.5", "1.75", "2", "2.5"].map((v) => <DropdownMenuItem key={v} onSelect={() => api.lineSpacing(v)}>{v}</DropdownMenuItem>)}
        </Menu>
        <Sep />
        <Menu icon={LayoutTemplate} label="Blocks & Templates">
          {[["Media", ["image", "grid", "gallery", "video", "youtube"]], ["Text & Notices", ["dropcap", "note", "info", "success", "warning", "danger"]], ["Structure", ["table", "toc", "accordion", "spoiler"]], ["Links & Code", ["button", "download", "code", "codetabs"]]].map(([title, keys], gi) => (
            <div key={title as string}>
              {gi > 0 && <DropdownMenuSeparator />}
              <DropdownMenuLabel className="text-[11px] text-muted-foreground">{title as string}</DropdownMenuLabel>
              {(keys as string[]).map((k) => { const b = BLOCKS.find((x) => x.key === k); return b ? <DropdownMenuItem key={k} onSelect={() => api.block(k)}>{b.label}</DropdownMenuItem> : null; })}
            </div>
          ))}
        </Menu>
        <B icon={Eraser} label="Clear Formatting" onClick={() => { exec("removeFormat"); exec("formatBlock", "<p>"); }} />
        <Menu icon={CaseSensitive} label="Change Case (Latin)">
          <DropdownMenuItem onSelect={() => api.transformCase("upper")}>UPPERCASE</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => api.transformCase("lower")}>lowercase</DropdownMenuItem>
          <DropdownMenuItem onSelect={() => api.transformCase("title")}>Title Case</DropdownMenuItem>
        </Menu>
        <Sep />
        <B icon={api.full ? Minimize2 : Maximize2} label="Fullscreen (Esc to exit)" onClick={api.toggleFull} />
      </div>
    </div>
  );
}
