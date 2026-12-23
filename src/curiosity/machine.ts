import {
  answerResult,
  emptyProgress,
  factualScore,
  isObjective,
  inCategory,
  orderChoices,
  parseProgress,
  pickQuestion,
  recordAnswer,
  serializeProgress,
  STORAGE_KEY,
  toggleBookmark,
  withCategory,
} from "./engine";
import { questions } from "./questions";
import { achievements, categories, type CategoryId, type Progress, type Question } from "./types";
import { answerExperiment, choiceImage, tourIds, isTourQuestion, questionExperiment } from "./visuals";
import { choiceScene } from "./visual-catalog";

function node<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

function button(text: string, className: string, run: () => void) {
  const el = node("button", className, text);
  el.type = "button";
  el.addEventListener("click", run);
  return el;
}

function loadProgress(): Progress {
  try { return parseProgress(localStorage.getItem(STORAGE_KEY), questions); }
  catch { return emptyProgress(); }
}

function saveProgress(progress: Progress): void {
  try { localStorage.setItem(STORAGE_KEY, serializeProgress(progress)); }
  catch { /* The machine still works for this visit. */ }
}

function categoryLabel(id: CategoryId): string {
  return categories.find(category => category.id === id)?.label ?? id;
}

export function startCuriosity(root: HTMLElement): void {
  let progress = loadProgress();
  const requested = questions.find(question => question.id === window.location.hash.slice(1));
  if (requested && !inCategory(requested, progress.category)) progress = withCategory(progress, "all");
  const interactiveQuestions = tourIds.map(id => questions.find(question => question.id === id)!);
  let interactive = false;
  let current = requested ?? nextQuestion();
  let choices = current ? orderChoices(current, Math.random) : [];
  let currentExperiment: HTMLElement | null = current ? questionExperiment(current) : null;
  let revealExperiment: HTMLElement | null = null;
  let previewChoice: string | null = null;

  const live = node("p", "cm-live");
  live.setAttribute("aria-live", "polite");
  const filters = node("div", "cm-filters");
  filters.setAttribute("role", "group");
  filters.setAttribute("aria-label", "Categories");

  const layout = node("div", "cm-layout");
  const card = node("article", "cm-card");
  card.tabIndex = -1;
  const sidebar = node("aside", "cm-sidebar");
  const meta = node("div", "cm-meta");
  const browse = node("details", "cm-history cm-browse");
  const trail = node("details", "cm-history");
  const savedTrail = node("details", "cm-history");
  const marks = node("details", "cm-marks");
  browse.innerHTML = '<summary>Browse questions</summary><div class="cm-history-list"></div>';
  trail.innerHTML = '<summary>Discoveries</summary><div class="cm-history-list"></div>';
  savedTrail.innerHTML = '<summary>Bookmarks</summary><div class="cm-history-list"></div>';
  marks.innerHTML = '<summary>Achievements</summary><ul></ul>';
  sidebar.append(meta, browse, trail, savedTrail, marks);
  layout.append(card, sidebar);
  root.append(live, filters, layout);

  const resetDialog = node("dialog", "cm-dialog");
  resetDialog.innerHTML = `
    <form method="dialog">
      <h2>Clear this trail?</h2>
      <p>This removes discovered questions, bookmarks, and achievements stored in this browser.</p>
      <div class="cm-dialog-actions">
        <button class="cm-primary" value="keep" type="submit">Keep them</button>
        <button class="cm-secondary" value="clear" type="submit">Clear</button>
      </div>
    </form>
  `;
  root.append(resetDialog);

  function say(text: string) { live.textContent = text; }

  function pool(): Question[] {
    return interactive ? interactiveQuestions : questions.filter(question => inCategory(question, progress.category));
  }

  function nextQuestion(previousId?: string): Question | undefined {
    if (!interactive) return pickQuestion(questions, progress, Math.random, previousId);
    const previous = interactiveQuestions.findIndex(question => question.id === previousId);
    const ordered = [...interactiveQuestions.slice(previous + 1), ...interactiveQuestions.slice(0, previous + 1)];
    return ordered.find(question => question.id !== previousId && !progress.discovered.includes(question.id))
      ?? ordered.find(question => question.id !== previousId);
  }

  function scrollToCard() {
    const bounds = card.getBoundingClientRect();
    const header = document.querySelector(".site-header")?.getBoundingClientRect().bottom ?? 0;
    card.focus({ preventScroll: true });
    if (bounds.top < header + 8 || bounds.top > window.innerHeight - 160) {
      card.scrollIntoView({ block: "start", behavior: "instant" });
    }
  }

  function show(question: Question) {
    current = question;
    previewChoice = null;
    choices = orderChoices(question, Math.random);
    currentExperiment = questionExperiment(question);
    revealExperiment = null;
    const url = new URL(window.location.href);
    url.hash = question.id;
    window.history.replaceState(null, "", url);
    render();
    scrollToCard();
  }

  function selectMode(id: CategoryId | "all" | "interactive") {
    interactive = id === "interactive";
    progress = withCategory(progress, interactive ? "all" : id as CategoryId | "all");
    saveProgress(progress);
    const next = interactive ? nextQuestion() : nextQuestion(current?.id);
    if (next) show(next);
    else render();
  }

  function renderFilters() {
    filters.replaceChildren();
    const options: Array<{ id: CategoryId | "all" | "interactive"; label: string }> = [
      { id: "all", label: "All questions · 105" }, { id: "interactive", label: "Quick tour · 10" }, ...categories,
    ];
    for (const option of options) {
      const chip = button(option.label, "cm-chip", () => selectMode(option.id));
      chip.setAttribute("aria-pressed", String(interactive ? option.id === "interactive" : option.id === progress.category));
      filters.append(chip);
    }
  }

  function renderCard() {
    card.replaceChildren();
    if (!current) {
      card.append(node("p", "", "Nothing in this category yet."));
      return;
    }
    const question = current;
    const answer = progress.answers[question.id];
    const top = node("div", "cm-card-top");
    const tags = node("div", "cm-tags");
    tags.append(node("span", "cm-category", categoryLabel(question.category)));
    tags.append(node("span", "cm-kind", question.type === "subjective" ? "Your choice" : question.type === "logic" ? "Logic puzzle" : "Fact check"));
    const bookmark = button("", "cm-bookmark", () => {
      progress = toggleBookmark(progress, question.id, questions);
      saveProgress(progress);
      updateBookmark();
      renderMeta();
      say(progress.bookmarks.includes(question.id) ? "Bookmarked." : "Bookmark removed.");
    });
    function updateBookmark() {
      const saved = progress.bookmarks.includes(question.id);
      bookmark.textContent = saved ? "★ Saved" : "☆ Save";
      bookmark.setAttribute("aria-pressed", String(saved));
      bookmark.setAttribute("aria-label", saved ? "Remove bookmark" : "Bookmark question");
    }
    updateBookmark();
    const tools = node("div", "cm-card-tools");
    if (interactive) {
      const position = interactiveQuestions.findIndex(item => item.id === question.id) + 1;
      tools.append(node("span", "cm-card-count", `${position} / ${interactiveQuestions.length}`));
    }
    tools.append(bookmark);
    top.append(tags, tools);
    const title = node("h2", "cm-question", question.prompt);
    card.append(top, title);
    if (currentExperiment) card.append(currentExperiment);

    const subjective = question.type === "subjective";
    const preview = node("section", "cm-scenario-preview");
    const previewTitle = node("h3", "", "Explore a possibility");
    const previewText = node("p", "", "Select any option to see how that choice might play out.");
    preview.append(previewTitle, previewText);
    preview.setAttribute("aria-live", "polite");
    const confirm = button(question.category === "everyday-debates" ? "Cast my vote" : "Confirm choice", "cm-primary", () => {
      if (previewChoice) choose(previewChoice);
    });
    confirm.disabled = !previewChoice;
    const group = node("div", "cm-choices");
    group.setAttribute("role", "group");
    group.setAttribute("aria-label", "Answers");
    if (choices.some(choice => choiceImage(question, choice.id))) group.classList.add("cm-illustrated");
    else if (choices.every(choice => choice.label.length <= 70)) group.classList.add("cm-scene-grid");
    if (subjective) group.classList.add("cm-subjective");
    const options: HTMLButtonElement[] = [];
    function previewOption(choiceId: string) {
      previewChoice = choiceId;
      const selected = question.choices.find(choice => choice.id === choiceId);
      if (!selected) return;
      previewTitle.textContent = selected.label;
      previewText.textContent = choiceScene(question, selected)?.[1] ?? selected.label;
      options.forEach((option, index) => {
        const active = choices[index].id === choiceId;
        option.classList.toggle("is-preview", active);
        option.setAttribute("aria-pressed", String(active));
      });
      confirm.disabled = false;
    }
    for (const [index, choice] of choices.entries()) {
      const option = button("", "cm-choice", () => {
        if (subjective) previewOption(choice.id);
        else choose(choice.id);
      });
      options.push(option);
      const image = choiceImage(question, choice.id);
      if (image) {
        const art = node("img", "cm-choice-art");
        art.src = image;
        art.alt = "";
        art.width = 600;
        art.height = 800;
        option.append(art);
      } else {
        const scene = choiceScene(question, choice);
        if (scene) {
          option.classList.add("cm-symbolic");
          const art = node("span", "cm-choice-symbol", scene[0]);
          art.setAttribute("aria-hidden", "true");
          art.dataset.palette = String(question.choices.findIndex(item => item.id === choice.id));
          option.append(art);
        }
      }
      if (subjective && !answer) option.setAttribute("aria-pressed", "false");
      const label = node("span", "cm-choice-label");
      label.append(node("span", "cm-letter", String.fromCharCode(65 + index)), node("span", "cm-choice-text", choice.label));
      if (answer) {
        const selected = answer.choiceId === choice.id;
        const correct = isObjective(question) && question.correctChoiceId === choice.id;
        if (correct) {
          option.classList.add("is-correct");
          label.append(node("span", "cm-choice-state", selected ? "✓ Correct" : "✓ Answer"));
        } else if (selected) {
          option.classList.add(isObjective(question) ? "is-miss" : "is-selected");
          label.append(node("span", "cm-choice-state", isObjective(question) ? "Your guess" : "Your choice"));
        }
        option.disabled = true;
      }
      option.append(label);
      group.append(option);
    }
    card.append(group);
    if (subjective && !answer) {
      card.append(preview);
      if (previewChoice) previewOption(previewChoice);
    }

    if (answer) {
      const reveal = node("section", "cm-reveal");
      reveal.tabIndex = -1;
      reveal.setAttribute("aria-label", "Answer explanation");
      const headline = answer.correct === null ? "Interesting choice." : answer.correct ? "You got it!" : "Surprise!";
      reveal.append(node("h3", "cm-reveal-title", headline));
      reveal.classList.add(answer.correct === true ? "is-correct" : answer.correct === false ? "is-miss" : "is-subjective");
      reveal.append(node("p", "cm-explanation", question.explanation));
      if (!revealExperiment) revealExperiment = answerExperiment(question, answer.choiceId);
      if (revealExperiment) reveal.append(revealExperiment);
      if (question.followUp) reveal.append(node("p", "cm-followup", question.followUp));
      if (question.sources?.length) {
        const sources = node("p", "cm-sources", "Further reading: ");
        question.sources.forEach((source, index) => {
          if (index) sources.append(" · ");
          const link = node("a", "", source.title);
          link.href = source.url;
          link.target = "_blank";
          link.rel = "noreferrer";
          sources.append(link);
        });
        reveal.append(sources);
      }
      card.append(reveal);
    }

    const actions = node("div", "cm-actions");
    const again = button(answer ? "Next question →" : "Skip question →", answer ? "cm-primary" : "cm-secondary", () => {
      const next = nextQuestion(question.id);
      if (next) show(next);
    });
    actions.append(node("span", "cm-action-note", answer ? "There's always more to discover." : subjective ? "Explore the options, then record your choice." : "Pick the answer you think is right."));
    if (subjective && !answer) actions.append(confirm);
    actions.append(again);
    card.append(actions);
  }

  function renderHistory(details: HTMLElement, ids: string[], empty: string) {
    const list = details.querySelector<HTMLElement>(".cm-history-list")!;
    list.replaceChildren();
    if (ids.length === 0) list.append(node("p", "cm-empty", empty));
    for (const id of [...ids].reverse()) {
      const question = questions.find(item => item.id === id);
      if (!question) continue;
      const item = button(question.prompt, "cm-history-link", () => {
        if (interactive && !isTourQuestion(question.id)) interactive = false;
        if (!inCategory(question, progress.category)) {
          progress = withCategory(progress, "all");
          saveProgress(progress);
        }
        show(question);
      });
      list.append(item);
    }
  }

  function renderMeta() {
    const selectedPool = pool();
    const discovered = selectedPool.filter(question => progress.discovered.includes(question.id)).length;
    const score = factualScore(progress);
    meta.replaceChildren();
    const heading = node("h2", "", interactive ? "Quick tour" : progress.category === "all" ? "Your discoveries" : categoryLabel(progress.category));
    const numbers = node("div", "cm-progress-number");
    numbers.append(node("strong", "", String(discovered)), node("span", "", ` / ${selectedPool.length}`));
    const meter = node("progress", "cm-progress");
    meter.max = selectedPool.length || 1;
    meter.value = discovered;
    meter.setAttribute("aria-label", "Questions discovered in this selection");
    meta.append(heading, numbers, meter);
    if (interactive) {
      const steps = node("div", "cm-steps");
      steps.setAttribute("aria-label", "Tour question selection");
      interactiveQuestions.forEach((question, index) => {
        const step = button(String(index + 1), "cm-step", () => show(question));
        step.setAttribute("aria-label", `Tour question ${index + 1}${progress.discovered.includes(question.id) ? ", discovered" : ""}`);
        step.setAttribute("aria-pressed", String(current?.id === question.id));
        step.classList.toggle("is-done", progress.discovered.includes(question.id));
        steps.append(step);
      });
      meta.append(steps);
    }
    const stats = node("div", "cm-stats");
    for (const [label, value] of [
      ["Total discovered", `${progress.discovered.length}/${questions.length}`],
      ["Correct answers", `${score.correct}/${score.answered}`],
      ["Achievements", `${progress.achievements.length}/${achievements.length}`],
    ]) {
      const row = node("div", "cm-stat-row");
      row.append(node("span", "", label), node("strong", "", value));
      stats.append(row);
    }
    meta.append(stats, button("Clear my trail", "cm-text", () => resetDialog.showModal()));

    browse.querySelector("summary")!.textContent = `Browse questions · ${selectedPool.length}`;
    const browseList = browse.querySelector<HTMLElement>(".cm-history-list")!;
    browseList.replaceChildren();
    selectedPool.forEach(question => {
      const label = progress.discovered.includes(question.id) ? `✓ ${question.prompt}` : question.prompt;
      const item = button(label, "cm-history-link", () => show(question));
      if (question.id === current?.id) item.setAttribute("aria-current", "true");
      browseList.append(item);
    });

    trail.querySelector("summary")!.textContent = `Discoveries · ${progress.discovered.length}`;
    savedTrail.querySelector("summary")!.textContent = `Bookmarks · ${progress.bookmarks.length}`;
    marks.querySelector("summary")!.textContent = `Achievements · ${progress.achievements.length}`;
    renderHistory(trail, progress.discovered, "Questions you answer will appear here.");
    renderHistory(savedTrail, progress.bookmarks, "Save a question to revisit it later.");
    const list = marks.querySelector("ul")!;
    list.replaceChildren();
    for (const achievement of achievements) {
      const earned = progress.achievements.includes(achievement.id);
      const item = node("li", earned ? "is-earned" : "is-waiting");
      item.append(node("strong", "", `${earned ? "✓ " : "○ "}${achievement.title}`), node("span", "", achievement.detail));
      list.append(item);
    }
  }

  function render() {
    renderFilters();
    renderCard();
    renderMeta();
  }

  function choose(choiceId: string) {
    if (!current || progress.answers[current.id]) return;
    const before = new Set(progress.achievements);
    progress = recordAnswer(progress, current, choiceId, questions);
    saveProgress(progress);
    const result = answerResult(current, choiceId);
    const fresh = achievements.filter(item => progress.achievements.includes(item.id) && !before.has(item.id));
    const message = result === null ? "Choice recorded." : result ? "Correct!" : "Here's the answer.";
    say(fresh.length ? `${message} Unlocked: ${fresh.map(item => item.title).join(", ")}.` : message);
    renderCard();
    renderMeta();
    const reveal = card.querySelector<HTMLElement>(".cm-reveal");
    if (reveal) {
      if (fresh.length) reveal.append(node("p", "cm-unlocked", `✦ ${fresh.map(item => item.title).join(" · ")} unlocked`));
      reveal.focus({ preventScroll: true });
      reveal.scrollIntoView({ block: "nearest", behavior: "instant" });
    }
  }

  resetDialog.addEventListener("close", () => {
    if (resetDialog.returnValue !== "clear") return;
    progress = emptyProgress();
    interactive = false;
    saveProgress(progress);
    const next = nextQuestion();
    say("Trail cleared.");
    if (next) show(next);
  });

  render();
}
