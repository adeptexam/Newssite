import sanitize from "sanitize-html";
import { parseDocument } from "htmlparser2";
import { getOuterHTML } from "domutils";

/** The same DOM-independent allowlist protects browser editing and server-rendered news. */
export const sanitizeHtml = (html: string) => sanitize(html, {
  allowedTags: ["p","br","strong","b","em","i","u","s","sub","sup","mark","h1","h2","h3","h4","h5","h6","ul","ol","li","blockquote","a","img","figure","figcaption","hr","span","div","code","pre","table","thead","tbody","tr","th","td","iframe","details","summary","video","source"],
  allowedAttributes: { "*": ["href","target","rel","src","alt","title","class","style","loading","id","open","allow","allowfullscreen","frameborder","width","height","controls","preload","playsinline","poster","type"] },
  allowedSchemes: ["http","https","mailto","tel"], allowedSchemesByTag: { img: ["http","https","data"] }, allowProtocolRelative: false,
  allowedStyles: { "*": { "font-size": [/^[\d.]+(?:px|em|rem|%)$/], "font-family": [/^[\w\s,'"-]+$/], "font-weight": [/^(?:bold|normal|[1-9]00)$/], "font-style": [/^(?:italic|normal)$/], "text-align": [/^(?:left|right|center|justify)$/], "text-decoration": [/^(?:underline|line-through|none)$/], color: [/^(?:#[\da-f]+|[a-z]+|rgba?\([\d.,%\s]+\))$/i], "background-color": [/^(?:#[\da-f]+|[a-z]+|rgba?\([\d.,%\s]+\))$/i] } },
  transformTags: { "*": (tagName, attribs) => {
    for (const attr of ["href", "src", "poster"]) {
      const value = attribs[attr];
      if (value && !/^(?:https?:|mailto:|tel:|#|data:image\/)/i.test(value)) delete attribs[attr];
    }
    if (tagName === "a" && attribs["target"] === "_blank") attribs["rel"] = "noopener noreferrer";
    return { tagName, attribs };
  } },
});
export function toHtml(value?: string | null) {
  const raw = (value ?? "").trim();
  if (!raw) return "";
  if (/<\/?[a-z][\s\S]*>/i.test(raw)) return sanitizeHtml(raw);
  return raw.split(/\n{2,}/).filter(Boolean).map((p) => `<p>${p.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;").replace(/\n/g,"<br />")}</p>`).join("");
}
export function splitArticleHtml(html: string): [string, string] {
  const nodes = parseDocument(html, { decodeEntities: false }).children;
  const paragraphs = nodes.flatMap((node, index) => node.type === "tag" && node.name === "p" ? [index] : []);
  if (paragraphs.length < 4) return [html, ""];
  const index = paragraphs[Math.ceil(paragraphs.length / 2) - 1];
  if (index === undefined) return [html, ""];
  const serialize = (part: typeof nodes) => part.map((node) => getOuterHTML(node, { decodeEntities: false, encodeEntities: false })).join("");
  return [serialize(nodes.slice(0, index + 1)), serialize(nodes.slice(index + 1))];
}