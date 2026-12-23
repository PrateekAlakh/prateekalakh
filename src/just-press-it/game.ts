import { levels } from "./levels";

const storageKey = "just-press-it-v1";
const stage = document.querySelector<HTMLElement>("#ib-stage")!;
const message = document.querySelector<HTMLElement>("#ib-message")!;
const heading = document.querySelector<HTMLElement>("#ib-title")!;
const instruction = document.querySelector<HTMLElement>("#ib-instruction")!;
const number = document.querySelector<HTMLElement>("#ib-number")!;
const count = document.querySelector<HTMLElement>("#ib-count")!;
const retry = document.querySelector<HTMLButtonElement>("#ib-retry")!;
const tabs = [...document.querySelectorAll<HTMLButtonElement>("[data-ib-level]")];
const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

function load(): boolean[] {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? localStorage.getItem("impossible-button-v1") ?? "null");
    if (Array.isArray(saved) && saved.length === levels.length) return saved.map(value => value === true);
  } catch { /* Browser storage is optional. */ }
  return levels.map(() => false);
}

let completed = load();
let current = 0;
let active = false;
let cleanup: (() => void)[] = [];

function frontier() {
  const first = completed.indexOf(false);
  return first === -1 ? levels.length - 1 : first;
}

function save() {
  try { localStorage.setItem(storageKey, JSON.stringify(completed)); } catch { /* Continue without storage. */ }
}

function stop() {
  active = false;
  cleanup.forEach(dispose => dispose());
  cleanup = [];
}

function listen<K extends keyof HTMLElementEventMap>(target: HTMLElement, type: K, handler: (event: HTMLElementEventMap[K]) => void) {
  target.addEventListener(type, handler);
  cleanup.push(() => target.removeEventListener(type, handler));
}

function tick(callback: (elapsed: number) => void) {
  const start = performance.now();
  let frame = 0;
  function update(now: number) {
    if (!active) return;
    callback(now - start);
    if (active) frame = requestAnimationFrame(update);
  }
  frame = requestAnimationFrame(update);
  cleanup.push(() => cancelAnimationFrame(frame));
}

function say(text: string) { message.textContent = text; }

function button(text = "PRESS ME", variant = "ib-target") {
  const item = document.createElement("button");
  item.type = "button";
  item.className = variant;
  item.textContent = text;
  return item;
}

function place(item: HTMLElement, x: number, y: number) {
  item.style.setProperty("--x", String(x));
  item.style.setProperty("--y", String(y));
}

function target(text = "PRESS ME", x = 50, y = 50) {
  const item = button(text);
  place(item, x, y);
  stage.append(item);
  return item;
}

function progress(text: string) {
  const element = document.createElement("p");
  element.className = "ib-progress";
  element.textContent = text;
  stage.append(element);
  return element;
}

function updateNavigation() {
  tabs.forEach((tab, index) => {
    const locked = index > frontier() && !completed[index];
    tab.disabled = locked;
    tab.classList.toggle("ib-done", completed[index]);
    tab.setAttribute("aria-pressed", String(index === current));
    tab.setAttribute("aria-label", `Level ${index + 1}${completed[index] ? ", completed" : locked ? ", locked" : ""}`);
  });
  count.textContent = `${completed.filter(Boolean).length} / ${levels.length} completed`;
}

function win() {
  if (!active) return;
  stop();
  completed[current] = true;
  save();
  updateNavigation();
  stage.className = "ib-stage ib-won";
  stage.replaceChildren();
  const result = document.createElement("div");
  result.className = "ib-result";
  const mark = document.createElement("div");
  mark.className = "ib-win-mark";
  mark.setAttribute("aria-hidden", "true");
  mark.textContent = "✓";
  const title = document.createElement("h3");
  const all = completed.every(Boolean);
  title.textContent = all ? "You pressed them all!" : "Level complete!";
  const text = document.createElement("p");
  text.textContent = levels[current].win;
  const next = button(current < levels.length - 1 ? "Next level →" : "Play again", "ib-primary");
  next.addEventListener("click", () => start(current < levels.length - 1 ? current + 1 : 0, true));
  result.append(mark, title, text, next);
  stage.append(result);
  say(all ? "10/10. The button admits defeat." : "Nicely done.");
  next.focus({ preventScroll: true });
}

