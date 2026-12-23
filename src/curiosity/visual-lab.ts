import { action, node, panel, slider } from "./visual-ui";

function readout(text = "") {
  const label = node("p", "cm-experiment-readout", text);
  label.setAttribute("aria-live", "polite");
  return label;
}

function controls(...buttons: HTMLButtonElement[]) {
  const row = node("div", "cm-experiment-actions");
  row.append(...buttons);
  return row;
}

function tiles(items: string[]) {
  const row = node("div", "cm-lab-tiles");
  row.append(...items.map(text => node("span", "cm-lab-tile", text)));
  return row;
}

export interface Stage { icon: string; title: string; detail: string }

/** A discrete, step-by-step visual model. No interpolated or invented numerical data. */
export function stages(title: string, detail: string, steps: readonly Stage[], initial = 0) {
  const el = panel(title, detail);
  const scene = node("div", "cm-lab-scene");
  const symbol = node("span", "cm-lab-symbol");
  symbol.setAttribute("aria-hidden", "true");
  const label = node("strong");
  const description = readout();
  const buttons = node("div", "cm-lab-tabs");
  steps.forEach((step, index) => {
    const item = action(step.title, () => show(index));
    buttons.append(item);
  });
  function show(index: number) {
    const step = steps[index];
    symbol.textContent = step.icon;
    label.textContent = step.title;
    description.textContent = step.detail;
    [...buttons.children].forEach((button, i) => button.setAttribute("aria-pressed", String(i === index)));
  }
  scene.append(symbol, label);
  el.append(scene, buttons, description);
  show(initial);
  return el;
}

function race() {
  const el = panel("Overtake the runner", "Move past the runner in second place and watch the positions change.");
  const track = node("div", "cm-race");
  const output = readout("You're in third place.");
  let passed = false;
  function update() {
    track.replaceChildren(...(passed ? ["🥇 Leader", "🥈 You", "🥉 Other runner"] : ["🥇 Leader", "🥈 Other runner", "🥉 You"]).map(text => node("div", "cm-runner", text)));
    output.textContent = passed ? "You replaced the runner in second place." : "You're in third place.";
  }
  el.append(track, controls(action("Overtake", () => { passed = true; update(); }), action("Reset", () => { passed = false; update(); })), output);
  update();
  return el;
}

function clock() {
  const el = panel("Count the silent gaps", "The first strike happens at second zero. Adjust the number of strikes.");
  const chart = node("div", "cm-clock-strikes");
  const output = readout();
  function update(value: number) {
    chart.replaceChildren(...Array.from({length: value}, (_, i) => node("span", "cm-strike", String(i))));
    output.textContent = `${value} strikes · ${value - 1} one-second gaps · ${value - 1} seconds`;
  }
  el.append(chart, slider("Strikes", 2, 12, 6, update), output);
  update(6);
  return el;
}

function birthday() {
  const el = panel("Birthday probability", "Change the group size. Assume independent, equally likely birthdays on 365 days.");
  const meter = node("progress", "cm-progress");
  meter.max = 100;
  meter.setAttribute("aria-label", "Probability of at least one shared birthday");
  const crowd = node("div", "cm-birthday-crowd");
  const output = readout();
  function update(n: number) {
    let distinct = 1;
    for (let i = 0; i < n; i++) distinct *= (365 - i) / 365;
    const percent = (1 - distinct) * 100;
    meter.value = percent;
    crowd.replaceChildren(...Array.from({length: n}, () => node("span", "cm-person", "●")));
    output.textContent = `${n} people · ${percent.toFixed(1)}% chance of a match`;
  }
  el.append(crowd, meter, slider("People", 2, 60, 10, update), output);
  update(10);
  return el;
}

function dollars() {
  const el = panel("Follow the money", "Trace all 30 dollars. Tap the destinations to recover the full total.");
  const parts = [{ name: "Hotel room", value: 25 }, { name: "Bellhop", value: 2 }, { name: "Refunds", value: 3 }];
  const selected = new Set<number>();
  const output = readout("$0 of $30 traced.");
  const buttons = node("div", "cm-lab-tabs");
  parts.forEach((part, index) => {
    const item = action(`${part.name} · $${part.value}`, () => {
      if (selected.has(index)) selected.delete(index); else selected.add(index);
      item.setAttribute("aria-pressed", String(selected.has(index)));
      output.textContent = `$${parts.reduce((sum, p, i) => sum + (selected.has(i) ? p.value : 0), 0)} of $30 traced.`;
    });
    item.setAttribute("aria-pressed", "false");
    buttons.append(item);
  });
  el.append(buttons, output);
  return el;
}

