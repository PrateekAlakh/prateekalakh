import assert from "node:assert/strict";
import test from "node:test";
import { availableChoices, branchFromCheckpoint, choose, emptyDiscoveries, emptySave, parseSave, restoreCheckpoint, serializeSave, startRun, storyMap, validateStory, walk } from "./engine.ts";
import { story } from "./story/index.ts";

const routes: { ending: string; choices: string[]; discoveries: { endings: string[]; nodes: string[]; people: string[] } | null }[] = [
  {
    "ending": "ending-table",
    "choices": [
      "m-next",
      "m-clock",
      "m-stay",
      "m-again",
      "m-stay-more",
      "m-after-minute",
      "m-clock-walk",
      "s-read-note",
      "s-after-note",
      "s-talk",
      "s-name",
      "s-after-name",
      "s-to-wrong",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-normal",
      "am-out",
      "am-dish-1",
      "am-week-on",
      "am-small-on",
      "am-hug",
      "am-hug-on"
    ],
    "discoveries": null
  },
  {
    "ending": "ending-usual",
    "choices": [
      "m-next",
      "m-clock",
      "m-stay",
      "m-again",
      "m-stay-more",
      "m-after-minute",
      "m-clock-walk",
      "s-read-note",
      "s-after-note",
      "s-talk",
      "s-name",
      "s-after-name",
      "s-to-wrong",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-spill",
      "am-stay-night",
      "mem-full-mug",
      "mem-keep-memory",
      "mem-yellow-on",
      "mem-set-bed",
      "ow-sleep-usual",
      "an-usual-sent"
    ],
    "discoveries": null
  },
  {
    "ending": "ending-chosen",
    "choices": [
      "m-next",
      "m-clock",
      "m-stay",
      "m-again",
      "m-stay-more",
      "m-after-minute",
      "m-clock-walk",
      "s-read-note",
      "s-after-note",
      "s-talk",
      "s-name",
      "s-after-name",
      "s-to-wrong",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-spill",
      "am-stay-night",
      "mem-full-mug",
      "mem-keep-memory",
      "mem-yellow-on",
      "mem-set-bed",
      "ow-sleep-chosen",
      "an-chosen-on"
    ],
    "discoveries": null
  },
  {
    "ending": "ending-sent",
    "choices": [
      "m-next",
      "m-clock",
      "m-stay",
      "m-again",
      "m-stay-more",
      "m-after-minute",
      "m-clock-walk",
      "s-read-note",
      "s-after-note",
      "s-talk",
      "s-name",
      "s-after-name",
      "s-to-wrong",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-spill",
      "am-stay-night",
      "mem-full-mug",
      "mem-keep-memory",
      "mem-yellow-on",
      "mem-set-write",
      "mem-type-warn",
      "w-send",
      "w-sent-home",
      "ow-sent-end"
    ],
    "discoveries": null
  },
  {
    "ending": "ending-late",
    "choices": [
      "m-next",
      "m-reply",
      "m-send",
      "m-wait",
      "m-read-back",
      "m-press",
      "m-leave-thread",
      "m-warned-bus",
      "s-help",
      "s-flour",
      "s-ask-list",
      "s-after-list",
      "s-board-sam",
      "s-ask-driver",
      "s-after-driver",
      "s-aisle-on",
      "s-glass-on",
      "s-pair-on",
      "s-ann-on",
      "bd-1-on",
      "bd-2-on",
      "bd-3-on",
      "s-early",
      "s-early-walk",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-spill",
      "am-stay-night",
      "mem-full-mug",
      "mem-keep-memory",
      "mem-yellow-on",
      "mem-set-write",
      "mem-type-warn",
      "w-send",
      "w-sent-people",
      "ow-find-sam",
      "ow-sam-walk",
      "ow-sam-end",
      "an-late-on"
    ],
    "discoveries": null
  },
  {
    "ending": "ending-scarf",
    "choices": [
      "m-next",
      "m-clock",
      "m-stay",
      "m-again",
      "m-stay-more",
      "m-after-minute",
      "m-clock-walk",
      "s-read-note",
      "s-after-note",
      "s-talk",
      "s-name",
      "s-after-name",
      "s-to-wrong",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-spill",
      "am-stay-night",
      "mem-full-mug",
      "mem-keep-memory",
      "mem-yellow-on",
      "mem-set-write",
      "mem-type-warn",
      "w-send",
      "w-sent-people",
      "ow-find-marlow",
      "ow-marlow-return",
      "ow-give-on"
    ],
    "discoveries": null
  },
  {
    "ending": "ending-kept",
    "choices": [
      "m-next",
      "m-clock",
      "m-stay",
      "m-again",
      "m-stay-more",
      "m-after-minute",
      "m-clock-walk",
      "s-read-note",
      "s-after-note",
      "s-talk",
      "s-name",
      "s-after-name",
      "s-to-wrong",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-spill",
      "am-stay-night",
      "mem-full-mug",
      "mem-keep-memory",
      "mem-yellow-on",
      "mem-set-bed",
      "ow-sleep-kept",
      "an-kept-on"
    ],
    "discoveries": null
  },
  {
    "ending": "ending-burned",
    "choices": [
      "m-next",
      "m-clock",
      "m-stay",
      "m-again",
      "m-stay-more",
      "m-after-minute",
      "m-clock-walk",
      "s-read-note",
      "s-after-note",
      "s-talk",
      "s-name",
      "s-after-name",
      "s-to-wrong",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-spill",
      "am-stay-night",
      "mem-full-mug",
      "mem-keep-memory",
      "mem-yellow-on",
      "mem-set-write",
      "mem-type-warn",
      "w-send",
      "w-sent-people",
      "ow-alley",
      "ow-burn",
      "ow-burned-on"
    ],
    "discoveries": null
  },
  {
    "ending": "ending-warning",
    "choices": [
      "m-next",
      "m-clock",
      "m-stay",
      "m-again",
      "m-stay-more",
      "m-after-minute",
      "m-clock-walk",
      "s-read-note",
      "s-after-note",
      "s-talk",
      "s-name",
      "s-after-name",
      "s-to-wrong",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-spill",
      "am-stay-night",
      "mem-full-mug",
      "mem-keep-memory",
      "mem-yellow-on",
      "mem-set-write",
      "mem-type-warn",
      "w-hold",
      "w-draft-on",
      "ow-ch-warn-walk",
      "ow-night-send",
      "w-fn-keep",
      "an-warn-on"
    ],
    "discoveries": null
  },
  {
    "ending": "ending-night",
    "choices": [
      "m-next",
      "m-clock",
      "m-stay",
      "m-again",
      "m-stay-more",
      "m-after-minute",
      "m-clock-walk",
      "s-read-note",
      "s-after-note",
      "s-talk",
      "s-name",
      "s-after-name",
      "s-to-wrong",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-spill",
      "am-go-seek",
      "r-ask-cost",
      "r-after-cost",
      "r-night",
      "r-stay-out",
      "r-laugh-on",
      "sc-home",
      "mem-mug",
      "mem-keep-memory",
      "mem-yellow-on",
      "mem-set-write",
      "mem-type-warn",
      "w-send",
      "w-sent-people",
      "ow-find-rin",
      "ow-rin-stay",
      "ow-rin-night-on"
    ],
    "discoveries": null
  },
  {
    "ending": "ending-minute",
    "choices": [
      "m-next",
      "m-clock",
      "m-stay",
      "m-again",
      "m-stay-more",
      "m-after-minute",
      "m-clock-walk",
      "s-read-note",
      "s-after-note",
      "s-talk",
      "s-name",
      "s-after-name",
      "s-to-wrong",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-spill",
      "am-go-seek",
      "r-ask-cost",
      "r-after-cost",
      "r-night",
      "r-stay-out",
      "r-laugh-on",
      "sc-minute",
      "mem-enter",
      "end-minute-go"
    ],
    "discoveries": null
  },
  {
    "ending": "ending-again",
    "choices": [
      "m-next",
      "m-reply",
      "m-send",
      "m-wait",
      "m-read-back",
      "m-press",
      "m-leave-thread",
      "m-warned-bus",
      "s-help",
      "s-flour",
      "s-ask-list",
      "s-after-list",
      "s-board-sam",
      "s-ask-driver",
      "s-after-driver",
      "s-aisle-on",
      "s-glass-on",
      "s-pair-on",
      "s-ann-on",
      "bd-1-on",
      "bd-2-on",
      "bd-3-on",
      "s-early",
      "s-early-walk",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-spill",
      "am-stay-night",
      "mem-full-mug",
      "mem-keep-memory",
      "mem-yellow-on",
      "mem-set-write",
      "mem-type-warn",
      "w-send",
      "w-sent-people",
      "ow-find-marlow",
      "ow-marlow-again",
      "ow-again-on"
    ],
    "discoveries": {
      "people": [
        "marlow",
        "sam"
      ],
      "endings": [
        "ending-usual",
        "ending-sent",
        "ending-late"
      ]
    }
  },
  {
    "ending": "ending-margin",
    "choices": [
      "m-next",
      "m-reply",
      "m-send",
      "m-wait",
      "m-read-back",
      "m-press",
      "m-leave-thread",
      "m-warned-bus",
      "s-help",
      "s-flour",
      "s-ask-list",
      "s-after-list",
      "s-board-sam",
      "s-ask-driver",
      "s-after-driver",
      "s-aisle-on",
      "s-glass-on",
      "s-pair-on",
      "s-ann-on",
      "bd-1-on",
      "bd-2-on",
      "bd-3-on",
      "s-early",
      "s-early-walk",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-ames",
      "am-sit",
      "am-spill",
      "am-stay-night",
      "mem-full-mug",
      "mem-keep-memory",
      "mem-yellow-on",
      "mem-set-write",
      "mem-type-warn",
      "w-hold",
      "w-draft-on",
      "ow-ch-margin",
      "end-mg-yes"
    ],
    "discoveries": {
      "people": [],
      "endings": [
        "ending-usual",
        "ending-sent",
        "ending-late"
      ]
    }
  },
  {
    "ending": "ending-untrusted",
    "choices": [
      "m-next",
      "m-reply",
      "m-send",
      "m-wait",
      "m-read-back",
      "m-press",
      "m-leave-thread",
      "m-warned-bus",
      "s-help",
      "s-flour",
      "s-ask-list",
      "s-after-list",
      "s-board-sam",
      "s-ask-driver",
      "s-after-driver",
      "s-aisle-on",
      "s-glass-on",
      "s-pair-on",
      "s-ann-on",
      "bd-1-on",
      "bd-2-on",
      "bd-3-on",
      "s-early",
      "s-early-walk",
      "w-rin",
      "w-honest",
      "w-rin-rule",
      "w-believe",
      "w-take-fact",
      "min-ticket",
      "min-answer-ames",
      "a-yes",
      "a-yes-on",
      "a-in",
      "d-ask",
      "d-envelope",
      "d-read",
      "d-burn-ask",
      "d-after-burn-talk",
      "d-to-sam",
      "sc-apologize",
      "sc-use",
      "sc-self-on"
    ],
    "discoveries": {
      "people": [
        "marlow",
        "sam"
      ],
      "endings": [
        "ending-usual",
        "ending-sent",
        "ending-late"
      ]
    }
  }
];

