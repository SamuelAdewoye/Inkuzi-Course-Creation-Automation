# Survival to Sovereignty — Build Plan (Medullam Stores Learn)

Decisions (2026-12-11):
- 3 standalone courses: 101 Understanding Survival · 202 Developing Self-Mastery · 303 Exercising Sovereignty
- Reuse existing "Survival To Sovereignty 101" (crs_3Mh2mlmwyw0Y9BMQg0IKMA0Q19d) for Level 101
- Videos: short explainers, max ~15-20 min, 1 per lesson
- Lessons: compact (one concept, ~15-20 min incl. video/exercise)
- Access: Free for limited time; Instructor: Samuel Adewoye

## Platform API (shop.medullam.com, logged-in session)
- GET  /api/v1/courses/:id/authoring
- PATCH /api/v1/courses/:id  (title, authorName, category, level, outcome, pricing{model,currency,price}, description...)
- POST /api/v1/courses/:id/units {title, summary?} · PATCH .../units/:uid · DELETE · PATCH .../units/order {orderedIds}
- POST /api/v1/courses/:id/modules {title, unitId?} · PATCH .../modules/:mid {title} · DELETE · PATCH .../modules/order
- POST /api/v1/courses/:id/modules/:mid/activities {lesson:{schema:"inkuzi.curriculum.v1",key,title,summary,objectives,minutes,blocks,status}}
- PATCH .../activities/:aid {lesson:{...same}} · PATCH .../move {targetModuleId} · PATCH .../order {orderedIds} · DELETE
- POST /api/v1/courses/:id/media/upload {filename,contentType,sizeBytes} -> upload URL -> PUT file -> POST /api/v1/assets/:id/confirm-media
- POST /api/v1/courses/:id/thumbnail/upload similar -> /assets/:id/confirm

## Block schemas (editor default shapes)
- paragraph {id,type:"paragraph",text} (html optional)
- heading {id,type:"heading",text} (+level h2/h3 on render)
- list {id,type:"list",items:[string]}
- callout {id,type:"callout",text}  (Key Takeaway)
- quote {id,type:"quote",text,attribution}
- divider {id,type:"divider"}
- image {id,type:"image",src(https),alt,caption,aspect:"16:9"}
- diagram {id,type:"diagram",kind:"flow"|"layers",title,spec,caption}  spec: "A -> B -> C" or newline layers
- video {id,type:"video",title,url(https youtube/vimeo),duration,caption,showChapters:true,chapters:[{id,time,label}],showTranscript:false,transcript,requiredToComplete:false}
- resource {id,type:"resource",fileName,fileType,fileSize,description,dataUrl(https or data:application/pdf|text/plain|application/zip|image/ <=262144 chars)}
- quiz {id,type:"quiz",quizMode:"single"|"multi"|"boolean"|"short",question,options:[{id,text,isCorrect}],acceptedAnswer,points,required,explanation}
- assignment {id,type:"assignment",title,prompt,submissionType,starterTemplate,rubricEnabled:true,rubric:[{id,criterion,points,expectation}]}

Lesson template (compact): heading(The Question) · paragraph(Concept) · diagram(Mechanism) · paragraph(Linking) · heading(When protection becomes limitation / Distinction as list) · list · image(credit caption) · paragraph(Application) · callout(Power Move) · video · quote(Reflection) · quiz · paragraph(Summary) · assignment(module exercise in 2nd lesson of module)

## Structure per course
Unit 1 (renamed "Level 101 - Understanding Survival" etc.)
- Module 101.1 The Nature of Survival: L1 Understanding Survival, L2 The Architecture of Self-Preservation (+exercise: Preservation Inventory in L2 assignment)
- Module 101.2 The Psychology of Survival: L3 Fear, Threat, and Vulnerability, L4 Scarcity, Status, and Belonging (+Motivation Map)
- Module 101.3 The Architecture of Self-Sabotage: L5 Protective Adaptations, L6 Self-Sabotage and Learned Powerlessness
- Module 101.4 Survival, Scarcity, and Powerlessness: L7 The Economics and Politics of Survival, L8 Beyond Survival (+Capstone lesson: The Personal Survival Audit as assignment)
- Capstone lesson: Personal Survival Audit (101) / Personal Operating System (202) / Sovereignty Blueprint (303)

202 modules: 202.1 Self-Knowledge (Understanding the Self; Values, Beliefs, Needs, and Motivations) · 202.2 Self-Discovery (Discovering Potential; Direction, Purpose, and Self-Expression) · 202.3 Self-Regulation (Emotional and Cognitive Regulation; From Reactivity to Responsibility) · 202.4 Self-Discipline and Self-Governance (Self-Discipline and Execution; Self-Governance and Personal Authority)
303 modules: 303.1 Understanding Power (The Nature of Power; Sources and Dimensions of Power) · 303.2 Agency, Autonomy, and Authority (Agency and Autonomy; Authority, Responsibility, and Boundaries) · 303.3 Dependency, Leverage, and Strategic Power (Dependency and Interdependence; Strategic Thinking, Patience, and Leverage) · 303.4 Creative Sovereignty (Creative Power and Resource Creation; Living and Building Sovereignly)