function ropes() {
  const el = panel("Light the rope ends", "Each rope has 60 minutes of one-end burn time. The bars show time remaining, not physical length.");
  let remaining = [60, 60];
  let ends = [0, 0];
  let minutes = 0;
  const rows = node("div", "cm-rope-rows");
  const meters = ["Rope A", "Rope B"].map((label, index) => {
    const row = node("div", "cm-rope-row");
    const meter = node("progress", "cm-progress");
    meter.max = 60;
    meter.setAttribute("aria-label", `${label} burn time remaining`);
    const left = action("🔥 Left", () => { if (remaining[index]) { ends[index] |= 1; render(); } });
    const right = action("Right 🔥", () => { if (remaining[index]) { ends[index] |= 2; render(); } });
    row.append(node("strong", "", label), meter, controls(left, right));
    rows.append(row);
    return { meter, left, right };
  });
  const output = readout();
  function render() {
    meters.forEach(({meter, left, right}, index) => {
      meter.value = remaining[index];
      left.disabled = remaining[index] === 0 || Boolean(ends[index] & 1);
      right.disabled = remaining[index] === 0 || Boolean(ends[index] & 2);
      left.setAttribute("aria-pressed", String(Boolean(ends[index] & 1)));
      right.setAttribute("aria-pressed", String(Boolean(ends[index] & 2)));
    });
    output.textContent = `${minutes} minutes elapsed · ${remaining.filter(value => value === 0).length} rope(s) finished`;
  }
  function advance() {
    const rates = ends.map(value => Number(Boolean(value & 1)) + Number(Boolean(value & 2)));
    const times = remaining.map((value, i) => value > 0 && rates[i] ? value / rates[i] : Infinity);
    const next = Math.min(...times);
    if (!Number.isFinite(next)) return;
    minutes += next;
    remaining = remaining.map((value, index) => Math.max(0, value - rates[index] * next));
    render();
  }
  el.append(rows, controls(action("Wait until a rope finishes", advance), action("Reset", () => { remaining = [60,60]; ends = [0,0]; minutes = 0; render(); })), output);
  render();
  return el;
}

function widgets() {
  const el = panel("Factory floor", "Each identical machine makes one widget every five minutes. Try changing the number of machines.");
  const output = readout();
  const grid = node("div", "cm-widget-grid");
  function update(value: number) {
    grid.replaceChildren(...Array.from({length: Math.min(value, 20)}, () => node("span", "", "⚙")));
    output.textContent = `${value} machines → ${value} widgets in 5 minutes`;
  }
  el.append(grid, slider("Machines", 5, 100, 5, update), output);
  update(5);
  return el;
}

function snail() {
  const el = panel("Climb the well", "Advance through mornings and nights. The snail only slips while it is still in the well.");
  let height = 0;
  let day = 0;
  let daytime = true;
  const well = node("div", "cm-well");
  const snail = node("span", "cm-snail", "🐌");
  well.append(snail);
  const output = readout("At the bottom · 0 m");
  const step = action("Next morning", () => {
    if (daytime) {
      day++;
      height = Math.min(10, height + 3);
      daytime = false;
      output.textContent = height === 10 ? `Escaped on day ${day}!` : `Day ${day} · ${height} m after climbing`;
    } else {
      height = Math.max(0, height - 2);
      daytime = true;
      output.textContent = `Night ${day} · ${height} m after slipping`;
    }
    render();
  });
  function render() {
    snail.style.bottom = `${height / 10 * 82}%`;
    step.textContent = daytime ? "Next morning" : "Next night";
    step.disabled = height >= 10;
  }
  el.append(well, controls(step, action("Reset", () => { height = 0; day = 0; daytime = true; output.textContent = "At the bottom · 0 m"; render(); })), output);
  render();
  return el;
}