test("the story graph is internally consistent", () => {
  const report = validateStory(story);
  assert.deepEqual(report.errors, []);
  assert.ok(report.nodes >= 200);
  assert.ok(report.decisions >= 60);
  assert.equal(report.endings, 14);
  assert.ok(report.chapters >= 8 && report.chapters <= 12);
});

test("representative routes reach the ending they name", () => {
  for (const route of routes) {
    const discoveries = route.discoveries ?? emptyDiscoveries();
    const run = walk(story, route.choices, discoveries);
    assert.equal(run.endingId, route.ending, route.ending);
  }
});

test("a first morning cannot use a recognition it has not earned", () => {
  const again = routes.find((route) => route.ending === "ending-again");
  assert.ok(again);
  let run = startRun(story);
  assert.throws(() => {
    for (const choiceId of again.choices) run = choose(story, run, choiceId, emptyDiscoveries());
  });
  const withMemory = walk(story, again.choices, again.discoveries ?? emptyDiscoveries());
  assert.equal(withMemory.endingId, "ending-again");
});

test("the hidden margin stays shut until other mornings exist", () => {
  const margin = routes.find((route) => route.ending === "ending-margin");
  assert.ok(margin?.discoveries);
  assert.ok(margin.discoveries.endings.length >= 3);
  assert.throws(() => walk(story, margin.choices, emptyDiscoveries()));
  assert.equal(walk(story, margin.choices, margin.discoveries).endingId, "ending-margin");
});

