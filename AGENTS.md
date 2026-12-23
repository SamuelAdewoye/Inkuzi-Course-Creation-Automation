# AGENTS.md

Repo-wide instructions for agents working in this folder. Read this first, then the
two documents it points to.

## What this workspace is

- `COURSE-CREATION-GUIDE.md` - how courses get into CourseBrew/Inkuzi, plus the trap log.
  Read it before touching delivery.
- `COURSE-GENERATION-PROMPT.md` - the reusable CourseForge prompt: research, outline,
  write, QA. Read it before authoring a new course.
- One folder per course: `ChatGPT Course/`, `Sovereignty Course/`,
  `Law Of Foundational Limits/`. Each is a self-contained pack with `modules/*.md`
  (build inputs), `course.md` (assembled course), `curriculum.json`, `assessment-keys.md`,
  `media/`, `run-report.md`, and usually `build/` scripts.
- `lib/course-markdown.mjs` - shared, tested helpers (`stripMd`, `inlineHtml`,
  `findMarkdownLeaks`). Packs import it; never copy these into a course converter.

The local pack is the source of truth for text; CourseBrew is the delivery target.
Never let the two silently drift - `run-report.md` records the last sync.

## Golden rules

1. **Never hand-edit generated JSON.** `build/lessons.json` and
   `build/lessons-media.json` are outputs. Change `modules/*.md` or the converter, then
   regenerate.
2. **Always write Headless blocks as a same-length, same-order projection of the shadow
   blocks.** A count mismatch silently disables learner enrichment.
3. **Draft only.** Never publish, never delete another course, never touch another tenant.
4. **Answer keys and explanations stay server-side.** Never put them in the learner-facing
   pack or in Headless settings.
5. **Do not invent sources, media URLs or video ids.** Verify every URL live.
6. **At the end of a build, update `run-report.md` and the trap log in
   `COURSE-CREATION-GUIDE.md`.**

## Markdown and encoding gotchas (the one that keeps recurring)

Blocks carry both a stripped `text` field and a rich `html` field. Production may render
`html`, so any inline markdown the renderer does not understand shows up literally for
learners - e.g. `*Caption:*` and `*Alt:*` from a diagram line.

- Import `stripMd` / `inlineHtml` from `lib/course-markdown.mjs` instead of redefining
  them. They are kept in sync and cover bold, italic, code, links and strikethrough; extend
  both together and add a test if you extend them.
- Every other learner-facing string field must go through `stripMd()` too: KC prompts,
  answer explanations, options, summaries, objectives, Mind Hacks, captions, alt text.
- After regenerating, lint the output JSON for leftover markdown and mojibake. In
  `Law Of Foundational Limits/` run:
  `node build/check-output.mjs`
- **PowerShell mangles UTF-8.** Do any text transform involving non-ASCII in Node, or pass
  `-Encoding utf8` on both read and write. Never debug mojibake by guessing - list the
  distinct non-ASCII runs first.
- Assembled files such as `course.md` can carry mojibake (`â€”`, `Â·`, `â†’`, `âˆ©`, `â€¦`)
  even when `modules/*.md` are clean. Scan every file, not just build inputs.

## Typical build loop (per course)

```powershell
# from the course folder
node build/convert.mjs      # modules/*.md -> build/lessons.json
node build/add-media.mjs    # -> build/lessons-media.json
node build/check-output.mjs  # lint for markdown/mojibake leaks (where present)

# from the workspace root, after changing shared helpers
node --test lib/
```

Check the course's `build/` folder first - script names differ between packs. Then follow
the delivery sequence in `COURSE-CREATION-GUIDE.md` §4 and verify with a read-back before
recording evidence in `run-report.md`.
