import test from "node:test";
import assert from "node:assert/strict";
import { stripMd, inlineHtml, findMarkdownLeaks } from "./course-markdown.mjs";

test("stripMd removes inline markdown", () => {
  assert.equal(
    stripMd("**Bold** and *em* and `code` and [link](https://example.com) and ~~gone~~"),
    "Bold and em and code and link and gone",
  );
});

test("stripMd leaves underscores used as blanks intact", () => {
  assert.equal(stripMd("People like me don't ___."), "People like me don't ___.");
});

test("inlineHtml renders inline markdown", () => {
  assert.equal(inlineHtml("*Caption:* hi"), "<em>Caption:</em> hi");
  assert.equal(inlineHtml("**b** `c`"), "<strong>b</strong> <code>c</code>");
  assert.equal(inlineHtml("[x](https://a.b)"), '<a href="https://a.b">x</a>');
  assert.equal(inlineHtml("~~gone~~"), "<del>gone</del>");
});

test("inlineHtml escapes raw HTML", () => {
  assert.equal(inlineHtml("<script>alert(1)</script>"), "&lt;script&gt;alert(1)&lt;/script&gt;");
});

test("findMarkdownLeaks reports markdown and mojibake only", () => {
  const issues = findMarkdownLeaks({
    a: "*x*",
    b: ["ok", "`c`"],
    c: "\u00E2\u20AC\u201D",
    good: "condition \u2192 constraint \u00B7 note",
  });
  assert.equal(issues.length, 3);
});
