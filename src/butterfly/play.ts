import {
  availableChoices,
  choose,
  cloneRun,
  emptySave,
  meets,
  noteDiscoveries,
  parseSave,
  serializeSave,
  startRun,
  storyMap,
} from "./engine.ts";
import { morning as story } from "./story/morning.ts";
import { mountNovel, newNovelState, type TextSpeed } from "./reveal.ts";
import { sceneArt, sceneDetails } from "./scenes.ts";
import type { NarrativeNode, Run, SaveFile } from "./types.ts";
import { buildTimeline, rememberTimeline, replayMoment, type TimelineMoment } from "./timeline.ts";

const storageKey = "butterfly-effect-712-v1";
const nodes = storyMap(story);

export function mount(root: HTMLElement) {
  let memoryOnly = false;
  let save = readSave();
  let panel: "journal" | "map" | null = null;
  let screen: "gate" | "play" = "gate";
  let notice = "";
  let novelKey = "";
  let novelState = newNovelState();
  let stopNovel: (() => void) | undefined;
  let textSpeed: TextSpeed = "normal";
  try {
    const stored = localStorage.getItem("butterfly-text-speed");
    if (stored === "slow" || stored === "fast" || stored === "normal") textSpeed = stored;
  } catch { /* The default works without storage. */ }
  const setTextSpeed = (speed: TextSpeed) => {
    textSpeed = speed;
    try { localStorage.setItem("butterfly-text-speed", speed); } catch { /* Continue without storage. */ }
  };

  if (save.active?.endingId) settle(save.active);

  const shell = document.createElement("div");
  shell.className = "be";
  root.replaceChildren(shell);

  function readSave(): SaveFile {
    try {
      return parseSave(localStorage.getItem(storageKey), story);
    } catch {
      memoryOnly = true;
      return emptySave();
    }
  }

  function persist() {
    try {
      localStorage.setItem(storageKey, serializeSave(save));
      if (!memoryOnly) notice = "Saved on this device.";
    } catch {
      memoryOnly = true;
      notice = "This browser can’t keep the story. It will last until you leave the page.";
    }
  }

  function settle(run: Run) {
    if (!run.endingId) return;
    save.discoveries = noteDiscoveries(run, save.discoveries);
    save.archives = rememberTimeline(story, save.archives, run);
    if (!save.completed.some((item) => item.endingId === run.endingId)) {
      save.completed.push({ endingId: run.endingId, at: Date.now() });
    }
  }

  function render() {
    stopNovel?.();
    stopNovel = undefined;
    if (screen === "play" && save.active) {
      const key = JSON.stringify(save.active.history);
      if (key !== novelKey) {
        const auto = novelState.auto;
        novelState = newNovelState();
        novelState.auto = auto;
        novelKey = key;
      }
    }
    shell.dataset.size = save.preferences.size;
    shell.replaceChildren();
    if (panel === "map") {
      const map = document.createElement("section");
      map.className = "be-panel be-timeline-panel";
      const close = button(screen === "gate" ? "Close the map" : "Back to the story", () => {
        panel = null;
        render();
      });
      map.append(close);
      renderMap(map);
      shell.append(map);
      const heading = map.querySelector("h2");
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "start", behavior: "instant" });
      return;
    }
    if (panel === "journal") {
      const journal = document.createElement("section");
      journal.className = "be-panel be-journal-panel";
      journal.append(button("← Back to the story", () => { panel = null; render(); }));
      renderJournal(journal, save.active ? nodes.get(save.active.nodeId) : undefined);
      shell.append(journal);
      const heading = journal.querySelector("h2");
      heading?.setAttribute("tabindex", "-1");
      heading?.focus({ preventScroll: true });
      heading?.scrollIntoView({ block: "start", behavior: "instant" });
      return;
    }
    if (screen === "gate" || !save.active) renderGate();
    else if (save.active.endingId) renderEnding(save.active);
    else renderStory(save.active);
  }

  function renderGate() {
    const chapter = el("p", "be-kicker", "A story");
    const title = el("h1", "be-title", "The Butterfly Effect");
    const line = el("p", "be-lead", "It began like any other morning.");
    const caution = el(
      "p",
      "be-note",
      "Your progress stays on this device.",
    );
    const name = document.createElement("label");
    name.className = "be-name";
    name.append(document.createTextNode("A name, if you want one. The story won’t require it."));
    const input = document.createElement("input");
    input.type = "text";
    input.maxLength = 40;
    input.value = save.preferences.name;
    input.autocomplete = "nickname";
    input.setAttribute("aria-label", "Optional name");
    name.append(input);

    const actions = document.createElement("div");
    actions.className = "be-actions";
    if (save.active && !save.active.endingId) {
      const resume = button("Continue your story", () => {
        save.preferences.name = input.value.trim().slice(0, 40);
        screen = "play";
        panel = null;
        persist();
        render();
      });
      resume.classList.add("be-primary");
      actions.append(resume);
    }
    if (save.active?.endingId) {
      actions.append(
        button("Read this ending", () => {
          screen = "play";
          panel = null;
          render();
        }),
      );
    }
    const begin = button(save.active || save.discoveries.endings.length ? "Start another morning" : "Begin your story", () => {
      if (save.active) save.archives = rememberTimeline(story, save.archives, save.active);
      save.preferences.name = input.value.trim().slice(0, 40);
      save.active = startRun(story);
      novelKey = "";
      novelState = newNovelState();
      screen = "play";
      panel = null;
      persist();
      render();
    });
    if (!save.active || save.active.endingId) begin.classList.add("be-primary");
    actions.append(begin);

    if (save.active || save.archives.length || save.discoveries.endings.length) {
      actions.append(
        button("Explore discovered paths", () => {
          panel = "map";
          render();
        }),
      );
    }

    const gate = document.createElement("section");
    gate.className = "be-gate";
    const copy = document.createElement("div");
    copy.className = "be-gate-copy";
    const progress = el("p", "be-gate-progress", `${save.discoveries.endings.length} / ${story.endings.length} endings discovered`);
    copy.append(chapter, title, line, caution, name, actions, progress);
    gate.append(copy, renderArt(story.start, "be-gate-art"));
    shell.append(gate, renderTools(false), statusLine());
    if (memoryOnly) shell.append(el("p", "be-status", "Progress can’t be retained in this browser."));
  }

  function renderArt(nodeId: string, className = "be-scene-art") {
    const figure = document.createElement("figure");
    figure.className = className;
    const image = document.createElement("img");
    const art = sceneArt(nodeId);
    image.src = `/butterfly/${art.file}`;
    image.alt = art.alt;
    image.width = 1200;
    image.height = 800;
    if (className === "be-map-art") image.loading = "lazy";
    figure.append(image);
    return figure;
  }

  function currentPath() {
    function find(moments: TimelineMoment[]): TimelineMoment[] {
      for (const moment of moments) {
        if (moment.current) return [moment];
        const children = find(moment.children);
        if (children.length) return [moment, ...children];
      }
      return [];
    }
    return find(buildTimeline(story, save));
  }

  function findEndingMoment(endingId: string): TimelineMoment | undefined {
    function find(moments: TimelineMoment[]): TimelineMoment | undefined {
      for (const moment of moments) {
        if (moment.endingId === endingId) return moment;
        const child = find(moment.children);
        if (child) return child;
      }
    }
    return find(buildTimeline(story, save));
  }

  function returnToMoment(moment: TimelineMoment, readEnding = false) {
    const branched = replayMoment(story, save, moment);
    if (!branched || (branched.endingId && !readEnding)) return;
    if (save.active) save.archives = rememberTimeline(story, save.archives, save.active);
    save.active = branched;
    novelKey = "";
    if (branched.endingId) settle(branched);
    screen = "play";
    panel = null;
    persist();
    render();
  }

  function renderRipple(run: Run) {
    const aside = document.createElement("aside");
    aside.className = "be-ripple";
    aside.append(el("h2", "be-ripple-title", "Your morning"));
    const progress = document.createElement("div");
    progress.className = "be-ripple-progress";
    progress.append(el("strong", "", String(save.discoveries.endings.length)), el("span", "", ` / ${story.endings.length} endings discovered`));
    const bar = document.createElement("progress");
    bar.max = story.endings.length;
    bar.value = save.discoveries.endings.length;
    bar.setAttribute("aria-label", "Endings discovered");
    aside.append(progress, bar);
    const route = document.createElement("ol");
    route.className = "be-ripple-route";
    const path = currentPath();
    for (const [index, moment] of path.entries()) {
      const item = document.createElement("li");
      const chapter = story.chapters.find(chapter => chapter.id === nodes.get(moment.nodeId)?.chapter);
      const ending = story.endings.find(item => item.id === moment.endingId);
      const title = ending?.title ?? chapter?.title ?? "A moment";
      if (moment.choiceLabel) item.append(el("p", "be-ripple-choice", moment.choiceLabel));
      if (index === path.length - 1) {
        item.classList.add("is-current");
        item.append(el("strong", "", title), el("span", "be-ripple-now", run.endingId ? "Ending" : "You are here"));
      } else {
        const revisit = button(title, () => returnToMoment(moment));
        revisit.className = "be-ripple-link";
        revisit.setAttribute("aria-label", `Revisit ${title}`);
        item.append(revisit);
      }
      route.append(item);
    }
    aside.append(route);
    if (path.length > 1) aside.append(button("↶ Rewind last decision", () => returnToMoment(path[path.length - 2])));
    const map = button("Explore all discovered paths →", () => { panel = "map"; render(); });
    map.className = "be-ripple-map";
    aside.append(map);
    return aside;
  }

  function renderDetails(node: NarrativeNode) {
    const details = sceneDetails(node);
    if (!details.length) return null;
    const box = document.createElement("section");
    box.className = "be-details";
    box.append(el("h3", "", "Look closer"));
    const items = document.createElement("div");
    items.className = "be-detail-buttons";
    const output = el("p", "be-detail-readout", "Tap a detail to inspect it and keep it in your journal.");
    output.setAttribute("aria-live", "polite");
    for (const detail of details) {
      const memory = `${detail.label} — ${detail.text}`;
      const item = button(`${detail.icon}  ${detail.label}`, () => {
        [...items.children].forEach(button => button.setAttribute("aria-pressed", String(button === item)));
        output.textContent = detail.text;
        const active = save.active;
        if (active?.nodeId === node.id && !active.journal.memories.includes(memory)) {
          active.journal.memories.push(memory);
          const checkpoint = active.checkpoints.find(point => point.nodeId === node.id);
          if (checkpoint) {
            if (!checkpoint.journal.memories.includes(memory)) checkpoint.journal.memories.push(memory);
          } else {
            // An inspectable scene may not have been an original checkpoint.
            const { nodeId, flags, stats, items, journal, history } = cloneRun(active);
            active.checkpoints.push({ nodeId, flags, stats, items, journal, history });
          }
          item.classList.add("is-collected");
          output.append(el("small", "be-detail-saved", "Added to your journal."));
          persist();
        }
      });
      item.setAttribute("aria-pressed", "false");
      if (save.active?.journal.memories.includes(memory)) item.classList.add("is-collected");
      items.append(item);
    }
    box.append(items, output);
    return box;
  }

  function renderStory(run: Run) {
    const node = nodes.get(run.nodeId);
    if (!node) {
      save.active = null;
      screen = "gate";
      persist();
      render();
      return;
    }
    const chapter = story.chapters.find((item) => item.id === node.chapter);
    shell.append(renderTools(true));
    const layout = document.createElement("div");
    layout.className = "be-layout be-novel-layout";
    const main = document.createElement("article");
    main.className = "be-story-card";
    const head = document.createElement("header");
    head.className = "be-head";
    const section = el("p", "be-kicker", `${chapter?.act ?? "Story"} · Moment ${run.history.length}`);
    const heading = el("h1", "be-chapter", chapter?.title ?? "The story");
    heading.id = "be-now";
    heading.tabIndex = -1;
    head.append(section, heading);
    const where = [node.time, node.place].filter(Boolean).join(" · ");
    if (where) head.append(el("p", "be-where", where));
    if (save.preferences.name) head.append(el("p", "be-where", save.preferences.name));
    main.append(head);
    const copy = document.createElement("div");
    copy.className = "be-story-copy";
    const next = document.createElement("div");
    next.className = "be-next-area";
    if (run.lastMark === "changed") next.append(el("p", "be-mark", "Something has changed."));
    if (run.lastMark === "matters") next.append(el("p", "be-mark", "This moment will matter."));
    const detailPanel = renderDetails(node);
    if (detailPanel) next.append(detailPanel);
    const decision = document.createElement("section");
    decision.append(el("h2", "be-choice-heading", "What do you do?"));
    const choices = document.createElement("div");
    choices.className = "be-choices";
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", "Choices");
    const priorChoices = new Set(currentPath().at(-1)?.children.map(child => child.history.at(-1)?.choiceId) ?? []);
    for (const [index, choice] of availableChoices(story, run, save.discoveries).entries()) {
      const choiceButton = button("", () => {
        if (!save.active || save.active.endingId || save.active.nodeId !== node.id) return;
        save.active = choose(story, save.active, choice.id, save.discoveries);
        panel = null;
        if (save.active.endingId) settle(save.active);
        persist();
        render();
      });
      choiceButton.className = "be-choice";
      const label = el("span", "be-choice-label", choice.label);
      if (priorChoices.has(choice.id)) label.append(el("small", "be-choice-visited", "Previously explored"));
      choiceButton.append(el("span", "be-choice-letter", String.fromCharCode(65 + index)), label, el("span", "be-choice-arrow", "→"));
      choices.append(choiceButton);
    }
    decision.append(choices);
    next.append(statusLine());
    copy.append(next);
    stopNovel = mountNovel(main, {
      nodeId: node.id,
      body: [...node.body, ...(node.dialogue ?? [])],
      decisions: decision,
      after: copy,
      state: novelState,
      speed: textSpeed,
      setSpeed: setTextSpeed,
    });
    main.append(copy);
    layout.append(main, renderRipple(run));
    shell.append(layout);
    focusNow();
  }

  function renderEnding(run: Run) {
    const node = nodes.get(run.nodeId);
    const ending = story.endings.find((item) => item.id === run.endingId);
    shell.append(renderTools(false));
    const layout = document.createElement("div");
    layout.className = "be-layout be-novel-layout";
    const main = document.createElement("article");
    main.className = "be-story-card be-ending-card";
    const head = document.createElement("header");
    head.className = "be-head";
    head.append(el("p", "be-kicker", "Ending discovered"));
    const heading = el("h1", "be-chapter", ending?.title ?? "An ending");
    heading.id = "be-now";
    heading.tabIndex = -1;
    head.append(heading);
    main.append(head);
    const copy = document.createElement("div");
    copy.className = "be-story-copy";
    const afterProse = document.createElement("div");
    afterProse.className = "be-next-area";
    const reflections = (node?.reflections ?? []).filter((item) => meets(item.when, run, save.discoveries));
    if (reflections.length) {
      const list = document.createElement("ul");
      list.className = "be-reflect";
      for (const item of reflections) list.append(el("li", "", item.text));
      afterProse.append(el("p", "be-kicker", "What stayed with you"), list);
    }
    const collection = document.createElement("section");
    collection.className = "be-collection";
    collection.append(el("h2", "", "Endings you've discovered"));
    const list = document.createElement("div");
    list.className = "be-ending-grid";
    const activeEndingKey = currentPath().at(-1)?.key;
    for (const item of story.endings) {
      const found = save.discoveries.endings.includes(item.id);
      const moment = found ? findEndingMoment(item.id) : undefined;
      if (moment && moment.key !== activeEndingKey) {
        const tile = button(item.title, () => returnToMoment(moment, true));
        tile.className = "be-ending-tile is-found";
        tile.setAttribute("aria-label", `Read ending: ${item.title}`);
        list.append(tile);
      } else {
        list.append(el("span", found ? "be-ending-tile is-found" : "be-ending-tile", found ? item.title : "Undiscovered"));
      }
    }
    collection.append(list);
    afterProse.append(collection);
    const actions = document.createElement("div");
    actions.className = "be-actions";
    const another = button("Begin another morning", () => {
      save.active = startRun(story);
      novelKey = "";
      novelState = newNovelState();
      screen = "play";
      panel = null;
      persist();
      render();
    });
    another.className = "be-primary";
    actions.append(another, button("Explore the story map", () => { panel = "map"; render(); }));
    afterProse.append(actions, statusLine());
    copy.append(afterProse);
    stopNovel = mountNovel(main, {
      nodeId: run.nodeId,
      body: node ? [...node.body, ...(node.dialogue ?? [])] : [],
      decisions: null,
      after: copy,
      state: novelState,
      speed: textSpeed,
      setSpeed: setTextSpeed,
    });
    main.append(copy);
    layout.append(main, renderRipple(run));
    shell.append(layout);
    focusNow();
  }

  function renderJournal(panelRoot: HTMLElement, node: NarrativeNode | undefined) {
    const journal = save.active?.journal;
    panelRoot.append(el("h2", "be-chapter", "Journal"));
    const history = save.active?.history ?? [];
    const decisions = history.slice(1).map((entry, index) => {
      const previous = nodes.get(history[index].nodeId);
      const choice = previous?.choices?.find(item => item.id === entry.choiceId && item.to === entry.nodeId);
      return choice?.label ?? "";
    }).filter(Boolean);
    section(panelRoot, "Decisions this morning", decisions.length ? decisions : ["You haven't made a choice yet."]);
    const people = story.characters.filter(person => save.active?.flags[`met-${person.id}`]).map(person => person.name);
    const recordedPeople = journal?.people.map(person => `${person.name}. ${person.note}`) ?? [];
    section(panelRoot, "People you've met", [...new Set([...people, ...recordedPeople])].length ? [...new Set([...people, ...recordedPeople])] : ["No encounters recorded yet."]);
    if (journal?.memories.length) section(panelRoot, "Memories", journal.memories);
    if (journal?.clues.length) section(panelRoot, "Clues", journal.clues.map(clue => `${clue.title}. ${clue.detail}`));
    if (journal?.questions.length) section(panelRoot, "Unanswered questions", journal.questions.map(question => question.text));
    if (node) panelRoot.append(el("p", "be-note", "The journal only keeps what this morning has shown you."));
  }

  function renderMap(panelRoot: HTMLElement) {
    panelRoot.classList.add("be-timeline-panel");
    const heading = el("h2", "be-chapter", "Your timelines");
    heading.tabIndex = -1;
    panelRoot.append(heading);
    panelRoot.append(el("p", "be-note", "Follow the choices you’ve made. Select a moment to return there and try a different choice. Unvisited paths stay hidden."));

    const roots = buildTimeline(story, save);
    if (!roots.length) {
      panelRoot.append(el("p", "be-note", "Begin a morning to reveal your first moment."));
      return;
    }

    function renderMoment(moment: TimelineMoment, parent?: TimelineMoment): HTMLElement {
      const node = nodes.get(moment.nodeId)!;
      const chapter = story.chapters.find((item) => item.id === node.chapter);
      const ending = story.endings.find((item) => item.id === moment.endingId);
      const item = document.createElement("li");
      item.className = "be-timeline-moment";

      const card = document.createElement("div");
      card.className = "be-timeline-card";
      if (moment.current) card.classList.add("is-current");
      if (ending) card.classList.add("is-ending");
      card.append(renderArt(moment.nodeId, "be-map-art"));
      if (moment.choiceLabel) card.append(el("p", "be-timeline-choice", moment.choiceLabel));
      card.append(el("strong", "", ending?.title ?? chapter?.title ?? "A moment"));
      const details = [node.time, node.place].filter(Boolean).join(" · ");
      if (details && !ending) card.append(el("p", "be-timeline-detail", details));
      if (moment.current) card.append(el("span", "be-timeline-tag", "You are here"));
      if (ending) {
        card.append(el("span", "be-timeline-tag", "Ending discovered"));
        card.append(button("Read ending", () => returnToMoment(moment, true)));
        if (parent) card.append(button("Revisit final choice", () => returnToMoment(parent)));
      } else {
        card.append(button("Return here", () => returnToMoment(moment)));
        if ((node.choices?.length ?? 0) > moment.children.length) {
          card.append(el("p", "be-timeline-hidden", "Other paths await"));
        }
      }
      item.append(card);

      if (moment.children.length) {
        const children = document.createElement("ul");
        children.className = "be-timeline-branches";
        for (const child of moment.children) children.append(renderMoment(child, moment));
        item.append(children);
      }
      return item;
    }

    const tree = document.createElement("ul");
    tree.className = "be-timeline";
    for (const root of roots) tree.append(renderMoment(root));
    const viewport = document.createElement("div");
    viewport.className = "be-timeline-viewport";
    viewport.setAttribute("aria-label", "Discovered timeline branches");
    viewport.tabIndex = 0;
    viewport.append(tree);
    const controls = document.createElement("div");
    controls.className = "be-map-controls";
    let zoom = 1;
    const zoomLabel = el("span", "be-note", "100%");
    const applyZoom = (amount: number) => {
      zoom = Math.max(.55, Math.min(1.4, zoom + amount));
      tree.style.zoom = String(zoom);
      zoomLabel.textContent = `${Math.round(zoom * 100)}%`;
    };
    const zoomOut = button("−", () => applyZoom(-.15));
    zoomOut.setAttribute("aria-label", "Zoom out timeline");
    const zoomIn = button("+", () => applyZoom(.15));
    zoomIn.setAttribute("aria-label", "Zoom in timeline");
    controls.append(
      zoomOut,
      zoomLabel,
      zoomIn,
      button("Reset zoom", () => applyZoom(1 - zoom)),
      button("Find current moment", () => {
        const current = viewport.querySelector<HTMLElement>(".is-current");
        if (current) {
          const target = current.getBoundingClientRect();
          const bounds = viewport.getBoundingClientRect();
          viewport.scrollTo({ left: viewport.scrollLeft + target.left - bounds.left - (bounds.width - target.width) / 2, top: viewport.scrollTop + target.top - bounds.top - 20, behavior: "instant" });
        }
      }),
    );
    panelRoot.append(controls, viewport);
  }

  function renderTools(compact: boolean) {
    const bar = document.createElement("div");
    bar.className = "be-tools";
    if (save.active && screen === "play") {
      bar.append(button("← Story home", () => { screen = "gate"; panel = null; render(); }));
      bar.append(
        button("Journal", () => {
          panel = panel === "journal" ? null : "journal";
          render();
        }),
      );
      bar.append(
        button("Story map", () => {
          panel = panel === "map" ? null : "map";
          render();
        }),
      );
    }
    const sizes = document.createElement("div");
    sizes.className = "be-sizes";
    sizes.setAttribute("role", "group");
    sizes.setAttribute("aria-label", "Reading size");
    for (const size of ["s", "m", "l"] as const) {
      const sizeButton = button(size === "s" ? "Smaller type" : size === "m" ? "Default type" : "Larger type", () => {
        save.preferences.size = size;
        persist();
        render();
      });
      sizeButton.setAttribute("aria-pressed", String(save.preferences.size === size));
      sizes.append(sizeButton);
    }
    bar.append(sizes);
    if (!compact) {
      bar.append(fileButtons());
    }
    return bar;
  }

  function fileButtons() {
    const group = document.createElement("div");
    group.className = "be-sizes";
    group.append(
      button("Export", () => {
        const blob = new Blob([serializeSave(save)], { type: "application/json" });
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = "butterfly-effect.json";
        link.click();
        URL.revokeObjectURL(url);
      }),
      button("Import", () => {
        const input = document.createElement("input");
        input.type = "file";
        input.accept = "application/json";
        input.addEventListener("change", () => {
          const file = input.files?.[0];
          if (!file) return;
          file.text().then((raw) => {
            if (!window.confirm("Replace the story on this device with the file?")) return;
            const next = parseSave(raw, story);
            if (!next.active && !next.discoveries.endings.length && !next.discoveries.nodes.length) {
              notice = "That file didn’t contain a story this page could read.";
              render();
              return;
            }
            save = next;
            novelKey = "";
            novelState = newNovelState();
            screen = next.active ? "play" : "gate";
            panel = null;
            persist();
            render();
          });
        });
        input.click();
      }),
      button("Erase progress", () => {
        if (!window.confirm("Erase this story from this browser? An exported file won’t be deleted.")) return;
        const preferences = save.preferences;
        save = emptySave();
        novelKey = "";
        novelState = newNovelState();
        save.preferences = preferences;
        screen = "gate";
        panel = null;
        persist();
        render();
      }),
    );
    return group;
  }

  function statusLine() {
    const text = memoryOnly
      ? "Progress can’t be retained in this browser."
      : notice || (save.active ? "Saved on this device." : "Nothing is sent anywhere.");
    const line = el("p", "be-status", text);
    line.setAttribute("role", "status");
    return line;
  }

  function focusNow() {
    const heading = shell.querySelector<HTMLElement>("#be-now");
    heading?.focus({ preventScroll: true });
    if (heading) {
      const bounds = heading.getBoundingClientRect();
      const header = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
      if (bounds.top < header + 8 || bounds.top > window.innerHeight - 160) {
        heading.scrollIntoView({ block: "start", behavior: "instant" });
      }
    }
  }

  render();
}

function section(parent: HTMLElement, title: string, lines: string[]) {
  parent.append(el("h3", "", title));
  const list = document.createElement("ul");
  list.className = "be-journal";
  for (const line of lines) list.append(el("li", "", line));
  parent.append(list);
}

function button(label: string, onClick: () => void) {
  const element = document.createElement("button");
  element.type = "button";
  element.textContent = label;
  element.addEventListener("click", onClick);
  return element;
}

function el(tag: string, className: string, text: string) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  element.textContent = text;
  return element;
}
