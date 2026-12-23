import { characterName, portraitFor, speakingPace } from "./characters.ts";
import { sceneArtAtBeat } from "./scenes.ts";
import type { NarrativeNode } from "./types.ts";

export type TextSpeed = "slow" | "normal" | "fast";
export interface NovelState {
  index: number;
  cursor: number;
  complete: boolean;
  decision: boolean;
  transcript: boolean;
  auto: boolean;
}

export function newNovelState(): NovelState {
  return { index: 0, cursor: 0, complete: false, decision: false, transcript: false, auto: false };
}

function element<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text = "") {
  const result = document.createElement(tag);
  if (className) result.className = className;
  if (text) result.textContent = text;
  return result;
}

function button(text: string, className: string, handle: () => void) {
  const result = element("button", className, text);
  result.type = "button";
  result.addEventListener("click", handle);
  return result;
}

interface NovelOptions {
  nodeId: string;
  body: NarrativeNode["body"];
  decisions: HTMLElement | null;
  after: HTMLElement;
  state: NovelState;
  speed: TextSpeed;
  setSpeed: (speed: TextSpeed) => void;
}

/** Display one spoken or narrated beat at a time, with reader-controlled pacing. */
export function mountNovel(parent: HTMLElement, options: NovelOptions) {
  const { nodeId, body, decisions, after, state, setSpeed } = options;
  let speed = options.speed;
  const beats = body.map(beat => typeof beat === "string" ? { speaker: "Narration", line: beat } : beat);
  const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const stage = element("div", "be-vn-stage");
  const background = element("img", "be-vn-background");
  const backdrop = sceneArtAtBeat(nodeId, state.index).art;
  background.src = `/butterfly/${backdrop.file}`;
  background.alt = backdrop.alt;
  background.width = 1200;
  background.height = 800;
  const portraitLayer = element("div", "be-vn-portraits");
  portraitLayer.setAttribute("aria-hidden", "true");
  const dialogue = element("section", "be-vn-dialogue");
  dialogue.setAttribute("aria-label", "Current dialogue");
  const speaker = element("p", "be-vn-speaker");
  const line = element("p", "be-vn-line");
  line.setAttribute("aria-hidden", "true");
  const live = element("p", "be-vn-live");
  live.setAttribute("aria-live", "polite");
  live.setAttribute("aria-atomic", "true");
  const footer = element("div", "be-vn-dialogue-footer");
  const counter = element("span", "be-vn-counter");
  const advance = button("Continue →", "be-vn-advance", advanceLine);
  advance.setAttribute("aria-keyshortcuts", "Space Enter");
  footer.append(counter, advance);
  dialogue.append(speaker, line, live, footer);
  stage.append(background, portraitLayer, dialogue);
  if (decisions) {
    decisions.classList.add("be-vn-decisions");
    stage.append(decisions);
  }
  const toolbar = element("div", "be-vn-controls");
  const back = button("← Previous line", "be-vn-control", previousLine);
  const auto = button("Auto: off", "be-vn-control", () => {
    state.auto = !state.auto;
    updateControls();
    if (state.complete && !state.decision) scheduleAuto();
    else if (!state.auto && state.complete) clearTimer();
  });
  const speedLabel = element("label", "be-vn-speed", "Text speed");
  const selector = element("select");
  selector.setAttribute("aria-label", "Text speed");
  for (const option of ["slow", "normal", "fast"] as const) {
    const item = element("option", "", option[0].toUpperCase() + option.slice(1));
    item.value = option;
    selector.append(item);
  }
  selector.value = speed;
  selector.addEventListener("change", () => {
    speed = selector.value as TextSpeed;
    setSpeed(speed);
    keepSceneVisible();
  });
  speedLabel.append(selector);
  const full = button("Read full scene", "be-vn-control", showTranscript);
  toolbar.append(back, auto, speedLabel, full);
  const transcript = element("details", "be-vn-transcript");
  transcript.append(element("summary", "", "Scene transcript"));
  for (const beat of beats) {
    const paragraph = element("p", "");
    if (beat.speaker !== "Narration") paragraph.append(element("strong", "", `${beat.speaker}: `));
    paragraph.append(beat.line);
    transcript.append(paragraph);
  }
  transcript.open = state.transcript;
  transcript.hidden = !state.transcript;
  transcript.addEventListener("toggle", () => {
    if (!transcript.hidden) state.transcript = transcript.open;
  });
  parent.append(stage, toolbar, transcript);

  let timer = 0;
  let cursor = 0;
  let characters: string[] = [];

  function clearTimer() {
    window.clearTimeout(timer);
    timer = 0;
  }

  function keepSceneVisible() {
    if (!stage.isConnected) return;
    const bounds = stage.getBoundingClientRect();
    const header = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
    if (bounds.top < header + 6 || bounds.bottom > window.innerHeight - 6) {
      stage.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  function updateControls() {
    counter.textContent = `${state.index + 1} / ${beats.length} · Click or Space`;
    back.disabled = state.index === 0 && !state.decision;
    auto.textContent = state.auto ? "Auto: on" : "Auto: off";
    auto.setAttribute("aria-pressed", String(state.auto));
    advance.textContent = !state.complete ? "Finish line" : state.index < beats.length - 1
      ? "Continue →" : decisions ? "Make your choice →" : "View ending →";
    dialogue.classList.toggle("is-typing", !state.complete);
  }

  function isRemote(beat: { speaker: string; line: string }, index: number) {
    return beat.speaker.includes("· voicemail") || beat.speaker.includes("· text")
      || (nodeId === "coffee-station" && beat.speaker === "Driver")
      || (nodeId === "coffee-last-call" && beat.speaker === "Nora")
      || (nodeId === "coffee-soup" && index === 2);
  }

  function updateBackground() {
    const { art } = sceneArtAtBeat(nodeId, state.index);
    const source = `/butterfly/${art.file}`;
    if (background.getAttribute("src") !== source) {
      background.src = source;
      background.alt = art.alt;
      if (!reduceMotion) background.animate([{ opacity: .45 }, { opacity: 1 }], { duration: 420 });
    }
  }

  function showPortraits() {
    const beat = beats[state.index];
    if (!beat) return;
    const current = characterName(beat.speaker);
    const remote = isRemote(beat, state.index);
    const recent = new Map<string, {speaker: string; line: string}>();
    const { fromBeat } = sceneArtAtBeat(nodeId, state.index);
    for (const [offset, item] of beats.slice(fromBeat, state.index + 1).entries()) {
      const name = characterName(item.speaker);
      if (!portraitFor(name, item.line) || isRemote(item, fromBeat + offset)) continue;
      if (recent.has(name)) recent.delete(name);
      recent.set(name, item);
    }
    const active = portraitFor(current, beat.line);
    const visible = remote && active ? [current] : [...recent.keys()].slice(-2);
    const originalOrder = [...new Set(beats.slice(0, state.index + 1).map(item => characterName(item.speaker)))];
    visible.sort((a, b) => originalOrder.indexOf(a) - originalOrder.indexOf(b));
    const previousImages = new Map([...portraitLayer.querySelectorAll<HTMLImageElement>("img")].map(image => [image.dataset.character, image]));
    for (const name of visible) {
      const reference = name === current ? beat : recent.get(name);
      const portrait = portraitFor(name, reference?.line ?? "");
      if (!portrait) continue;
      let image = previousImages.get(name);
      if (!image) {
        image = element("img", "be-vn-portrait");
        image.alt = "";
        image.dataset.character = name;
        portraitLayer.append(image);
      }
      const source = `/butterfly/characters/${portrait.file}`;
      if (image.getAttribute("src") !== source) image.src = source;
      image.className = "be-vn-portrait";
      image.classList.toggle("is-left", visible.length > 1 && visible[0] === name);
      image.classList.toggle("is-right", visible.length > 1 && visible[1] === name);
      image.classList.toggle("is-active", name === current);
      image.classList.toggle("is-remote", remote && name === current);
      previousImages.delete(name);
    }
    previousImages.forEach(image => image.remove());
    speaker.classList.toggle("is-narration", beat.speaker === "Narration");
    speaker.classList.toggle("is-remote", remote);
  }

  function scheduleAuto() {
    clearTimer();
    if (state.auto && state.complete && !state.decision) {
      timer = window.setTimeout(advanceLine, 950);
    }
  }

  function finishLine() {
    clearTimer();
    line.textContent = beats[state.index]?.line ?? "";
    state.cursor = characters.length;
    state.complete = true;
    updateControls();
    scheduleAuto();
  }

  function typeLetter() {
    if (cursor >= characters.length) {
      finishLine();
      return;
    }
    const char = characters[cursor++];
    state.cursor = cursor;
    line.textContent += char;
    const multiplier = speed === "slow" ? 1.6 : speed === "fast" ? .55 : 1;
    const pause = /[.!?]/.test(char) ? 185 : /[,;:…]/.test(char) ? 85 : 0;
    timer = window.setTimeout(typeLetter, (speakingPace(beats[state.index].speaker) + pause) * multiplier);
  }

  function displayLine() {
    clearTimer();
    state.decision = false;
    after.hidden = true;
    if (decisions) decisions.hidden = true;
    dialogue.hidden = false;
    const beat = beats[state.index];
    if (!beat) return showDecision();
    const remoteLabel = isRemote(beat, state.index) && !beat.speaker.includes("·") ? `${beat.speaker} · phone` : beat.speaker;
    speaker.textContent = remoteLabel;
    live.textContent = `${remoteLabel}: ${beat.line}`;
    updateBackground();
    showPortraits();
    characters = Array.from(beat.line);
    cursor = Math.min(state.cursor, characters.length);
    line.textContent = characters.slice(0, cursor).join("");
    updateControls();
    if (state.complete || reduceMotion) finishLine();
    else typeLetter();
  }

  function showDecision() {
    clearTimer();
    state.decision = true;
    state.complete = true;
    after.hidden = false;
    if (decisions) {
      dialogue.hidden = true;
      decisions.hidden = false;
      decisions.querySelector<HTMLElement>("button")?.focus({ preventScroll: true });
    } else {
      dialogue.hidden = false;
      advance.textContent = "Ending reached";
      advance.disabled = true;
    }
    updateControls();
    if (!decisions) advance.textContent = "Ending reached";
  }

  function advanceLine() {
    if (state.decision) return;
    keepSceneVisible();
    if (!state.complete) return finishLine();
    if (state.index >= beats.length - 1) return showDecision();
    state.index++;
    state.cursor = 0;
    state.complete = false;
    displayLine();
  }

  function previousLine() {
    keepSceneVisible();
    if (state.decision) {
      state.decision = false;
    } else {
      state.index = Math.max(0, state.index - 1);
    }
    state.complete = true;
    advance.disabled = false;
    displayLine();
  }

  function showTranscript() {
    keepSceneVisible();
    state.auto = false;
    state.transcript = true;
    transcript.hidden = false;
    transcript.open = true;
    state.index = Math.max(0, beats.length - 1);
    state.complete = true;
    displayLine();
    showDecision();
  }

  dialogue.addEventListener("click", event => {
    if (!(event.target as HTMLElement).closest("button")) advanceLine();
  });
  background.addEventListener("click", advanceLine);
  const keydown = (event: KeyboardEvent) => {
    if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
    if ((event.target as HTMLElement | null)?.closest?.("button, input, select, textarea, summary, a, [contenteditable]")) return;
    if (event.code === "Space" || event.key === "Enter") {
      if (!state.decision) {
        event.preventDefault();
        advanceLine();
      }
    }
  };
  document.addEventListener("keydown", keydown);

  if (beats.length === 0) showDecision();
  else {
    const reachedDecision = state.decision;
    state.index = Math.min(state.index, beats.length - 1);
    displayLine();
    if (reachedDecision) showDecision();
  }
  return () => {
    clearTimer();
    document.removeEventListener("keydown", keydown);
  };
}