test("restoring a checkpoint drops decisions made after it", () => {
  let run = startRun(story);
  const opening = run.checkpoints[0]?.nodeId;
  assert.equal(opening, story.start);
  run = choose(story, run, "m-next", emptyDiscoveries());
  run = choose(story, run, "m-dismiss", emptyDiscoveries());
  assert.equal(run.flags.dismissed, true);
  const restored = restoreCheckpoint(run, story.start);
  assert.ok(restored);
  assert.equal(restored.flags.dismissed, undefined);
  assert.deepEqual(restored.history.map((entry) => entry.nodeId), [story.start]);
  assert.equal(restored.endingId, null);
  const branched = branchFromCheckpoint(run.checkpoints, story.start);
  assert.equal(branched?.flags.dismissed, undefined);
});

test("a broken save becomes an empty morning instead of a crash", () => {
  assert.equal(parseSave("{", story).active, null);
  assert.equal(parseSave(JSON.stringify({ version: 2 }), story).active, null);
  const save = emptySave();
  save.preferences.name = "Ada Lovelace the extremely long invented label that should be cut";
  const parsed = parseSave(serializeSave({ ...save, preferences: { ...save.preferences, name: "x".repeat(80) } }), story);
  assert.equal(parsed.preferences.name.length, 40);
  const nodes = storyMap(story);
  assert.equal(nodes.has("m-wake"), true);
});

