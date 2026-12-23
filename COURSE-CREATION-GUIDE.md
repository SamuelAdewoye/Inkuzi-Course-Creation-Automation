# Course Creation Guide

Repo memory for building Medullam courses on Inkuzi/CourseBrew. It documents the
working process, the traps we hit, and the conventions we decided to keep. Update
it at the end of every course build.

Last updated: 2026-12-23 (The Law of Foundational Limits build).

---

## 1. What lives in this folder

- `COURSE-GENERATION-PROMPT.md` - the CourseForge prompt: how a course should be
  researched, outlined, written and delivered.
- `COURSE-CREATION-GUIDE.md` - this file: how we actually get it into CourseBrew,
  and what went wrong last time.
- `<Course Name>/` - one local pack per course: `blueprint.md`, `modules/*.md`,
  `course.md`, `curriculum.json`, `assessment-keys.md`, `sources.md`,
  `run-report.md`, `media/`, and (optionally) `build/` scripts.
- `lib/course-markdown.mjs` - shared markdown helpers (`stripMd`, `inlineHtml`,
  `findMarkdownLeaks`) with tests in `lib/course-markdown.test.mjs`. Packs import these;
  never copy them into a converter.
- Existing packs: `ChatGPT Course/`, `Sovereignty Course/`,
  `Law Of Foundational Limits/`.

The local pack is the source of truth for text. CourseBrew is the delivery
target. Never let one silently drift from the other - `run-report.md` records the
last sync.

---

## 2. The Inkuzi data model, in one page

### Headless (the LMS)

Course -> Units -> Modules -> Activities (lessons). A lesson is a typed object in
`activity.settings.inkuzi` with schema `inkuzi.curriculum.v1`:

```
key, title, summary, objectives[], minutes, status, mindHack?, blocks[]
```

**Headless blocks only allow five prose types**: `heading`, `paragraph`, `list`,
`callout`, `quote` (`apps/api/src/curriculum/types.ts`). Anything richer is
rejected with `400 blocks[N].type is invalid`.

### CourseBrew (the editor + rich delivery)

The CourseBrew shadow (`coursebrew_blocks`, `coursebrew_lesson_extra`, ...)
stores full-fidelity blocks. The authorable catalog is 13 types:

```
paragraph, heading, callout, quote, code, divider,
image, illustration, diagram, animation, video, resource, knowledge-check
```

Learner delivery enriches Headless blocks from the shadow, **by index**, and
**only for published lessons**:

- if `shadow.blocks.length !== headless.blocks.length`, enrichment is silently
  skipped and the learner sees the plain Headless version;
- rich shadow blocks replace the Headless block at the same position;
- `illustration`/`animation` carry inline SVG in `svg` (sanitised, ≤ 200,000
  chars), `image`/`resource` need hosted URLs, `knowledge-check` carries
  questions with server-side answer keys.

**Rule: always write the Headless blocks as a projection of the shadow blocks,
same length, same order.** The projection used by the official migration
(`projectBlocksToSettings` in `apps/api/src/knowledge-check-migration.ts`):

| Shadow block | Headless projection |
|---|---|
| heading | heading (text) |
| list | list (items) |
| callout / quote / paragraph | same kind (text + html) |
| anything else (illustration, KC, divider, diagram, image, video...) | paragraph carrying its text (KC -> "Knowledge Check", illustration -> caption/alt) |

### Knowledge Check contract (`docs/ASSESSMENT-BLOCKS.md`)

`kind: "knowledge-check"`, 4-20 questions, modes `single` / `multi` /
`boolean`, 2-8 options for single/multi, `answer` = array of option ids,
optional `explanation`. Answer keys and explanations are server-only. Pass mark
is 75% (`max(2, min(n-1, ceil(.75n)))`), at most 3 attempts, reveal on pass or
3rd attempt. Invalid KC blocks fail the save with 400 - which is a feature:
never ship a broken check.

---

## 3. Getting in without an API token

`INKUZI_API_URL` / `INKUZI_API_TOKEN` are often absent. The owner's browser
session is the credential:

1. `browse.status` -> must be connected (real Chrome + browse extension).
2. Open https://inkuzi.com (logged in as the owner).
3. Run same-origin `fetch('/api/v1/...')` from the page via `browse.eval` - the
   httpOnly session cookie authenticates automatically. Never try to read the
   token; `document.cookie` will not have it.
4. The API base is `https://inkuzi.com/api/v1`.

Useful endpoints (all relative):

```
GET    /api/v1/courses/:id/authoring
PATCH  /api/v1/courses/:id                     {title, description, category, status, thumbnailAssetId}
POST   /api/v1/courses/:id/modules             {title, unitId}
PATCH  /api/v1/courses/:id/modules/:mid        {title}
DELETE /api/v1/courses/:id/modules/:mid
POST   /api/v1/courses/:id/modules/:mid/activities   {lesson: {...}}
PATCH  /api/v1/courses/:id/modules/:mid/activities/:aid {lesson: {...}}
PATCH  /api/v1/courses/:id/modules/:mid/activities/:aid/move {targetModuleId}
DELETE /api/v1/courses/:id/modules/:mid/activities/:aid
PATCH  /api/v1/courses/:id/modules/:mid/activities/order {orderedIds}
GET    /api/v1/coursebrew/courses/:id?includeRevisions=false
PUT    /api/v1/coursebrew/courses/:id          {course?, units?, modules?, lessons?, partial: true}
POST   /api/v1/courses/:id/media/upload        {filename, contentType, sizeBytes}
POST   /api/v1/assets/:assetId/confirm-media
POST   /api/v1/courses/:id/thumbnail/upload    {filename, contentType, sizeBytes}
POST   /api/v1/assets/:assetId/confirm
```

CourseBrew PUT shape per lesson:

```jsonc
{
  "activityId": "act_...",
  "status": "draft",
  "blocks": [{ "blockId": "b1", "ord": 0, "blockType": "paragraph", "data": { /* full block */ } }],
  "meta": {}, "revisions": [], "freePreview": false, "dripDays": 0
}
```

`partial: true` upserts only what you list and keeps the rest - always batch with
partial saves, never send a full snapshot unless you mean to replace everything.

---

## 4. The standard build sequence

1. **Research + write the local pack** (see `COURSE-GENERATION-PROMPT.md`):
   blueprint, modules, assessment keys, sources, media.
2. **Check for an existing course** in Studio (search by title) - update, never
   duplicate.
3. **Create the course** in CourseBrew (UI or `POST /api/v1/courses`), note the
   `crs_...` id.
4. **Convert markdown to blocks** (`build/convert.mjs` pattern): headings, paragraphs,
   lists, quotes, dividers, inline-SVG illustrations, structured Knowledge Checks
   with answers pulled from `assessment-keys.md`. Validate: every KC has >= 4
   questions and every answer letter maps to an option.
5. **Create modules and lessons** via the authoring API, PATCHing existing slots
   by position where the module already has lessons (titles may still be
   placeholders - match by index, not by title, for the first module).
6. **Write Headless settings** with the projected blocks (same count as the shadow).
7. **Write the CourseBrew shadow** with the full blocks, course extra
   (`author`, `pricing`, `profile`), unit/module extras and summaries.
8. **Upload media** (see section 6) and add the blocks that reference it.
9. **Set the thumbnail** (`thumbnail/upload` -> R2 PUT -> `assets/:id/confirm` ->
   `PATCH course {thumbnailAssetId}`).
10. **Verify** by read-back (section 7), update `run-report.md`, leave the
    course as a draft.

---

## 5. Traps we hit (the log)

- **PowerShell mangles UTF-8.** `Get-Content`/`Set-Content` round-trips turned
  em dashes into `â€”` and broke a regex. Use Node for any text transform that
  touches non-ASCII, or `-Encoding utf8` on both sides. Never debug mojibake by
  guessing - inspect with `node -e "JSON.stringify(fs.readFileSync(...))"`.
