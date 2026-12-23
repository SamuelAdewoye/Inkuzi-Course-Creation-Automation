// Adds media blocks to build/lessons.json -> build/lessons-media.json.
// Diagram spec: flow = "A -> B -> C", layers = one row per line.
import fs from "node:fs";

const data = JSON.parse(fs.readFileSync("build/lessons.json", "utf8"));

const media = {
  "Limits, Constraints, Boundaries, Obstacles": {
    kind: "layers",
    title: "The vocabulary stack",
    spec: "Limit - the underlying condition that reduces what is possible\nConstraint - a limit that is enforced by something\nBoundary - the line a constraint draws\nObstacle - the specific thing in the way today",
    caption: "One condition can appear as all four - which is why naming it precisely matters.",
  },
  "Why Some Limits Stay Invisible": {
    kind: "flow",
    title: "Three ways a limit hides",
    spec: "Overwhelming -> Normalised -> Internalised",
    caption: "Plus a fourth case: someone benefits from it staying unseen.",
  },
  "Internal Limits: Conditions You Keep Choosing": {
    kind: "layers",
    title: "Layers of self-generated limits",
    spec: "Accumulated consequences\nPersonal agreements and obligations\nRelationships and associations\nBeliefs and mental models\nHabits\nChoices and decisions",
    caption: "Upper layers are easier to change when you start from the lower ones.",
  },
  "From Temporary Limitation to Permanent Arrangement": {
    kind: "flow",
    title: "How a temporary arrangement hardens",
    spec: "Temporary workaround -> Repeated choice -> Reinforcement -> Normalisation -> Structural permanence",
    caption: "Nothing here was decided once; it was decided often.",
  },
  "When Circumstance Becomes Belief": {
    kind: "flow",
    title: "The loop that writes a belief",
    spec: "Circumstance -> Explanation -> Expectation -> Behaviour -> Reinforced circumstance",
    caption: "The belief is not the start of the loop - it is the loop's summary.",
  },
  "Breaking Mutually Reinforcing Cycles": {
    kind: "flow",
    title: "Breaking a cycle at its cheapest link",
    spec: "Map the loop -> Find the cheapest link -> Interrupt once -> Substitute -> Sustain",
    caption: "The cheapest link is rarely the most dramatic one.",
  },
  "What Limits Cost You": {
    kind: "layers",
    title: "The cost ledger",
    spec: "Options you never see\nAgency and autonomy\nCapacity and leverage\nTime and momentum\nCompounding effects",
    caption: "The visible cost is rarely the largest one.",
  },
  "Auditing Your Own Limits": {
    kind: "flow",
    title: "The audit sequence",
    spec: "Fact or assumption? -> Where did it come from? -> Can it move? -> Annual cost -> Priority -> First action",
    caption: "The table's value is the order of the columns, not the length.",
  },
  "Accept, Negotiate, Challenge": {
    kind: "flow",
    title: "Choosing a response",
    spec: "Assess movability -> Challenge what moves -> Negotiate what partly moves -> Accept what cannot move yet -> Reduce dependence on the rest",
    caption: "Acceptance is a holding position, not an end state.",
  },
  "Removing Self-Imposed Limits": {
    kind: "flow",
    title: "Testing a rule you inherited",
    spec: "Spot the rule -> State it plainly -> Test it against evidence -> Replace it -> Practice the new one",
    caption: "A rule you never tested is not a limit - it is a habit of thinking.",
  },
  "Operating Within Constraints, Building Alternatives": {
    kind: "flow",
    title: "Four levers inside a constraint",
    spec: "Build capacity -> Increase access -> Reposition -> Create alternatives",
    caption: "You rarely need all four; you usually need to know which one is binding.",
  },
};

// Verified live via YouTube oEmbed on 2026-12-23. One per lesson, <= 16 min.
const videos = {
  "When Circumstance Becomes Belief": {
    url: "https://www.youtube.com/watch?v=_X0mgOOSpLU",
    title: "The power of believing that you can improve - Carol Dweck (TED)",
    duration: "10:25",
    caption: "Carol Dweck on fixed versus growth mindsets: how an explanation of a circumstance becomes an expectation. TED, 2014.",
  },
  "Removing Self-Imposed Limits": {
    url: "https://www.youtube.com/watch?v=hiiEeMN7vbQ",
    title: "Developing a Growth Mindset with Carol Dweck (Stanford Alumni)",
    duration: "9:37",
    caption: "A longer conversation on how beliefs about ability are formed, tested and changed. Stanford Alumni, 2014.",
  },
};

let added = 0;
for (const m of data.modules) {
  for (const lesson of m.lessons) {
    const insert = [];
    const spec = media[lesson.title];
    if (spec) {
      insert.push({
        id: `dia-${lesson.key}`,
        type: "diagram",
        kind: spec.kind,
        title: spec.title,
        spec: spec.spec,
        caption: spec.caption,
      });
    }
    const video = videos[lesson.title];
    if (video) {
      insert.push({
        id: `vid-${lesson.key}`,
        type: "video",
        url: video.url,
        title: video.title,
        duration: video.duration,
        caption: video.caption,
      });
    }
    if (!insert.length) continue;
    const kcIndex = lesson.blocks.findIndex((b) => b.type === "knowledge-check");
    if (kcIndex === -1) lesson.blocks.push(...insert);
    else lesson.blocks.splice(kcIndex, 0, ...insert);
    added += insert.length;
  }
}

fs.writeFileSync("build/lessons-media.json", JSON.stringify(data, null, 2));
console.log(`diagrams added: ${added}`);
console.log(`total blocks: ${data.modules.reduce((n, m) => n + m.lessons.reduce((k, l) => k + l.blocks.length, 0), 0)}`);
