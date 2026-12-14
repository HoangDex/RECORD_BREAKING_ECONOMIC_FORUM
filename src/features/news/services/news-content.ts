import { marked } from "marked";
import sanitizeHtml from "sanitize-html";
import { isRichNewsContent } from "../data/news-content-format";

function sanitizeArticle(html: string) {
  return sanitizeHtml(html, {
    allowedTags: ["p", "div", "br", "h2", "h3", "h4", "h5", "h6", "strong", "b", "em", "i", "u", "s", "sub", "sup", "a", "ul", "ol", "li", "blockquote", "figure", "figcaption", "img", "video", "table", "thead", "tbody", "tfoot", "tr", "th", "td", "hr", "pre", "code"],
    allowedAttributes: {
      a: ["href", "title"],
      img: ["src", "alt", "width", "height", "loading"],
      video: ["src", "controls", "playsinline", "preload"],
      th: ["colspan", "rowspan", "scope"],
      td: ["colspan", "rowspan"],
      ol: ["start"],
    },
    allowedClasses: { figure: ["image", "image-inline", "image-style-align-left", "image-style-align-right", "table"] },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    allowedSchemesByTag: { img: ["https", "http"], video: ["https"] },
    allowProtocolRelative: false,
    transformTags: {
      h1: "h2",
      img: sanitizeHtml.simpleTransform("img", { loading: "lazy" }),
      video: sanitizeHtml.simpleTransform("video", { controls: "controls", playsinline: "playsinline", preload: "metadata" }),
    },
    exclusiveFilter: (frame) => (frame.tag === "img" || frame.tag === "video") && !frame.attribs.src,
  }).trim();
}

export function sanitizeNewsContent(value: string) {
  return isRichNewsContent(value) ? sanitizeArticle(value) : value;
}

export function newsEditorHtml(value: string) {
  return sanitizeArticle(isRichNewsContent(value) ? value : marked.parse(value, { async: false }));
}
