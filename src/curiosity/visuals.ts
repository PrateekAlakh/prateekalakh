import type { Question } from "./types";

export const tourIds = [
  "sf-sharks-trees", "sf-banana-berry", "sf-venus-day", "sf-lightning-hot",
  "ic-language-music", "lg-bat-ball", "lg-lily", "lg-monty",
  "te-theseus", "wi-sun-gone",
] as const;

export function isTourQuestion(id: string) {
  return tourIds.some(value => value === id);
}

const imageChoices: Record<string, Record<string, string>> = {
  "sf-sharks-trees": { sharks: "sharks", trees: "trees" },
  "sf-banana-berry": { banana: "banana", strawberry: "strawberry" },
  "ic-language-music": { languages: "languages", instruments: "instruments" },
  "sf-cleopatra": { pyramids: "pyramid", moon: "moon-landing" },
  "sf-oxford-aztec": { oxford: "oxford", aztec: "tenochtitlan" },
  "ic-century": { past: "past-street", future: "future-street" },
  "ed-cereal-soup": { yes: "soup", no: "cereal" },
};

export function choiceImage(question: Question, choiceId: string) {
  const filename = imageChoices[question.id]?.[choiceId];
  return filename ? `/curiosity/${filename}.webp` : undefined;
}

import { node, panel, action, slider, bars } from "./visual-ui";
import { logicLabs, stages } from "./visual-lab";
import { scenarioLabs } from "./visual-scenarios";
import { factExperiment } from "./visual-facts";
import { choiceScene } from "./visual-catalog";

function batBall() {
  const el = panel("Test the price", "Adjust the ball's price and see what the bat and ball cost together.");
  const values = node("div", "cm-stat-grid");
  const outputs = ["Ball", "Bat", "Total"].map(label => {
    const item = node("div", "cm-stat");
    const output = node("strong");
    item.append(node("span", "", label), output);
    values.append(item);
    return output;
  });
  const readout = node("p", "cm-experiment-readout");
  function update(cents: number) {
    const total = 100 + 2 * cents;
    [cents, 100 + cents, total].forEach((value, index) => outputs[index].textContent = `$${(value / 100).toFixed(2)}`);
    readout.textContent = total === 110 ? "That matches $1.10!" : total > 110 ? "Too expensive" : "Below the target";
  }
  el.append(values, slider("Ball price (cents)", 1, 20, 10, update), readout);
  readout.setAttribute("aria-live", "polite");
  update(10);
  return el;
}

function lily() {
  const el = panel("Grow the lake", "Drag through the final days to see how quickly the lily pads spread.");
  const pond = node("div", "cm-pond");
  const pads = node("div", "cm-pads");
  for (let i = 0; i < 32; i++) pads.append(node("span", "cm-pad"));
  pond.append(pads);
  const readout = node("p", "cm-experiment-readout");
  function update(day: number) {
    const fraction = 2 ** (day - 48);
    const number = Math.round(fraction * 32);
    [...pads.children].forEach((pad, index) => pad.classList.toggle("is-grown", index < number));
    readout.textContent = `Day ${day} · ${(fraction * 100).toFixed(fraction < .01 ? 3 : 1)}% covered`;
  }
  el.append(pond, slider("Day", 42, 48, 45, update), readout);
  readout.setAttribute("aria-live", "polite");
  update(45);
  return el;
}

function theseus() {
  const el = panel("Restore the ship", "Replace the original planks one by one. When does it become a different ship?");
  const scene = node("div", "cm-ship-scene");
  const mast = node("div", "cm-mast");
  const hull = node("div", "cm-hull");
  const old = node("div", "cm-plank-pile");
  const readout = node("p", "cm-experiment-readout");
  const planks = Array.from({length: 8}, () => node("span", "cm-plank"));
  hull.append(...planks);
  scene.append(mast, hull);
  let replaced = 0;
  function update(value: number) {
    replaced = value;
    planks.forEach((plank, index) => plank.classList.toggle("is-new", index < value));
    old.replaceChildren(...Array.from({length: value}, () => node("span", "cm-loose-plank")));
    readout.textContent = `${8 - value} original · ${value} new planks`;
    replace.disabled = replaced === 8;
  }
  const controls = node("div", "cm-experiment-actions");
  const replace = action("Replace a plank", () => update(Math.min(8, replaced + 1)));
  controls.append(replace, action("Restore original", () => update(0)));
  el.append(scene, old, readout, controls);
  readout.setAttribute("aria-live", "polite");
  update(0);
  return el;
}

