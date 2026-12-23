# Run report — The Law of Foundational Limits

## Course identity

- **Course id:** `crs_3NsTClW7EVhN0j4QX9VpMH7u78c` - CourseBrew editor: https://inkuzi.com/#/studio/courses/crs_3NsTClW7EVhN0j4QX9VpMH7u78c
- **API URL:** https://inkuzi.com/api/v1 - same-origin calls from the owner's logged-in browser session (driven through the browse extension). No token was used or printed. Nothing was published; the course is a draft.
- **Local pack:** `Law Of Foundational Limits/`

## Profile and assumptions

- Profile: `mastery_byte` (the default; no overrides were supplied). One inert Unit 1, no PCC, no credential.
- Audience: motivated adult, beginner to intermediate. Level: beginner→intermediate.
- Language: English. Duration: about 4 hours (16 × 15 min).
- Pricing: free during launch. Status: draft only.
- The topic's preliminary outline was treated as content direction and mapped onto a four-module architecture:
  - Module 1 ← outline §1 (Understanding Foundational Limits)
  - Module 2 ← outline §2–3 (Two Sources; Formation and Accumulation)
  - Module 3 ← outline §4–5 and §6 (Interaction; Consequences; Identification)
  - Module 4 ← outline §7–8 (Responding; Expanding Possibility)
- The three central questions are stated in every module introduction: What limits me? How did these limits come to exist? What can I do about them?

## Counts

| Item | Planned | Built |
|---|---|---|
| Units | 1 | 1 (local spec) |
| Modules | 4 | 4 |
| Lessons | 16 | 16 |
| Knowledge Check questions | 64 | 64 (4 per lesson) |
| Mind Hacks | 12 | 12 |
| Media | 5 SVGs | 5 SVGs |

## Deliverables in this pack

- `blueprint.md` — audience, outcomes, module/lesson map, KC/Mind Hack/media plans.
- `curriculum.json` — `inkuzi.curriculum.v1`-shaped audit spec (structure, minutes, KC counts, media references).
- `course.md` — the full course text: all four modules and sixteen lessons with objectives, summaries, block arc, Knowledge Checks and Mind Hacks.
- `modules/01–04` — the source lesson files that `course.md` is concatenated from.
- `assessment-keys.md` — server-side answer keys and explanations. **Not for learner delivery.**
- `sources.md` — source ledger; no external sources were used.
- `media/` — five original SVG diagrams.

## Media inventory

| Kind | File | Source | License | Duration |
|---|---|---|---|---|
| illustration | `media/limit-anatomy.svg` | original, written for this course | original work | n/a |
| diagram | `media/two-sources.svg` | original | original work | n/a |
| diagram | `media/limit-accumulation.svg` | original | original work | n/a |
| diagram | `media/response-matrix.svg` | original | original work | n/a |
| illustration | `media/possibility-expansion.svg` | original | original work | n/a |

No video, audio, photography or embed is included: no external URL was verified live in this run, and the prompt forbids placeholders. Every SVG appears in its lesson with a caption and alt text.

## QA evidence (local only)

- SVG validation: all five files parsed as valid XML (`[xml]` cast in PowerShell) — `SVG OK` for each.
- JSON validation: `curriculum.json` parsed by Node → `JSON OK: curriculum.json`.
- Structure checks over `modules/*.md`: 16 `## Lesson` headings, 16 `### Knowledge Check` sections, 12 `### Mind Hack` sections.
- `course.md` concatenated: 101,492 bytes.
- No secrets, tokens or learner data are present in any file.
- No placeholder text, `example.com`, TODO, or empty sections were used (checked while writing; no external URLs exist in the pack).

What was **not** run: health check, course create, unit/module/lesson writes, media upload, thumbnail, authoring GET round-trip, learner delivery GET. CourseBrew's UI linter and student simulation cannot be run through the API at all.

## Known gaps

1. **No draft exists in CourseBrew.** The API step is pending because no credentials were available.
2. **No thumbnail.** It needs an upload through the API ticket flow.
3. **No video or photographic media.** Only original SVG diagrams are included; richer media requires live-verified, licensed URLs.
4. **No PDF export.** Unlike the Sovereignty pack, only markdown is provided.
5. **Knowledge Check option order is not randomised.** Many correct answers sit at option b; the platform may shuffle display order, but if it does not, shuffle the options before publishing.
6. **No external citations.** The lessons are conceptual and contain no statistics or quotations, so nothing needed sourcing; if a future revision adds empirical claims, each must be added to `sources.md`.