test("echo choices stay hidden until that person was met before", () => {
  const node = story.nodes.find((item) => item.choices?.some((choice) => choice.id === "s-echo"));
  assert.ok(node);
  const run = startRun(story);
  run.nodeId = node.id;
  const hidden = availableChoices(story, run, emptyDiscoveries()).map((choice) => choice.id);
  const shown = availableChoices(story, run, { endings: [], nodes: [], people: ["marlow"] }).map((choice) => choice.id);
  assert.equal(hidden.includes("s-echo"), false);
  assert.equal(shown.includes("s-echo"), true);
});

test("the live voicemail story has a valid graph and every ending is reachable", async () => {
  const { morning } = await import("./story/morning.ts");
  assert.deepEqual(validateStory(morning).errors, []);

  const endings = new Set<string>();
  const explore = (run: ReturnType<typeof startRun>) => {
    if (run.endingId) {
      endings.add(run.endingId);
      return;
    }
    const choices = availableChoices(morning, run, emptyDiscoveries());
    assert.ok(choices.length, run.nodeId);
    for (const choice of choices) {
      explore(choose(morning, run, choice.id, emptyDiscoveries()));
    }
  };
  explore(startRun(morning));
  assert.deepEqual([...endings].sort(), morning.endings.map((ending) => ending.id).sort());
});

