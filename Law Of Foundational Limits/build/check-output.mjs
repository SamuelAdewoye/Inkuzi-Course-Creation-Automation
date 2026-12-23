// Lint generated lesson JSON for markdown or encoding artefacts leaking into production fields.
import fs from "node:fs";
import { findMarkdownLeaks } from "../../lib/course-markdown.mjs";

const data = JSON.parse(fs.readFileSync("build/lessons-media.json", "utf8"));
const issues = findMarkdownLeaks(data);

console.log(`issues: ${issues.length}`);
for (const issue of issues.slice(0, 50)) console.log(issue);