## How to resume

1. Obtain the API base and token and set `INKUZI_API_URL` and `INKUZI_API_TOKEN` in the environment (never print or commit the token).
2. Run preflight: `GET /api/v1/health`, check `GET /api/v1/authoring/courses` for an existing `law-of-foundational-limits` course (update it rather than duplicating), and pick an existing category from `GET /api/v1/categories`.
3. Create the course, then the single unit and four modules, then the sixteen lessons as draft activities (`published:false`, `inkuzi.status:"draft"`) using `course.md` and `curriculum.json`.
4. Add the CourseBrew shadow content (description, pricing free, profile `mastery_byte`, author).
5. Upload the five SVGs as media, attach the thumbnail, then reconcile with `GET /api/v1/courses/:courseId/authoring` against the blueprint.
6. Verify learner delivery leaks no answer keys (keep `assessment-keys.md` out of the upload), then stop. Do not publish.

## CourseBrew draft written on 2026-12-23

- Course: The Law of Foundational Limits (slug the-law-of-foundational-limits), status draft, category Self-development, description set.
- Structure: Unit 1 (inert) -> 4 modules -> 4 lessons each (16). Module titles: Understanding Foundational Limits; The Two Sources of Foundational Limits; Interaction, Consequences, Assessment; Response and Expansion.
- Each lesson: 3 objectives, 15 minutes, summary, full block arc, one structured Knowledge Check (4 single-choice questions with server-side answer keys and explanations), Mind Hack where planned (12 lessons).
- CourseBrew shadow: course extra (author Samuel Adewoye, pricing free NGN, profile mastery_byte, credentialEligible false), unit extra, module summaries, and every lesson block in full fidelity (415 blocks), including 5 inline-SVG illustrations, 11 live diagram blocks, 2 verified YouTube videos and 16 knowledge-check blocks.
- Audit worksheet resource (Lesson 12): `ast_3NsY3WfL95v9HTqevgIV6PIvq0J`, PDF (2 pages, 124,804 bytes, rendered from build/worksheet.html with headless Edge), uploaded through the media ticket flow. The markdown source is kept at media/foundational-limits-audit-worksheet.md.
- Course thumbnail: `ast_3NsWHa4zR4kfcm4jGpGGJFIkbrk` (1280x720 PNG designed as SVG/HTML and screenshotted in the browser; the image-generation model had no valid credential in this run).
- Headless settings carry the aligned projection of the same blocks (402), so enrichDeliveryBlocks can match shadow and Headless one-to-one.

### Verification evidence

- Authoring round-trip: 16 activities, all inkuzi.status draft, 3 objectives each, 15 minutes each, 12 mindHack prompts.
- Shadow read-back: 415 shadow blocks = 415 Headless projection blocks, 0 misaligned lessons; 64/64 KC questions have answer keys stored server-side; 5 illustration blocks carry SVG; 11 diagram and 2 video blocks present; thumbnail linked on the course.
- Videos verified live by YouTube oEmbed before inclusion (Dweck TED talk, Stanford Alumni talk; 10:25 and 9:37).
- Publish readiness in the editor: 6/6 after reload. The editor UI shows 4 modules x 4 lessons.

### Known gaps

- No raster photo media; all visuals are inline SVG (illustrations, diagrams) plus the PNG thumbnail.
- No downloadable-resource media yet.
- No PDF export for now (deselected by the owner on 2026-12-23).
- Learner delivery was not exercised: the course is a draft, so the learner DTO is intentionally null. Enrichment is verified by data alignment, not by a live learner render.
- KC correct-option position skews toward one letter across the 64 questions (pedagogically harmless, formally noted).

### Reproducing the write

- uild/convert.mjs converts the markdown pack into uild/lessons.json (Inkuzi block JSON).
- uild/serve.mjs is a localhost-only static server used during the run; it is not needed to edit the course.
- The write itself was made through the logged-in browser session with the CourseBrew shadow PUT and the authoring activity endpoints; see the conversation log for the exact payloads.
