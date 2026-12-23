// Converts the authored markdown pack into Inkuzi/CourseBrew lesson JSON.
// Inputs: modules/*.md, assessment-keys.md, media/*.svg, curriculum.json
// Output: build/lessons.json  { course, modules: [{ title, purpose, lessons: [...] }] }
import fs from "node:fs";
import path from "node:path";
import { stripMd, inlineHtml } from "../../lib/course-markdown.mjs";

const root = path.resolve(import.meta.dirname, "..");
const read = (p) => fs.readFileSync(path.join(root, p), "utf8");

// ---------- assessment keys ----------
// ## Module N  /  ### Lesson N · Title  /  1. **b** - explanation
const keyMap = new Map(); // `${module}:${lesson}` -> [{n, letter, explanation}]
{
  const src = read("assessment-keys.md");
  let mod = 0, les = 0;
  for (const line of src.split(/\r?\n/)) {
    const mMod = line.match(/^##\s+Module\s+(\d+)/i);
    if (mMod) { mod = Number(mMod[1]); continue; }
    const mLes = line.match(/^###\s+Lesson\s+(\d+)/i);
    if (mLes) { les = Number(mLes[1]); keyMap.set(`${mod}:${les}`, []); continue; }
    const mQ = line.match(/^(\d+)\.\s+\*\*([a-d])\*\*\s*[—-]\s*(.*)$/);
    if (mQ && keyMap.has(`${mod}:${les}`)) {
      keyMap.get(`${mod}:${les}`).push({ n: Number(mQ[1]), letter: mQ[2], explanation: mQ[3].trim() });
    }
  }
}

// ---------- helpers ----------
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "").slice(0, 60);

let idSeq = 0;
const nextId = (prefix) => `${prefix}-${String(++idSeq).padStart(3, "0")}`;

function para(text) {
  const clean = stripMd(text);
  if (!clean) return null;
  return { id: nextId("par"), type: "paragraph", kind: "paragraph", text: clean, html: inlineHtml(text) };
}
function heading(text, level) {
  return { id: nextId("hd"), type: "heading", kind: "heading", level, text: stripMd(text) };
}
function listBlock(items) {
  return { id: nextId("lst"), type: "list", kind: "list", items: items.map(stripMd).filter(Boolean) };
}
function quoteBlock(text) {
  return { id: nextId("qt"), type: "quote", kind: "quote", text: stripMd(text) };
}
function divider() { return { id: nextId("dv"), type: "divider", kind: "divider" }; }

// ---------- knowledge check ----------
function parseKnowledgeCheck(lines, moduleNo, lessonNo, lessonTitle) {
  const keys = keyMap.get(`${moduleNo}:${lessonNo}`) || [];
  const questions = [];
  let cur = null;
  for (const raw of lines) {
    const line = raw.replace(/\s+$/, "");
    if (!line.trim()) continue;
    const mQ = line.match(/^\d+\.\s+(.*)$/);
    if (mQ && !/^\d+\.\s+[a-d]\.\s/.test(line)) {
      if (cur) questions.push(cur);
      cur = { prompt: stripMd(mQ[1].trim()), options: [] };
      continue;
    }
    const mO = line.match(/^\s*([a-d])\.\s+(.*)$/);
    if (mO && cur) { cur.options.push({ id: mO[1], text: stripMd(mO[2]) }); continue; }
    // continuation of an option or prompt
    if (cur && cur.options.length) cur.options[cur.options.length - 1].text += " " + stripMd(line);
    else if (cur) cur.prompt += " " + stripMd(line);
  }
  if (cur) questions.push(cur);

  const out = questions.map((q, i) => {
    const key = keys.find((k) => k.n === i + 1);
    if (!key) throw new Error(`Missing answer key: module ${moduleNo} lesson ${lessonNo} q${i + 1} (${lessonTitle})`);
    if (!q.options.some((o) => o.id === key.letter)) throw new Error(`Key ${key.letter} has no option: module ${moduleNo} lesson ${lessonNo} q${i + 1}`);
    return {
      id: `q${i + 1}`,
      prompt: q.prompt,
      mode: "single",
      options: q.options,
      answer: [key.letter],
      explanation: stripMd(key.explanation),
    };
  });
  if (out.length < 4) throw new Error(`KC needs >= 4 questions: module ${moduleNo} lesson ${lessonNo} has ${out.length}`);
  return {
    id: `kc-${slug(lessonTitle)}`,
    type: "knowledge-check",
    kind: "knowledge-check",
    title: "Knowledge Check",
    instructions: "Choose one answer per question. The check is graded on the server; you can retry.",
    questions: out,
  };
}

// ---------- lesson ----------
function parseLesson(lines, moduleNo) {
  const titleLine = lines[0].match(/^##\s+Lesson\s+(\d+)\s*[·.:—–-]\s*(.*)$/);
  if (!titleLine) throw new Error(`Bad lesson heading: ${lines[0]}`);
  const lessonNo = Number(titleLine[1]);
  const title = titleLine[2].trim();
  const body = lines.slice(1);
  let minutes = 15;
  let diagram = null;
  const meta = body.find((l) => /^\*.*minutes?.*\*$/.test(l.trim()));
  if (meta) {
    const m = meta.match(/(\d+)\s*minutes?/i);
    if (m) minutes = Number(m[1]);
    const d = meta.match(/media\/([a-z0-9-]+\.svg)/i);
    if (d) diagram = d[1];
  }

  const blocks = [];
  const objectives = [];
  let summary = "";
  let mindHack = null;
  let mode = "body";
  let buf = [];
  let listBuf = [];
  let kcLines = [];
  let inObjectives = false;

  const flushPara = () => { if (buf.length) { const b = para(buf.join(" ")); if (b) blocks.push(b); buf = []; } };
  const flushList = () => { if (listBuf.length) { blocks.push(listBlock(listBuf)); listBuf = []; } };
  const flushAll = () => { flushPara(); flushList(); };

  for (let i = 0; i < body.length; i++) {
    const line = body[i].replace(/\s+$/, "");
    if (!line.trim()) { flushPara(); continue; }
    if (/^\*.*minutes?.*\*$/.test(line.trim()) && i < 3) continue;

    if (/^###\s+/.test(line)) {
      flushAll();
      const h = line.replace(/^###\s+/, "").trim();
      if (/^Knowledge Check$/i.test(h)) { mode = "kc"; kcLines = []; continue; }
      if (/^Mind Hack$/i.test(h)) { mode = "mindhack"; continue; }
      if (/^Reflection$/i.test(h)) { mode = "reflection"; blocks.push(heading("Reflection", "h3")); continue; }
      mode = "body";
      blocks.push(heading(h, "h3"));
      continue;
    }
    if (/^##\s+/.test(line)) { flushAll(); continue; }
    if (/^---\s*$/.test(line)) { flushAll(); blocks.push(divider()); continue; }

    if (/^\*\*Objectives\*\*/.test(line.trim())) { inObjectives = true; flushAll(); continue; }
    if (/^\*\*Summary:\*\*/.test(line.trim())) {
      inObjectives = false; flushAll();
      summary = stripMd(line.replace(/^\*\*Summary:\*\*/, "").trim());
      continue;
    }
    if (inObjectives) {
      if (/^-\s+/.test(line.trim())) { objectives.push(stripMd(line.trim().replace(/^-\s+/, ""))); continue; }
      inObjectives = false;
    }
    if (mode === "kc") { kcLines.push(line); continue; }
    if (mode === "mindhack") { buf.push(line); if (i === body.length - 1 || !body[i + 1].trim()) { mindHack = { prompt: stripMd(buf.join(" ")), competency: "reflection" }; buf = []; mode = "body"; } continue; }

    if (/^>\s?/.test(line)) { flushAll(); blocks.push(quoteBlock(line.replace(/^>\s?/, ""))); continue; }
    if (/^[-*]\s+/.test(line.trim()) || /^\d+\.\s+/.test(line.trim())) {
      flushPara();
      listBuf.push(line.trim().replace(/^[-*]\s+/, "").replace(/^\d+\.\s+/, ""));
      continue;
    }
    flushList();
    buf.push(line.trim());
  }
  flushAll();
  if (kcLines.length) blocks.push(parseKnowledgeCheck(kcLines, moduleNo, lessonNo, title));

  // insert the lesson's illustration next to the first "diagram" mention
  if (diagram) {
    const svg = read(`media/${diagram}`);
    const idx = blocks.findIndex((b) => b.type === "paragraph" && /diagram/i.test(b.text));
    const ill = {
      id: nextId("ill"),
      type: "illustration",
      kind: "illustration",
      svg,
      alt: `Diagram for ${title}`,
      caption: `Figure: ${title}`,
    };
    blocks.splice(idx >= 0 ? idx + 1 : Math.min(3, blocks.length), 0, ill);
  }

  return {
    key: slug(title),
    title,
    minutes,
    summary,
    objectives,
    blocks,
    ...(mindHack ? { mindHack } : {}),
  };
}

// ---------- modules ----------
const files = [
  "modules/01-understanding-foundational-limits.md",
  "modules/02-two-sources-of-limits.md",
  "modules/03-interaction-consequences-assessment.md",
  "modules/04-response-and-expansion.md",
];
const modules = files.map((f, mi) => {
  const src = read(f).split(/\r?\n/);
  const titleLine = src[0].match(/^#\s+Module\s+\d+\s*[·.:—–-]\s*(.*)$/);
  const purposeMatch = src.slice(0, 5).join(" ").match(/\*Purpose:\s*(.*?)\*/);
  const lessons = [];
  let cur = null;
  for (const line of src) {
    if (/^##\s+Lesson\s+\d+/.test(line)) { if (cur) lessons.push(cur); cur = [line]; }
    else if (cur) cur.push(line);
  }
  if (cur) lessons.push(cur);
  return {
    title: titleLine ? titleLine[1].trim() : `Module ${mi + 1}`,
    purpose: purposeMatch ? purposeMatch[1].trim() : "",
    lessons: lessons.map((l) => parseLesson(l, mi + 1)),
  };
});

const spec = JSON.parse(read("curriculum.json"));
const out = {
  course: {
    title: spec.course.title,
    slug: spec.course.slug,
    description: spec.course.description,
    profile: spec.course.profile,
    language: spec.course.language,
    pricing: spec.course.pricing,
    author: spec.course.author,
  },
  modules,
};

fs.mkdirSync(path.join(root, "build"), { recursive: true });
fs.writeFileSync(path.join(root, "build", "lessons.json"), JSON.stringify(out, null, 2));

const lessonCount = modules.reduce((n, m) => n + m.lessons.length, 0);
let blockCount = 0, kcCount = 0, kcQ = 0, mhCount = 0;
for (const m of modules) for (const l of m.lessons) {
  blockCount += l.blocks.length;
  if (l.mindHack) mhCount++;
  for (const b of l.blocks) if (b.type === "knowledge-check") { kcCount++; kcQ += b.questions.length; }
}
console.log(JSON.stringify({ modules: modules.length, lessons: lessonCount, blocks: blockCount, knowledgeChecks: kcCount, kcQuestions: kcQ, mindHacks: mhCount }, null, 2));
console.log(modules.map((m) => `${m.title}: ${m.lessons.map((l) => l.title).join(" | ")}`).join("\n"));

