// Shared markdown helpers for course packs.
// Used by build converters (source markdown -> Inkuzi blocks) and output linters.
// Keep stripMd() and inlineHtml() in sync: whatever one understands, the other must too.

const escapeHtml = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");

// Markdown -> plain text, for every learner-facing string field.
export function stripMd(s) {
  return String(s)
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1") // links -> link text
    .replace(/\*\*(.+?)\*\*/g, "$1") // bold
    .replace(/~~(.+?)~~/g, "$1") // strikethrough
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1$2") // emphasis
    .replace(/`([^`]+)`/g, "$1") // inline code
    .trim();
}

// Markdown -> safe inline HTML, for rich `html` fields.
export function inlineHtml(s) {
  const escaped = escapeHtml(s);
  return escaped
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, '<a href="$2">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/~~(.+?)~~/g, "<del>$1</del>")
    .replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");
}

const LEAK_PATTERNS = [
  { name: "bold", re: /\*\*/ },
  { name: "emphasis", re: /(^|[^*])\*[^*\n]+\*/ },
  { name: "code", re: /`/ },
  { name: "strike", re: /~~/ },
  { name: "link", re: /\[[^\]]+\]\([^)]+\)/ },
  { name: "mojibake", re: /[\u00E2\u00C2\u20AC\u2020\u02C6\u00A9\u00A6]/ },
];

// Walks any JSON value and returns human-readable findings for markdown or mojibake
// that survived into generated output. Empty array means clean.
export function findMarkdownLeaks(value, path = "", issues = []) {
  if (typeof value === "string") {
    for (const p of LEAK_PATTERNS) {
      if (p.re.test(value)) issues.push(`${p.name} at ${path}: ${value.slice(0, 140)}`);
    }
  } else if (Array.isArray(value)) {
    value.forEach((v, i) => findMarkdownLeaks(v, `${path}[${i}]`, issues));
  } else if (value && typeof value === "object") {
    for (const k of Object.keys(value)) findMarkdownLeaks(value[k], `${path}.${k}`, issues);
  }
  return issues;
}