function introductory() {
  target().addEventListener("click", win);
  say("Go on, then.");
}

function shy() {
  const item = target();
  let dodges = 0;
  const positions = [[24, 28], [76, 68], [72, 27]];
  function dodge() {
    if (dodges >= positions.length) return false;
    const [x, y] = positions[dodges++];
    place(item, x, y);
    say(["Nope.", "Too close!", "Fine. I'll stay still."][dodges - 1]);
    return true;
  }
  if (!reducedMotion) listen(item, "pointerenter", event => {
    if (event.pointerType === "mouse") dodge();
  });
  item.addEventListener("click", () => { if (!dodge()) win(); });
  say("Don't scare it.");
}

function impostors() {
  const positions = [[22, 25], [50, 25], [78, 25], [22, 52], [50, 52], [78, 52], [22, 79], [50, 79], [78, 79]];
  const real = Math.floor(Math.random() * positions.length);
  positions.forEach(([x, y], index) => {
    const item = target(index === real ? "PRESS ME." : "PRESS ME", x, y);
    item.classList.add("ib-decoy");
    item.addEventListener("click", () => {
      if (index === real) win();
      else {
        item.classList.add("ib-bad");
        item.disabled = true;
        say("Impostor! Check the punctuation.");
      }
    });
  });
  say("Nine buttons. One genuine article.");
}

function shrinking() {
  const item = target();
  const indicator = progress("0 / 4 presses");
  const widths = [128, 100, 72, 44];
  const positions = [[50, 50], [27, 28], [74, 68], [66, 26]];
  let hits = 0;
  item.addEventListener("click", () => {
    hits++;
    if (hits === 4) return win();
    const [x, y] = positions[hits];
    place(item, x, y);
    item.style.width = `${widths[hits]}px`;
    item.style.height = `${Math.max(44, widths[hits] * 0.56)}px`;
    item.style.fontSize = hits === 3 ? ".65rem" : "0.85rem";
    item.textContent = hits === 3 ? "ME" : "PRESS ME";
    indicator.textContent = `${hits} / 4 presses`;
    say(["", "Uh oh. It shrank.", "It's getting nervous.", "Tiny but determined."][hits]);
  });
  say("Every press counts.");
}

function clingy() {
  const item = target("HOLD ME");
  item.classList.add("ib-hold");
  const fill = document.createElement("div");
  fill.className = "ib-hold-fill";
  item.append(fill);
  const indicator = progress("Hold for 1.4 seconds");
  let started: number | null = null;
  function begin() {
    if (started !== null) return;
    started = performance.now();
    say("A little longer...");
  }
  function release() {
    if (!active || started === null) return;
    started = null;
    fill.style.width = "0%";
    indicator.textContent = "Hold for 1.4 seconds";
    say("It missed you. Try again.");
  }
  listen(item, "pointerdown", event => {
    if (event.button !== 0) return;
    item.setPointerCapture(event.pointerId);
    begin();
  });
  listen(item, "pointerup", release);
  listen(item, "pointercancel", release);
  listen(item, "lostpointercapture", release);
  listen(item, "keydown", event => {
    if (event.key === " " || event.key === "Enter") { event.preventDefault(); begin(); }
  });
  listen(item, "keyup", event => {
    if (event.key === " " || event.key === "Enter") { event.preventDefault(); release(); }
  });
  listen(item, "blur", release);
  tick(() => {
    if (started === null) return;
    const fraction = Math.min(1, (performance.now() - started) / 1400);
    fill.style.width = `${fraction * 100}%`;
    indicator.textContent = `${Math.floor(fraction * 100)}% held`;
    if (fraction === 1) win();
  });
  say("Don't let go.");
}

function moving() {
  const item = target();
  const indicator = progress("0 / 3 catches");
  let hits = 0;
  item.addEventListener("click", () => {
    hits++;
    if (hits === 3) return win();
    indicator.textContent = `${hits} / 3 catches`;
    say(hits === 1 ? "That was luck. Try again." : "One more!");
  });
  tick(elapsed => {
    const speed = (reducedMotion ? .00065 : .0014) * (1 + hits * .23);
    place(item, 50 + 28 * Math.sin(elapsed * speed), 49 + 27 * Math.sin(elapsed * speed * 1.37 + .8));
  });
  say("Catch it while it's moving.");
}

