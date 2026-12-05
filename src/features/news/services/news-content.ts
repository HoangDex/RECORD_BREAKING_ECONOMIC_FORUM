import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import { isRichNewsContent } from "../data/news-content-format";

function sanitizeArticle(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["p", "br", "h2", "h3", "h4", "h5", "h6", "strong", "b", "em", "i", "u", "s", "sub", "sup", "a", "ul", "ol", "li", "blockquote", "figure", "figcaption", "img", "table", "thead", "tbody", "tfoot", "tr", "th", "td", "hr", "pre", "code"],
    allowedAttributes: {
      a: ["href", "title"],
      img: ["src", "alt", "width", "height", "loading"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
      ol: ["start"],
    },
    allowedClasses: { figure: ["image", "image-inline", "image-style-align-left", "image-style-align-right", "table"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https", "http"] },
    allowProtocolRelative: false,
    transformTags: { h1: "h2", img: sanitizeHtml.simpleTransform("img", { loading: "lazy" }) },
    exclusiveFilter: (frame) => frame.tag === "img" && !frame.attribs.src,
  }).trim();
}

export function sanitizeNewsContent(value: string) {
  return isRichNewsContent(value) ? sanitizeArticle(value) : value;
}

export function newsEditorHtml(value: string) {
  return sanitizeArticle(isRichNewsContent(value) ? value : marked.parse(value, { async: false }));
}
