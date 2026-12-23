export function node<K extends keyof HTMLElementTagNameMap>(tag: K, className = "", text = "") {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text) el.textContent = text;
  return el;
}

export function panel(title: string, detail?: string) {
  const el = node("section", "cm-experiment");
  el.append(node("h3", "", title));
  if (detail) el.append(node("p", "cm-experiment-detail", detail));
  return el;
}

export function action(text: string, run: () => void) {
  const button = node("button", "cm-mini-button", text);
  button.type = "button";
  button.addEventListener("click", run);
  return button;
}

export function slider(label: string, min: number, max: number, initial: number, update: (value: number) => void) {
  const field = node("label", "cm-slider");
  const labelText = node("span", "cm-slider-label", label);
  const input = node("input");
  input.type = "range";
  input.min = String(min);
  input.max = String(max);
  input.value = String(initial);
  input.addEventListener("input", () => update(Number(input.value)));
  field.append(labelText, input);
  return field;
}

export function bars(title: string, rows: { label: string; value: number; display: string }[], detail: string) {
  const el = panel(title, detail);
  const max = Math.max(...rows.map(row => row.value));
  for (const row of rows) {
    const line = node("div", "cm-bar-row");
    const label = node("div", "cm-bar-label");
    label.append(node("span", "", row.label), node("strong", "", row.display));
    const track = node("div", "cm-bar-track");
    const fill = node("span", "cm-bar-fill");
    fill.style.width = `${row.value / max * 100}%`;
    track.append(fill);
    line.append(label, track);
    el.append(line);
  }
  return el;
}

