import sanitize from "sanitize-html";

const ALLOWED_TAGS = [
  "p", "br", "hr", "strong", "em", "u", "s", "blockquote", "code", "pre", "a",
  "ul", "ol", "li", "h1", "h2", "h3", "h4", "img",
];

export function sanitizeHtml(input: string): string {
  return sanitize(input, {
    allowedTags: ALLOWED_TAGS,
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "width", "height"],
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
  });
}

export function htmlToPlain(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function derivePlain(html: string | null | undefined, maxLen?: number): string | null {
  if (!html) return null;
  const plain = htmlToPlain(html);
  return maxLen ? plain.slice(0, maxLen) : plain;
}

export function readingMinutes(bodyPlain: string | null | undefined): number {
  if (!bodyPlain) return 1;
  const words = bodyPlain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}