test("the live story's crossover and missed opportunities lead to separate endings", async () => {
  const { morning } = await import("./story/morning.ts");
  const routes = [
    { choices: ["down", "alice", "alice", "table"], ending: "shared-table" },
    { choices: ["down", "alice", "alice", "station"], ending: "last-train" },
    { choices: ["call", "work"], ending: "closed-door" },
    { choices: ["work", "call", "station", "goodbye"], ending: "phone-goodbye" },
    { choices: ["down", "phone", "again"], ending: "thursdays" },
    { choices: ["down", "walk", "again"], ending: "still-love" },
  ];
  for (const route of routes) {
    assert.equal(walk(morning, route.choices).endingId, route.ending);
  }

  const original = walk(morning, routes[0].choices);
  const branch = branchFromCheckpoint(original.checkpoints, "coffee-together");
  assert.ok(branch);
  assert.equal(choose(morning, branch, "station", emptyDiscoveries()).endingId, "last-train");
  assert.equal(original.endingId, "shared-table");
});

test("timeline branches show only visited choices and preserve divergent and unfinished runs", async () => {
  const { morning } = await import("./story/morning.ts");
  const { buildTimeline, rememberTimeline, replayMoment } = await import("./timeline.ts");
  const save = emptySave();
  const original = walk(morning, ["down", "phone", "again"]);
  // A legacy archive has checkpoints and an ending but no full history.
  save.archives = [{ endingId: original.endingId, at: 1, checkpoints: original.checkpoints }];
  save.active = walk(morning, ["down", "walk"]);
  const restored = parseSave(serializeSave(save), morning);
  const [root] = buildTimeline(morning, restored);
  assert.equal(root.children.length, 1);
  const cafe = root.children[0];
  assert.deepEqual(cafe.children.map((moment) => moment.nodeId), ["coffee-station", "coffee-table"]);
  assert.equal(cafe.children[0].children[0].endingId, "thursdays");
  assert.equal(cafe.children[1].current, true);
  assert.equal(cafe.children[1].children.length, 0);

  const branch = replayMoment(morning, restored, cafe);
  assert.ok(branch);
  restored.archives = rememberTimeline(morning, restored.archives, restored.active!);
  restored.active = choose(morning, branch, "alice", emptyDiscoveries());
  const [updated] = buildTimeline(morning, parseSave(serializeSave(restored), morning));
  assert.deepEqual(updated.children[0].children.map((moment) => moment.nodeId),
    ["coffee-station", "coffee-table", "coffee-interruption"]);
  assert.equal(updated.children[0].children[2].current, true);
});

test("the timeline can replay a visited decision without an original checkpoint", async () => {
  const { morning } = await import("./story/morning.ts");
  const { buildTimeline, replayMoment } = await import("./timeline.ts");
  const save = emptySave();
  save.active = walk(morning, ["work", "call", "station"]);
  const [root] = buildTimeline(morning, save);
  const station = root.children[0].children[0].children[0];
  assert.equal(station.nodeId, "coffee-phone-platform");
  const replay = replayMoment(morning, save, station);
  assert.ok(replay);
  assert.equal(choose(morning, replay, "goodbye", emptyDiscoveries()).endingId, "phone-goodbye");
});


test("replaying a discovered ending preserves journal details from the latest visited checkpoint", async () => {
  const { morning } = await import("./story/morning.ts");
  const { buildTimeline, rememberTimeline, replayMoment } = await import("./timeline.ts");
  const save = emptySave();
  const run = walk(morning, ["down", "phone", "again"]);
  const checkpoint = run.checkpoints.find(point => point.nodeId === "coffee-station");
  assert.ok(checkpoint);
  checkpoint.journal.memories.push("The recovered phone");
  save.archives = rememberTimeline(morning, [], run);
  const [root] = buildTimeline(morning, save);
  const ending = root.children[0].children[0].children[0];
  const replay = replayMoment(morning, save, ending);
  assert.equal(replay?.endingId, "thursdays");
  assert.ok(replay?.journal.memories.includes("The recovered phone"));
});