function timing() {
  let hits = 0;
  let position = 0;
  const indicator = progress("0 / 3 hits");
  const meter = document.createElement("div");
  meter.className = "ib-meter";
  const zone = document.createElement("div");
  zone.className = "ib-zone";
  const marker = document.createElement("div");
  marker.className = "ib-marker";
  meter.append(zone, marker);
  stage.append(meter);
  const item = target("STOP", 50, 66);
  let start = .38;
  let width = .24;
  function setZone() {
    zone.style.left = `${start * 100}%`;
    zone.style.width = `${width * 100}%`;
  }
  setZone();
  item.addEventListener("click", () => {
    if (position < start || position > start + width) {
      say("Missed! Wait for the marker to enter the green zone.");
      return;
    }
    hits++;
    if (hits === 3) return win();
    width = hits === 1 ? .19 : .15;
    start = hits === 1 ? .65 : .17;
    setZone();
    indicator.textContent = `${hits} / 3 hits`;
    say("Nice! The next zone is smaller.");
  });
  tick(elapsed => {
    const cycle = elapsed / ((reducedMotion ? 3500 : 2400) - hits * 250);
    position = 1 - Math.abs((cycle % 2) - 1);
    marker.style.left = `${position * 100}%`;
    item.classList.toggle("ib-ready", position >= start && position <= start + width);
  });
  say("Watch the marker, not the button.");
}

function opposite() {
  const item = target("CATCH", 73, 26);
  item.tabIndex = -1;
  item.classList.add("ib-inert");
  const dot = document.createElement("div");
  dot.className = "ib-dot";
  dot.setAttribute("aria-hidden", "true");
  stage.append(dot);
  let x = 50;
  let y = 50;
  function renderDot() {
    place(dot, x, y);
    item.classList.toggle("ib-ready", isAligned());
  }
  function isAligned() {
    const a = dot.getBoundingClientRect();
    const b = item.getBoundingClientRect();
    const centerX = a.left + a.width / 2;
    const centerY = a.top + a.height / 2;
    return centerX >= b.left && centerX <= b.right && centerY >= b.top && centerY <= b.bottom;
  }
  function aim(event: PointerEvent) {
    const bounds = stage.getBoundingClientRect();
    x = Math.max(3, Math.min(97, (1 - (event.clientX - bounds.left) / bounds.width) * 100));
    y = Math.max(3, Math.min(97, (1 - (event.clientY - bounds.top) / bounds.height) * 100));
    renderDot();
  }
  function press() {
    if (isAligned()) win();
    else say("The dot needs to touch the button first.");
  }
  stage.tabIndex = 0;
  stage.classList.add("ib-opposite");
  listen(stage, "pointermove", aim);
  listen(stage, "pointerdown", event => {
    if (event.button !== 0) return;
    aim(event);
    stage.setPointerCapture(event.pointerId);
  });
  listen(stage, "pointerup", press);
  listen(stage, "keydown", event => {
    const steps: Record<string, [number, number]> = {
      ArrowLeft: [4, 0], ArrowRight: [-4, 0], ArrowUp: [0, 4], ArrowDown: [0, -4],
    };
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      press();
    } else if (steps[event.key]) {
      event.preventDefault();
      const [dx, dy] = steps[event.key];
      x = Math.max(3, Math.min(97, x + dx));
      y = Math.max(3, Math.min(97, y + dy));
      renderDot();
    }
  });
  renderDot();
  say("Try moving in the opposite direction.");
}