function balance() {
  const el = panel("Find the heavy ball", "Click balls to cycle between left pan, right pan and the table. Weigh equal-size groups, then identify the heavy ball.");
  let heavy = Math.floor(Math.random() * 8);
  let positions = Array(8).fill(0) as number[];
  let count = 0;
  const grid = node("div", "cm-ball-grid");
  const output = readout("Choose balls for each pan.");
  const pans = node("div", "cm-balance-pans");
  let weights: HTMLButtonElement[] = [];
  function update() {
    weights.forEach((ball, index) => {
      ball.textContent = `${index + 1} · ${["Table","Left","Right"][positions[index]]}`;
      ball.dataset.pan = String(positions[index]);
    });
    const left = positions.filter(value => value === 1).length;
    const right = positions.filter(value => value === 2).length;
    pans.replaceChildren(node("span", "cm-lab-tile", `Left: ${left}`), node("span", "cm-lab-tile", `Right: ${right}`));
  }
  weights = positions.map((_, index) => action(String(index + 1), () => { positions[index] = (positions[index] + 1) % 3; update(); }));
  grid.append(...weights);
  const weigh = action("Weigh", () => {
    const left = positions.filter(value => value === 1).length;
    const right = positions.filter(value => value === 2).length;
    if (!left || left !== right) { output.textContent = "Put the same number of balls on both pans."; return; }
    count++;
    output.textContent = `Weighing ${count}: ${positions[heavy] === 0 ? "balanced" : positions[heavy] === 1 ? "left is heavier" : "right is heavier"}.`;
    positions = Array(8).fill(0);
    update();
  });
  const identify = node("select", "cm-lab-select");
  identify.setAttribute("aria-label","Suspected heavy ball");
  identify.append(...positions.map((_, index) => {
    const option = node("option", "", `Ball ${index + 1}`);
    option.value = String(index);
    return option;
  }));
  const check = action("Identify", () => {
    output.textContent = Number(identify.value) === heavy ? `Correct, after ${count} weighing(s)!` : "That ball wasn't heavier. Keep investigating.";
  });
  el.append(grid, pans, controls(weigh, action("New puzzle", () => { heavy = Math.floor(Math.random() * 8); positions = Array(8).fill(0); count = 0; output.textContent = "New puzzle. Choose balls."; update(); })), identify, check, output);
  update();
  return el;
}

function coins() {
  const el = panel("Filter the possible outcomes", "Four equally likely outcomes for two fair coins. Apply the information you have been given.");
  const grid = tiles(["H H","H T","T H","T T"]);
  const output = readout("4 possible outcomes.");
  let filtered = false;
  const toggle = action("At least one heads", () => {
    filtered = !filtered;
    grid.children[3].classList.toggle("is-excluded", filtered);
    toggle.setAttribute("aria-pressed", String(filtered));
    output.textContent = filtered ? "3 possible outcomes remain; only HH has two heads." : "4 possible outcomes.";
  });
  toggle.setAttribute("aria-pressed", "false");
  el.append(grid, controls(toggle), output);
  return el;
}

function hens() {
  const el = panel("Egg production", "Assume the stated average rate is constant. Change the fractional number of hens or days.");
  const output = readout();
  let number = 3;
  let days = 3;
  function render() {
    const eggs = (number / 2) * (days / 2) * (2 / 3);
    output.textContent = `${number / 2} hens × ${days / 2} days → ${Number(eggs.toFixed(3))} eggs on average`;
  }
  el.append(slider("Hens (half units)", 2, 12, 3, value => { number = value; render(); }), slider("Days (half units)", 2, 12, 3, value => { days = value; render(); }), output);
  render();
  return el;
}

function fruitBoxes() {
  const el = panel("Draw one fruit", "Every label is wrong. Pick one box; the contents are randomized within the two valid arrangements.");
  const output = readout("Select a box to draw a fruit.");
  const randomArrangement = () => Math.random() < .5 ? ["oranges", "mixed", "apples"] : ["mixed", "apples", "oranges"];
  let arrangement = randomArrangement();
  const grid = node("div", "cm-lab-tabs");
  ["Apples", "Oranges", "Apples & Oranges"].forEach((label, index) => {
    const item = action(label, () => {
      const contents = arrangement[index];
      const fruit = contents === "apples" ? "🍎 apple" : contents === "oranges" ? "🍊 orange" : Math.random() < .5 ? "🍎 apple" : "🍊 orange";
      output.textContent = `You drew an ${fruit} from the box labeled ${label}. Can you deduce all three contents?`;
      [...grid.children].forEach(child => (child as HTMLButtonElement).disabled = true);
    });
    grid.append(item);
  });
  el.append(grid, action("New round", () => { arrangement = randomArrangement(); [...grid.children].forEach(child => (child as HTMLButtonElement).disabled = false); output.textContent = "New arrangement. Select a box to draw a fruit."; }), output);
  return el;
}

export const logicLabs: Record<string, () => HTMLElement> = {
  "lg-second-place": race, "lg-clock": clock, "lg-birthday": birthday, "lg-missing-dollar": dollars,
  "lg-ropes": ropes, "lg-widgets": widgets, "lg-snail": snail, "lg-eight-balls": balance,
  "lg-two-coins": coins, "lg-hens": hens, "lg-counterfeit-label": fruitBoxes,
};

