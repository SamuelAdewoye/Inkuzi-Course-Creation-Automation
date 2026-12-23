# How ChatGPT Works — Build Plan (Medullam Stores Learn)

Decisions (2026-12-11):
- 1 standalone course: "How ChatGPT Works: For Curious Minds" — 4 units · 8 modules · 24 lessons + capstone
- Reuse existing stub crs_3N0sc7CKOrhmT3Se1USwJBGQJsw (slug untitled-course), populated in place; delete empty Welcome module; rename its 2 units and add Units 3–4
- Videos: short explainers, max ~15-20 min, 1 per lesson; embedded/credited only, not downloaded
- Photos: 1 openly licensed (CC0/CC BY/CC BY-SA) photo per lesson, credited in the lesson
- Lessons: compact (one concept, ~15-20 min incl. video/exercise)
- Access: Free for limited time; Instructor: Samuel Adewoye; Level: Beginner
- Category: no Technology/AI category exists on the platform (categories: Business, Financial Education, Personal Finance, Product Design, Self-Development, Web Design, Web Design Education), so category left blank — same as Survival to Sovereignty 303
- Structure: Unit 1 Understanding ChatGPT (M1 What Exactly Is ChatGPT?, M2 How ChatGPT Learned to Communicate) · Unit 2 Inside the Machine (M3 How ChatGPT Understands Context, M4 How ChatGPT Generates Responses) · Unit 3 Making ChatGPT Useful (M5 The Art and Science of Prompting, M6 What ChatGPT Can Actually Do) · Unit 4 Thinking Beyond ChatGPT (M7 The Limitations and Implications of AI, M8 Becoming an Intelligent AI User + Capstone: Build Your Personal AI-Powered Productivity System)
- Adaptations from the Sovereignty pattern: Knowledge Check uses a heading + list of questions (Sovereignty lessons have 2 empty paragraphs there — a builder defect); each module's Checkpoint + Practice Lab + Mastery Habits exercise set sits in lesson 3 of the module (ChatGPT modules have 3 lessons, Sovereignty had 2)

## Platform API (shop.medullam.com, logged-in session)
- GET  /api/v1/courses/:id/authoring
- PATCH /api/v1/courses/:id  (title, authorName, category, level, outcome, pricing{model,currency,price}, description...)
- POST /api/v1/courses/:id/units {title,summary?} · PATCH .../units/:uid · DELETE · PATCH .../units/order {orderedIds}
- POST /api/v1/courses/:id/modules {title, unitId?} · PATCH .../modules/:mid {title} · DELETE · PATCH .../modules/order
- POST /api/v1/courses/:id/modules/:mid/activities {lesson:{schema:"inkuzi.curriculum.v1",key,title,summary,objectives,minutes,blocks,status}}
- PATCH .../activities/:aid {lesson:{...same}} · PATCH .../move {targetModuleId} · PATCH .../order {orderedIds} · DELETE
- POST /api/v1/courses/:id/media/upload {filename,contentType,sizeBytes} -> upload URL -> PUT file -> POST /api/v1/assets/:id/confirm-media
- POST /api/v1/courses/:id/thumbnail/upload similar -> /assets/:id/confirm

## Block schemas (as actually used in built Sovereignty courses)
Only heading / paragraph / list / callout / quote blocks are used; diagrams, videos, photos and quizzes are represented as text paragraphs.
- heading {id,type:"heading",text}
- paragraph {id,type:"paragraph",text}
- list {id,type:"list",items:[string]}
- callout {id,type:"callout",text}  (Key Takeaway / Power Move)
- quote {id,type:"quote",text,attribution?}

Standard lesson template (compact): heading(The Question) · paragraph(Concept) · paragraph(diagram description + title) · paragraph(Mechanism) · heading(The Distinction) · list · paragraph + Photo credit · paragraph(Application) · callout(Key Takeaway) · paragraph(Watch: ...) · quote(Reflection line) · heading(Knowledge Check) · list(questions) · [lesson 3: Module Exercise heading/list/callout] · paragraph(Summary) · paragraph(Reflection: Mind Hack)

Lesson object: {schema:"inkuzi.curriculum.v1", key: slug, title, summary: one sentence, objectives:[same sentence], minutes, blocks, status:"published"}
Minutes from source estimates where given (M1: 11/13/16, M2: 13 each), else 15; capstone 20.

## Source
Mastery Byte How ChatGPT Works (Complete Course) 42cacdb133af804e89fccaef9fda1102.md (repo root): full lesson bodies for Modules 1–3 (lines 91–1915), outlines for Modules 4–8 (lines 1441–1486, 1917–2116), capstone (2118–2162). Modules 4–8 bodies written from outline bullets in the same compact style.

## Completion (2026-12-11)
Built on platform (crs_3N0sc7CKOrhmT3Se1USwJBGQJsw): 4 units, 8 modules, 24 lessons + capstone, all published. Welcome stub module deleted; units renamed/added. Metadata: author Samuel Adewoye, Beginner, Free (open access, NGN 0), outcomes set in CourseBrew publish modal (API stores first line in list-row outcome). Category left blank — no Technology/AI category exists. No thumbnail (like Sovereignty 202/303); slug still `untitled-course`. Media: asset-register.csv (48 assets: 24 photos + 24 videos, verified durations/licences). Note: CourseBrew republish resets lesson minutes to 0 — minutes were re-PATCHed afterwards (M1 11/13/16, M2 13, M3–M8 15, capstone 20).