function monty() {
  const el = panel("Try the game show", "Pick a door. The host reveals a goat behind another door. Then choose whether to switch or stay.");
  const doors = node("div", "cm-doors");
  const readout = node("p", "cm-experiment-readout", "Pick a door to begin.");
  readout.setAttribute("aria-live", "polite");
  const summary = node("p", "cm-experiment-detail", "No trials yet.");
  let prize = 0;
  let selected = -1;
  let opened = -1;
  let done = false;
  let stayTrials = 0;
  let stayWins = 0;
  let switchTrials = 0;
  let switchWins = 0;
  const buttons = Array.from({length: 3}, (_, index) => {
    const door = action(String(index + 1), () => chooseDoor(index));
    door.className = "cm-door";
    door.setAttribute("aria-label", `Choose door ${index + 1}`);
    return door;
  });
  doors.append(...buttons);
  function renderSummary() {
    summary.textContent = `Stay: ${stayWins}/${stayTrials} wins · Switch: ${switchWins}/${switchTrials} wins`;
  }
  function reset() {
    prize = Math.floor(Math.random() * 3);
    selected = -1;
    opened = -1;
    done = false;
    buttons.forEach((door, index) => {
      door.disabled = false;
      door.className = "cm-door";
      door.textContent = String(index + 1);
      door.setAttribute("aria-label", `Choose door ${index + 1}`);
    });
    readout.textContent = "Pick a door to begin.";
  }
  function chooseDoor(index: number) {
    if (done) return;
    if (selected < 0) {
      selected = index;
      const candidates = [0, 1, 2].filter(door => door !== prize && door !== selected);
      opened = candidates[Math.floor(Math.random() * candidates.length)];
      buttons[selected].classList.add("is-picked");
      buttons[opened].textContent = "🐐 Goat";
      buttons[opened].disabled = true;
      buttons[opened].setAttribute("aria-label", `Door ${opened + 1}: goat revealed`);
      buttons[selected].setAttribute("aria-label", `Stay with door ${selected + 1}`);
      const other = [0, 1, 2].find(door => door !== selected && door !== opened)!;
      buttons[other].setAttribute("aria-label", `Switch to door ${other + 1}`);
      readout.textContent = "Stay with your original door or switch to the other unopened one.";
      return;
    }
    const switched = selected !== index;
    const won = index === prize;
    if (switched) { switchTrials++; if (won) switchWins++; }
    else { stayTrials++; if (won) stayWins++; }
    done = true;
    buttons.forEach((door, position) => {
      door.classList.toggle("is-picked", position === index);
      door.textContent = position === prize ? "🚗 Car" : "🐐 Goat";
      door.disabled = true;
      door.setAttribute("aria-label", `Door ${position + 1}: ${position === prize ? "car" : "goat"}`);
    });
    readout.textContent = won ? "You found the car!" : "You found a goat. Try again.";
    renderSummary();
  }
  const controls = node("div", "cm-experiment-actions");
  controls.append(action("New trial", reset), action("Run 100 of each", () => {
    for (let trial = 0; trial < 100; trial++) {
      // Random prize and initial pick: the host always opens a remaining goat.
      const firstPick = Math.floor(Math.random() * 3);
      const car = Math.floor(Math.random() * 3);
      stayTrials++;
      switchTrials++;
      if (firstPick === car) stayWins++;
      else switchWins++;
    }
    renderSummary();
    readout.textContent = "100 simulated trials added for each strategy.";
  }));
  el.append(doors, readout, controls, summary);
  reset();
  return el;
}

function solar() {
  const el = panel("Follow the last light", "Slide the clock forward after the Sun disappears in this hypothetical scenario.");
  const scene = node("div", "cm-solar-scene");
  const sun = node("span", "cm-sun", "Sun");
  const beam = node("span", "cm-beam");
  const earth = node("span", "cm-earth", "Earth");
  scene.append(sun, beam, earth);
  const readout = node("p", "cm-experiment-readout");
  function update(minutes: number) {
    beam.style.width = `${Math.max(0, 1 - minutes / 8) * 72}%`;
    earth.classList.toggle("is-dark", minutes >= 8);
    sun.classList.add("is-gone");
    readout.textContent = minutes < 8
      ? `${minutes} min · The last light is still travelling to Earth.`
      : `${minutes} min · Earth receives no more sunlight.`;
  }
  el.append(scene, slider("Minutes after disappearance", 0, 12, 0, update), readout);
  readout.setAttribute("aria-live", "polite");
  update(0);
  return el;
}

export function questionExperiment(question: Question): HTMLElement | null {
  switch (question.id) {
    case "lg-bat-ball": return batBall();
    case "lg-lily": return lily();
    case "lg-monty": return monty();
    case "te-theseus": return theseus();
    default: return logicLabs[question.id]?.() ?? scenarioLabs[question.id]?.() ?? null;
  }
}

export function answerExperiment(question: Question, selectedChoice?: string): HTMLElement | null {
  if (question.type === "subjective") {
    return stages("Explore the other perspectives", "Compare the possibilities. Your recorded choice remains yours.", question.choices.map(choice => {
      const scene = choiceScene(question, choice);
      return { icon: scene?.[0] ?? "•", title: choice.label, detail: scene?.[1] ?? choice.label };
    }), Math.max(0, question.choices.findIndex(choice => choice.id === selectedChoice)));
  }
  switch (question.id) {
    case "sf-sharks-trees": return bars("How far back?", [
      {label: "Early sharks", value: 400, display: "400+ million years ago"},
      {label: "Early trees", value: 380, display: "≈380 million years ago"},
    ], "Approximate time before the present.");
    case "sf-venus-day": return bars("Time on Venus", [
      {label: "One rotation", value: 243, display: "243 Earth days"},
      {label: "One orbit", value: 225, display: "225 Earth days"},
    ], "A rotation relative to the stars takes longer than an orbit.");
    case "sf-lightning-hot": return bars("Heat comparison", [
      {label: "Lightning channel", value: 30000, display: "≈30,000 °C"},
      {label: "Sun's surface", value: 5500, display: "≈5,500 °C"},
    ], "Approximate temperatures in Celsius.");
    case "wi-sun-gone": return solar();
    case "lg-surgeon": return stages("Consider the family", "The surgeon's identity is not specified by gender.", [
      {icon:"🩺",title:"The surgeon",detail:"The surgeon recognizes the boy as a son."},
      {icon:"👩",title:"Another parent",detail:"His mother is one straightforward possibility; being a surgeon does not imply being a man."},
    ]);
    default: return factExperiment(question.id);
  }
}