- **Markdown leaks into the rendered `html` field.** Converters emit both `text`
  (stripped) and `html` (rich) per block. A renderer that trusts `html` shows literal
  `*Caption:*` / `*Alt:*` if `inlineHtml()` only handles `**bold**`. Use the shared
  `lib/course-markdown.mjs` helpers (`stripMd`, `inlineHtml`) instead of redefining them:
  they cover bold, italic, code, links and strikethrough, and `findMarkdownLeaks()` lints
  generated JSON. Extend both functions together and add a test
  (`node --test lib/`). Every other learner-facing string field
  (KC prompts, answer explanations, options, summaries, objectives, Mind Hacks) must pass
  through `stripMd()`. `Law Of Foundational Limits/build/check-output.mjs` uses the shared
  linter - run it after every rebuild.
- **Mojibake can hide in `course.md` while `modules/*.md` are clean.** The build inputs
  were fine but the assembled `course.md` carried `â€”`, `Â·`, `â†’`, `âˆ©`, `â€¦` from an
  earlier Windows-1252 round-trip. Check every file, not just build inputs, and repair
  with explicit sequence replacements in Node (`â€”`→`—`, `Â·`→`·`, `â†’`→`→`,
  `âˆ©`→`∩`, `â€¦`→`…`), never by guessing in PowerShell.
- **Em dash vs hyphen in headings.** Module headings are `# Module 2 - The Two
  Sources...` with an em dash (U+2014). A `[·.:-]` character class silently misses
  it, so modules end up titled "Module 2". Include `[·.:—–-]`.
- **Headless block types are only five.** Posting an illustration or KC into
  `settings.blocks` fails with `blocks[N].type is invalid`. Project them.
