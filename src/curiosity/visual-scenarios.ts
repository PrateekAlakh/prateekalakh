import { action, node, panel } from "./visual-ui";

function message(text: string) {
  const el = node("p", "cm-experiment-readout", text);
  el.setAttribute("aria-live", "polite");
  return el;
}

function buttons(...items: HTMLButtonElement[]) {
  const row = node("div", "cm-experiment-actions");
  row.append(...items);
  return row;
}

function calendar() {
  const el = panel("Arrange your week", "Choose a starting day to rearrange the same seven-day cycle.");
  const grid = node("div", "cm-week-grid");
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const output = message("");
  function update(start: number) {
    const order = [...days.slice(start), ...days.slice(0,start)];
    grid.replaceChildren(...order.map(day => {
      const item = node("span", "cm-day", day);
      item.classList.toggle("is-weekend", day === "Sat" || day === "Sun");
      return item;
    }));
    output.textContent = `${order[0]} begins the week; the highlighted weekend stays the same.`;
  }
  el.append(grid, buttons(action("Monday", () => update(0)), action("Sunday", () => update(6)), action("Saturday", () => update(5))), output);
  update(0);
  return el;
}

function punctuality() {
  const el = panel("Who is waiting?", "Compare the two arrival times for a meeting at noon.");
  const timeline = node("div", "cm-arrival");
  const marker = node("span", "cm-arrival-marker", "●");
  timeline.append(marker, node("span", "cm-arrival-start", "11:40"), node("span", "cm-arrival-middle", "12:00"), node("span", "cm-arrival-end", "12:10"));
  const output = message("");
  function update(early: boolean) {
    marker.style.left = early ? "4%" : "96%";
    output.textContent = early ? "You wait 20 minutes for the meeting." : "The other person waits 10 minutes for you.";
  }
  el.append(timeline, buttons(action("Arrive early", () => update(true)), action("Arrive late", () => update(false))), output);
  update(true);
  return el;
}

function breakfast() {
  const el = panel("Build your breakfast", "Try each order in the bowl before deciding what feels right.");
  const bowl = node("div", "cm-breakfast-bowl");
  const contents = node("div", "cm-breakfast-contents");
  bowl.append(contents);
  let order: string[] = [];
  const output = message("The bowl is empty.");
  const cereal = action("Add cereal", () => add("cereal"));
  const milk = action("Add milk", () => add("milk"));
  function add(ingredient: string) {
    if (order.includes(ingredient)) return;
    order.push(ingredient);
    contents.classList.toggle("has-cereal", order.includes("cereal"));
    contents.classList.toggle("has-milk", order.includes("milk"));
    contents.classList.toggle("milk-first", order[0] === "milk");
    cereal.disabled = order.includes("cereal");
    milk.disabled = order.includes("milk");
    output.textContent = order.length === 1 ? `You added ${ingredient} first.` : `${order[0]} first, then ${ingredient}. Breakfast is ready!`;
  }
  function reset() {
    order = [];
    contents.className = "cm-breakfast-contents";
    cereal.disabled = milk.disabled = false;
    output.textContent = "The bowl is empty.";
  }
  el.append(bowl, buttons(cereal, milk, action("Separate bowls", () => { reset(); output.textContent = "Nothing is mixed yet. Combine each bite yourself."; }), action("Reset", reset)), output);
  return el;
}

function pizza() {
  const el = panel("Top the pizza", "Try adding or removing pineapple before you decide.");
  const pie = node("div", "cm-pizza");
  const pepperoni = node("span", "cm-pizza-toppings", "●      ●      ●      ●");
  const pineapple = node("span", "cm-pizza-pineapple", "◆      ◆      ◆");
  pie.append(pepperoni, pineapple);
  const output = message("Plain pizza, no pineapple.");
  let added = false;
  pineapple.hidden = true;
  const toggle = action("Add pineapple", () => {
    added = !added;
    pineapple.hidden = !added;
    toggle.textContent = added ? "Remove pineapple" : "Add pineapple";
    output.textContent = added ? "Sweet pineapple joins the savory toppings." : "Plain pizza, no pineapple.";
  });
  el.append(pie, buttons(toggle), output);
  return el;
}

function paper() {
  const el = panel("Turn the roll", "Compare the front-hanging and wall-hanging orientations.");
  const scene = node("div", "cm-paper-scene");
  const roll = node("div", "cm-paper-roll");
  const tail = node("span", "cm-paper-tail");
  roll.append(tail);
  scene.append(roll);
  const output = message("");
  function update(over: boolean) {
    roll.classList.toggle("is-under", !over);
    output.textContent = over ? "The loose end is in front of the roll." : "The loose end hangs behind the roll, toward the wall.";
  }
  el.append(scene, buttons(action("Over", () => update(true)), action("Under", () => update(false))), output);
  update(true);
  return el;
}

function trolley() {
  const el = panel("Choose the route", "A simplified diagram of the dilemma. Toggle the lever to compare the two paths.");
  const diagram = node("div", "cm-trolley-map");
  const routeFive = node("div", "cm-trolley-route", "🚋 ━━━ ● ● ● ● ●");
  const routeOne = node("div", "cm-trolley-route", "    ╰━━ ●");
  diagram.append(routeFive, routeOne);
  const output = message("");
  function update(switched: boolean) {
    routeFive.classList.toggle("is-route-active", !switched);
    routeOne.classList.toggle("is-route-active", switched);
    output.textContent = switched ? "The lever redirects the trolley toward one person." : "The trolley stays on the original route toward five people.";
  }
  el.append(diagram, buttons(action("Leave route", () => update(false)), action("Switch lever", () => update(true))), output);
  update(false);
  return el;
}

function populations() {
  const el = panel("Compare two worlds", "Illustrative groups, not literal population or happiness measurements.");
  const display = node("div", "cm-world-population");
  const output = message("");
  function update(large: boolean) {
    display.replaceChildren(...Array.from({length: large ? 40 : 12}, () => node("span", large ? "cm-world-person is-low" : "cm-world-person", "●")));
    output.textContent = large ? "More people, each with a life only just worth living." : "Fewer people, each with a very good life.";
  }
  el.append(display, buttons(action("Smaller, happier world", () => update(false)), action("Larger world", () => update(true))), output);
  update(false);
  return el;
}

export const scenarioLabs: Record<string, () => HTMLElement> = {
  "ed-week-start": calendar, "ed-early-late": punctuality, "ed-milk-order": breakfast,
  "ed-pineapple": pizza, "ed-paper": paper,
  "te-trolley": trolley, "te-populations": populations,
};
