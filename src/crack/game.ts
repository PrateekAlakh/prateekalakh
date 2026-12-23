import { compareGuess, levels, normalize, score } from "./levels";

interface Progress {
  guesses: string[];
  hints: number;
  solved: boolean;
}

const key = "crack-code-v3";
const fresh = (): Progress[] => levels.map(() => ({ guesses: [], hints: 0, solved: false }));
function readProgress(): Progress[] {
  try {
    const stored = localStorage.getItem(key);
    const previous = stored === null ? JSON.parse(localStorage.getItem("crack-code-v2") ?? "null") : null;
    const original = stored === null && previous === null
      ? JSON.parse(localStorage.getItem("crack-code-v1") ?? "null")
      : null;
    let saved = fresh();
    if (stored !== null) {
      saved = JSON.parse(stored);
    } else if (Array.isArray(previous) && previous.length === levels.length) {
      saved = previous;
      saved[1] = fresh()[1];
    } else if (Array.isArray(original)) {
      saved[0] = original[0];
    }
    if (!Array.isArray(saved) || saved.length !== levels.length) return fresh();
    return levels.map((level, index) => {
      const entry = saved[index];
      const guesses = Array.isArray(entry?.guesses)
        ? entry.guesses.filter((guess: unknown): guess is string => typeof guess === "string" && guess.length <= 40 && normalize(guess) !== level.answer)
        : [];
      return { guesses, hints: Number.isInteger(entry?.hints) ? Math.max(0, Math.min(2, entry.hints)) : 0, solved: entry?.solved === true };
    });
  } catch {
    return fresh();
  }
}

let progress = readProgress();
const unlocked = () => {
  const next = progress.findIndex(entry => !entry.solved);
  return next === -1 ? levels.length - 1 : next;
};
let current = unlocked();
const element = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const input = element<HTMLInputElement>("crack-guess");
const form = element<HTMLFormElement>("crack-form");
const submit = element<HTMLButtonElement>("crack-submit");
const hint = element<HTMLButtonElement>("crack-hint");
const next = element<HTMLButtonElement>("crack-next");
const levelButtons = [...document.querySelectorAll<HTMLButtonElement>("[data-level]")];

function save() {
  try { localStorage.setItem(key, JSON.stringify(progress)); } catch { /* Keep playing without storage. */ }
}

function renderFeedback() {
  const guess = normalize(input.value);
  const length = levels[current].answer.length;
  element("crack-feedback").textContent = guess
    ? `${guess.length} / ${length} characters · ${guess.length === length ? "Ready to try" : guess.length < length ? "Too short" : "Too long"}`
    : `The code has ${length} characters. Case doesn't matter.`;
  submit.disabled = !guess;
}

function render() {
  const level = levels[current];
  const state = progress[current];
  const points = score(state.guesses.length, state.hints);
  const total = progress.reduce((sum, entry) => sum + (entry.solved ? score(entry.guesses.length, entry.hints) : 0), 0);
  element("crack-total").textContent = total.toLocaleString();
  levelButtons.forEach((button, index) => {
    button.disabled = index > unlocked();
    button.classList.toggle("solved", progress[index].solved);
    button.setAttribute("aria-pressed", String(index === current));
    button.setAttribute("aria-label", `Level ${index + 1}: ${levels[index].title}${progress[index].solved ? ", solved" : button.disabled ? ", locked" : ""}`);
  });
  element("crack-number").textContent = `Vault ${String(current + 1).padStart(2, "0")} / ${levels.length}`;
  element("crack-kind").textContent = level.kind;
  element("crack-title").textContent = level.title;
  element("crack-story").textContent = level.story;
  element("crack-clues").replaceChildren(...level.clues.map(clue => {
    const article = document.createElement("article");
    const label = document.createElement("h3");
    label.textContent = clue.label;
    const text = document.createElement("p");
    text.textContent = clue.text;
    if (clue.label.startsWith("Map")) text.classList.add("crack-grid-text");
    article.append(label, text);
    return article;
  }));
  element("crack-hints").replaceChildren(...level.hints.slice(0, state.hints).map((text, index) => {
    const paragraph = document.createElement("p");
    paragraph.textContent = `Hint ${index + 1}: ${text}`;
    return paragraph;
  }));
  hint.disabled = state.solved || state.hints === level.hints.length;
  hint.hidden = state.solved;
  hint.firstChild!.textContent = state.hints === level.hints.length ? "All hints revealed " : "Reveal hint ";
  element("crack-safe").classList.toggle("unlocked", state.solved);
  element("crack-status").textContent = state.solved ? "● UNLOCKED" : "● LOCKED";
  element("crack-potential").textContent = `${points} pts ${state.solved ? "earned" : "available"}`;
  element("crack-result").hidden = !state.solved;
  form.hidden = state.solved;
  element("crack-result-title").textContent = state.solved && progress.every(entry => entry.solved) ? "All ten vaults unlocked!" : "Vault unlocked!";
  element("crack-explanation").textContent = level.explanation;
  next.hidden = current === levels.length - 1;
  element("crack-attempt-count").textContent = String(state.guesses.length);
  element("crack-attempts").replaceChildren(...[...state.guesses].reverse().map(guess => {
    const item = document.createElement("li");
    const code = document.createElement("code");
    code.textContent = guess;
    const feedback = document.createElement("span");
    const { exact, misplaced } = compareGuess(guess, level.answer);
    feedback.textContent = `${exact} in place · ${misplaced} misplaced`;
    item.append(code, feedback);
    return item;
  }));
  renderFeedback();
}

function select(index: number) {
  current = index;
  input.value = "";
  render();
}

levelButtons.forEach((button, index) => button.addEventListener("click", () => select(index)));
input.addEventListener("input", renderFeedback);
hint.addEventListener("click", () => {
  if (progress[current].solved || progress[current].hints >= levels[current].hints.length) return;
  progress[current].hints++;
  save();
  render();
});
form.addEventListener("submit", event => {
  event.preventDefault();
  const guess = normalize(input.value);
  const state = progress[current];
  if (!guess || state.solved) return;
  if (guess === levels[current].answer) {
    state.solved = true;
    input.value = "";
    save();
    render();
    if (!next.hidden) next.focus();
    return;
  }
  if (!state.guesses.includes(guess)) state.guesses.push(guess);
  save();
  render();
  const { exact, misplaced } = compareGuess(guess, levels[current].answer);
  element("crack-feedback").textContent = `Still locked. ${exact} in place, ${misplaced} misplaced.`;
  input.select();
});
next.addEventListener("click", () => {
  if (current < levels.length - 1 && progress[current].solved) {
    select(current + 1);
    input.focus();
  }
});
element("crack-reset").addEventListener("click", () => {
  if (!window.confirm("Restart all ten vaults and clear your score?")) return;
  progress = fresh();
  save();
  select(0);
});
save();
render();