- **Count alignment.** A shadow with more blocks than the Headless projection
  disables enrichment for that lesson (the known 0007 "1 shadow block vs 46
  headless" bug). Keep them equal.
- **The editor UI can look stale.** CourseBrew keeps local drafts in
  `localStorage` (`coursebrew_standalone_v1`). After API writes, a soft
  navigation may show the old tree; `location.reload()` shows the truth. Compare
  against `GET /authoring` before believing either side.
- **Chrome blocks public -> localhost requests** (Private Network Access /
  Local Network Access). A local dev server cannot feed data into the inkuzi.com
  page, even with CORS + `Access-Control-Allow-Private-Network: true`.
- **The clipboard is the reliable local channel.** Copy text from the shell,
  paste it into a hidden textarea in the page with a trusted `Control+V`, read
  `textarea.value` in `browse.eval`. No context cost, no network. Remember to
  clear the textarea first - paste appends.
- **`window` expando state may not survive between eval calls**; the DOM does.
  Keep the pasted payload in a textarea and parse it at the start of each script.
- **Inline `data:` media is rejected** by the shadow save (P2-14). Upload the
  file through the ticket flow instead. Illustration/animation SVG is the
  exception: it is inline in the `svg` field.
- **Presigned URLs expire** (300 s at upload). Delivery re-signs our own R2
  objects, so store the confirmed asset URL, not a hand-made one.
- **The image tool runs in the background.** Start the jobs, keep working, and
  wire the files in when the notices arrive.
- **The image tool can be unavailable** (`Invalid credential` when the image
  model is not configured). Fall back to authored artwork: design an SVG/HTML
  page, render it in a tab, and screenshot it to PNG (`browse.screenshot` with
  `selector` + `path`). That is how the thumbnail of The Law of Foundational
  Limits was made.
- **`browse.screenshot` only saves under its file roots**, by default the
  Temp folder - a project-relative path silently lands in Temp. Save there and
  copy the file into the pack with the shell.
- **`file:` URLs are blocked** in the browser (`Page.navigate to a file: URL`).
  Render local HTML by pasting it into a tab (clipboard) and
  `document.open(); document.write(text); document.close()`, or serve it and
  navigate a tab to localhost (top-level navigation is not blocked like a
  subresource fetch is).
- **Lesson ids in the UI vs API.** The editor URL shows a short UI id
  (`l-...`); the API uses `act_...`. Always resolve ids from `GET /authoring`.
- **Block-count parity can drift after a later write.** We saw 10 lessons lose
  1-2 Headless blocks between two verifications (416 -> 404) while the shadow
  stayed intact; re-pushing the same lessons from the local JSON restored
  416 = 416. Never trust an earlier parity check: re-verify at the end of the
  run, and treat drift as a defect to fix, not noise. Reload the editor tab so
  its local draft cannot resave stale state over API writes.

---

## 6. Media

- **Illustration / animation**: authored SVG inline. Presentation attributes
  only, one root `<svg viewBox>`, no `class`/`style`/`on*`, no external refs,
  SMIL only in `animation`. ≤ 200,000 chars.
- **Image / resource**: needs a hosted URL. Flow: `POST /courses/:id/media/upload`
  {filename, contentType, sizeBytes} -> PUT the bytes to the returned
  `uploadUrl` with the returned headers (from the browser) -> `POST
  /assets/:assetId/confirm-media` -> use `asset.url` in the block (`src` /
  `dataUrl`), with `alt` + `caption`.
- **Thumbnail**: same flow via `/thumbnail/upload` and `/assets/:id/confirm`,
  then `PATCH /courses/:id {thumbnailAssetId}`.
- **Getting file bytes into the browser**: `browse` has no file-input tool. Read
  the file as base64 in the shell, paste it into the page, decode:
  `const bin = atob(b64); const bytes = Uint8Array.from(bin, c => c.charCodeAt(0));`
  then build a `File`/`Blob` and use it in the ticket PUT.
- **Video**: YouTube/Vimeo only, verified live (oEmbed) before adding, ≤ 16 min,
  at most one per lesson. Never invent a URL.
- Every media block needs a caption and a text alternative.
- **Shipped resource**: the Foundational Limits Audit Worksheet is a `resource` block in
  Lesson 12, delivered as a **PDF** (asset `ast_3NsY3WfL95v9HTqevgIV6PIvq0J`,
  `application/pdf`, 2 pages, 124,804 bytes). The source stays in the pack as
  `media/foundational-limits-audit-worksheet.md`; the print layout is
  `build/worksheet.html`, rendered with headless Edge:
  `msedge --headless --disable-gpu --no-pdf-header-footer --print-to-pdf=... file:///...`.
  PDF is for downloadable resources, not for turning the course into an ebook.
- Long presigned asset URLs never need to enter the conversation: do the upload, build
  the block and push it in one in-page script.

---

## 7. Definition of done (per course)

- [ ] Course exists once, as a draft, correct title/slug/category/description.
- [ ] Unit 1 inert (Mastery Byte), modules and lessons in the planned order.
- [ ] Every lesson: objectives, minutes, summary, full block arc.
- [ ] Every KC: structured, >= 4 valid questions, answers only server-side.
- [ ] Headless projection count == shadow block count for every lesson.
- [ ] Mind Hack present on every application lesson.
- [ ] Media uploaded and referenced by confirmed URLs; captions + alt.
- [ ] Thumbnail set.
- [ ] Read-back evidence recorded in `run-report.md`.
- [ ] Nothing published; no other course touched.

---

## 8. Prompt notes to fold into COURSE-GENERATION-PROMPT.md

- State the delivery reality: the API token may be absent; writing happens
  through the owner's browser session, so "API or browser, never invent access"
  belongs in the prompt.
- Ask for one visual per lesson, explicitly: inline-SVG illustration, live
  diagram, animation, or a verified video - and require captions and alt text.
- Require the Headless projection rule and the count-alignment check in the QA
  gates, not just "accepted writes".
- Keep answer keys out of the local learner-facing pack and out of Headless
  settings; only the shadow stores them.
- Record media inventory with confirmed asset ids in `run-report.md`.
- Sanitise every learner-facing string, not just paragraphs: the generated `html` must
  render inline emphasis, and KC prompts/explanations/options must be stripped. Require a
  lint pass over the generated JSON before upload.
- No PDF export unless asked.

## 9. Open challenges

- No verified video media yet: finding and verifying suitable YouTube/Vimeo
  lectures takes real time; the course currently has none.
- Thumbnails are one image per course; there is no bulk thumbnail flow yet.
- Learner delivery of a draft cannot be exercised (the DTO is intentionally
  null). Enrichment is verified by data alignment, not by a live learner render.
- PDF export is out of scope for now (deselected by the owner on
  2026-12-23); the Sovereignty pack still has the only PDF.
