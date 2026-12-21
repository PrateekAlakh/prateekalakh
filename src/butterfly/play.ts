import {
  availableChoices,
  choose,
  emptySave,
  meets,
  noteDiscoveries,
  parseSave,
  serializeSave,
  startRun,
  storyMap,
} from "./engine.ts";
import { morning as story } from "./story/morning.ts";
import { revealProse } from "./reveal.ts";
import type { NarrativeNode, Run, SaveFile } from "./types.ts";
import { buildTimeline, rememberTimeline, replayMoment, type TimelineMoment } from "./timeline.ts";

const storageKey = "butterfly-effect-712-v1";
const nodes = storyMap(story);

function renderProse(body: NarrativeNode["body"]) {
  const prose = document.createElement("div");
  prose.className = "be-prose";
  for (const beat of body) {
    if (typeof beat === "string") {
      prose.append(el("p", "", beat));
    } else {
      const turn = document.createElement("div");
      turn.className = "be-turn";
      turn.append(el("b", "be-speaker", beat.speaker), el("p", "", beat.line));
      prose.append(turn);
    }
  }
  return prose;
}

export function mount(root: HTMLElement) {
  let memoryOnly = false;
  let save = readSave();
  let panel: "journal" | "map" | null = null;
  let screen: "gate" | "play" = "gate";
  let notice = "";
  let lastScene: string | undefined;
  let stopReveal: (() => void) | undefined;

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
    stopReveal?.();
    stopReveal = undefined;
    const scene = screen === "play" ? save.active?.nodeId : undefined;
    const animate = scene !== lastScene && !panel;
    lastScene = scene;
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
    if (screen === "gate" || !save.active) renderGate();
    else if (save.active.endingId) renderEnding(save.active, animate);
    else renderStory(save.active, animate);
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

    const tools = renderTools(false);
    shell.append(chapter, title, line, caution, name, actions, tools, statusLine());
    if (memoryOnly) shell.append(el("p", "be-status", "Progress can’t be retained in this browser."));
  }

  function renderStory(run: Run, animate: boolean) {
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
    const head = document.createElement("header");
    head.className = "be-head";
    const heading = el("h1", "be-chapter", chapter?.title ?? "The story");
    heading.id = "be-now";
    heading.tabIndex = -1;
    head.append(heading);
    const where = [node.time, node.place].filter(Boolean).join(" · ");
    if (where) head.append(el("p", "be-where", where));
    if (save.preferences.name) head.append(el("p", "be-where", save.preferences.name));
    shell.append(head);

    const prose = renderProse(node.body);
    shell.append(prose);

    if (node.dialogue?.length) {
      const talk = document.createElement("div");
      talk.className = "be-talk";
      for (const line of node.dialogue) {
        const block = document.createElement("blockquote");
        block.append(el("p", "", line.line));
        block.append(el("cite", "", line.speaker));
        talk.append(block);
      }
      shell.append(talk);
    }

    if (run.lastMark === "changed") shell.append(el("p", "be-mark", "Something has changed."));
    if (run.lastMark === "matters") shell.append(el("p", "be-mark", "This moment will matter."));

    const choices = document.createElement("div");
    choices.className = "be-choices";
    choices.setAttribute("role", "group");
    choices.setAttribute("aria-label", "Choices");
    for (const choice of availableChoices(story, run, save.discoveries)) {
      const choiceButton = button(choice.label, () => {
        if (!save.active || save.active.endingId) return;
        save.active = choose(story, save.active, choice.id, save.discoveries);
        panel = null;
        if (save.active.endingId) settle(save.active);
        persist();
        render();
      });
      choices.append(choiceButton);
    }
    shell.append(choices, statusLine());
    if (animate) stopReveal = revealProse(prose, choices);
    if (panel) renderPanel(node);
    else focusNow();
  }

  function renderEnding(run: Run, animate: boolean) {
    const node = nodes.get(run.nodeId);
    const ending = story.endings.find((item) => item.id === run.endingId);
    shell.append(renderTools(false));
    shell.append(el("p", "be-kicker", "An ending"));
    const heading = el("h1", "be-title", ending?.title ?? "An ending");
    heading.id = "be-now";
    heading.tabIndex = -1;
    shell.append(heading);
    const prose = renderProse(node?.body ?? []);
    shell.append(prose);
    const afterProse = document.createElement("div");
    const reflections = (node?.reflections ?? []).filter((item) => meets(item.when, run, save.discoveries));
    if (reflections.length) {
      const list = document.createElement("ul");
      list.className = "be-reflect";
      for (const item of reflections) list.append(el("li", "", item.text));
      afterProse.append(el("p", "be-kicker", "What stayed with you"), list);
    }
    afterProse.append(el("p", "be-note", `${save.discoveries.endings.length} ending${save.discoveries.endings.length === 1 ? "" : "s"} discovered.`));
    const actions = document.createElement("div");
    actions.className = "be-actions";
    actions.append(
      button("Begin another morning", () => {
        save.active = startRun(story);
        screen = "play";
        panel = null;
        persist();
        render();
      }),
      button("Explore the story map", () => {
        panel = "map";
        render();
      }),
    );
    afterProse.append(actions, statusLine());
    shell.append(afterProse);
    if (animate) stopReveal = revealProse(prose, afterProse);
    if (panel) renderPanel(node);
    else focusNow();
  }

  function renderPanel(node: NarrativeNode | undefined) {
    const panelRoot = document.createElement("section");
    panelRoot.className = "be-panel";
    panelRoot.tabIndex = -1;
    const close = button("Back to the story", () => {
      panel = null;
      render();
    });
    panelRoot.append(close);
    if (panel === "journal") renderJournal(panelRoot, node);
    shell.append(panelRoot);
    close.focus();
  }

  function renderJournal(panelRoot: HTMLElement, node: NarrativeNode | undefined) {
    const journal = save.active?.journal;
    panelRoot.append(el("h2", "be-chapter", "Journal"));
    section(panelRoot, "Memories", journal?.memories.length ? journal.memories : ["Nothing written down yet."]);
    const people = journal?.people.map((person) => `${person.name}. ${person.note}`) ?? [];
    section(panelRoot, "People", people.length ? people : ["You haven’t met anyone the journal can name."]);
    const clues = journal?.clues.map((clue) => `${clue.title}. ${clue.detail}`) ?? [];
    section(panelRoot, "Clues", clues.length ? clues : ["No clues yet."]);
    const questions = journal?.questions.map((question) => question.text) ?? [];
    section(panelRoot, "Unanswered questions", questions.length ? questions : ["Nothing filed here."]);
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
      if (moment.choiceLabel) card.append(el("p", "be-timeline-choice", moment.choiceLabel));
      card.append(el("strong", "", ending?.title ?? chapter?.title ?? "A moment"));
      const details = [node.time, node.place].filter(Boolean).join(" · ");
      if (details && !ending) card.append(el("p", "be-timeline-detail", details));
      if (moment.current) card.append(el("span", "be-timeline-tag", "You are here"));
      if (ending) {
        card.append(el("span", "be-timeline-tag", "Ending discovered"));
        if (parent) card.append(button("Revisit final choice", () => openMoment(parent)));
      } else {
        card.append(button("Return here", () => openMoment(moment)));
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

    function openMoment(moment: TimelineMoment) {
      const branched = replayMoment(story, save, moment);
      if (!branched || branched.endingId) return;
      if (save.active) save.archives = rememberTimeline(story, save.archives, save.active);
      save.active = branched;
      screen = "play";
      panel = null;
      persist();
      render();
    }

    const tree = document.createElement("ul");
    tree.className = "be-timeline";
    for (const root of roots) tree.append(renderMoment(root));
    const viewport = document.createElement("div");
    viewport.className = "be-timeline-viewport";
    viewport.setAttribute("aria-label", "Discovered timeline branches");
    viewport.tabIndex = 0;
    viewport.append(tree);
    panelRoot.append(viewport);
  }

  function renderTools(compact: boolean) {
    const bar = document.createElement("div");
    bar.className = "be-tools";
    if (save.active && screen === "play") {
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
    heading?.scrollIntoView({ block: "start", behavior: "instant" });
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