function memory() {
  const symbols = ["▲", "●", "■", "◆"];
  const sequence = Array.from({ length: 5 }, () => Math.floor(Math.random() * symbols.length));
  const panel = document.createElement("div");
  panel.className = "ib-memory";
  const display = document.createElement("div");
  display.className = "ib-memory-display";
  display.setAttribute("aria-live", "polite");
  const reveal = button("Show sequence", "ib-primary");
  const choices = document.createElement("div");
  choices.className = "ib-symbols";
  const labels = ["Triangle", "Circle", "Square", "Diamond"];
  const keys = symbols.map((symbol, index) => {
    const key = button(symbol, "ib-symbol");
    key.setAttribute("aria-label", labels[index]);
    choices.append(key);
    return key;
  });
  const finish = button("PRESS ME", "ib-target ib-memory-target");
  finish.hidden = true;
  panel.append(display, reveal, choices, finish);
  stage.append(panel);
  let inputIndex = 0;
  let showing = false;
  let ready = false;
  let timer = 0;
  const setKeys = (enabled: boolean) => keys.forEach(key => key.disabled = !enabled);
  setKeys(false);
  display.textContent = "Ready?";
  reveal.addEventListener("click", () => {
    if (showing) return;
    showing = true;
    ready = false;
    inputIndex = 0;
    reveal.disabled = true;
    finish.hidden = true;
    setKeys(false);
    let index = 0;
    display.textContent = symbols[sequence[index]];
    say("Memorize the order.");
    function showNext() {
      index++;
      if (index === sequence.length) {
        showing = false;
        ready = true;
        display.textContent = "0 / 5";
        reveal.disabled = false;
        reveal.textContent = "Show again";
        setKeys(true);
        say("Your turn. Repeat the five symbols.");
        return;
      }
      display.textContent = "·";
      timer = window.setTimeout(() => {
        display.textContent = symbols[sequence[index]];
        timer = window.setTimeout(showNext, 750);
      }, 180);
    }
    timer = window.setTimeout(showNext, 750);
  });
  cleanup.push(() => clearTimeout(timer));
  keys.forEach((key, index) => key.addEventListener("click", () => {
    if (!ready) return;
    if (sequence[inputIndex] !== index) {
      inputIndex = 0;
      display.textContent = "0 / 5";
      say("Not quite. Start the sequence again.");
      return;
    }
    inputIndex++;
    display.textContent = `${inputIndex} / 5`;
    if (inputIndex === sequence.length) {
      ready = false;
      setKeys(false);
      finish.hidden = false;
      say("Memory confirmed. The button is yours.");
      finish.focus({ preventScroll: true });
    }
  }));
  finish.addEventListener("click", win);
  say("Press Show sequence when you're ready.");
}

function finale() {
  const item = target("WAIT");
  const indicator = progress("0 / 3 successful presses");
  let hits = 0;
  let ready = false;
  let lastWindow = -1;
  let windowUsed = false;
  item.addEventListener("click", () => {
    if (!ready) {
      hits = Math.max(0, hits - 1);
      indicator.textContent = `${hits} / 3 successful presses`;
      say("Too soon! Wait until it says NOW.");
      return;
    }
    if (windowUsed) return;
    windowUsed = true;
    hits++;
    if (hits === 3) return win();
    indicator.textContent = `${hits} / 3 successful presses`;
    say("Good catch. Wait for another opening.");
  });
  tick(elapsed => {
    const period = 2500;
    const cycle = Math.floor(elapsed / period);
    if (cycle !== lastWindow) {
      lastWindow = cycle;
      windowUsed = false;
    }
    const phase = elapsed % period;
    ready = phase >= 1500 && !windowUsed;
    const label = ready ? "NOW" : "WAIT";
    if (item.textContent !== label) item.textContent = label;
    item.classList.toggle("ib-ready", ready);
    const speed = reducedMotion ? .00065 : .0015;
    place(item, 50 + 28 * Math.sin(elapsed * speed), 50 + 28 * Math.sin(elapsed * speed * 1.31));
  });
  say("The button only accepts three separate green windows.");
}

const games = [introductory, shy, impostors, shrinking, clingy, moving, timing, opposite, memory, finale];

function start(index: number, focus = false) {
  stop();
  current = index;
  active = true;
  stage.className = "ib-stage";
  stage.removeAttribute("tabindex");
  stage.replaceChildren();
  number.textContent = `Level ${String(index + 1).padStart(2, "0")} / ${levels.length}`;
  heading.textContent = levels[index].title;
  instruction.textContent = levels[index].instruction;
  updateNavigation();
  games[index]();
  if (focus) (stage.querySelector<HTMLElement>("button:not(:disabled)") ?? stage).focus({ preventScroll: true });
}

tabs.forEach((tab, index) => tab.addEventListener("click", () => start(index, true)));
retry.addEventListener("click", () => start(current, true));
document.querySelector("#ib-reset")?.addEventListener("click", () => {
  if (!window.confirm("Clear your completed levels and start over?")) return;
  completed = levels.map(() => false);
  save();
  start(0, true);
});
save();
start(frontier());
