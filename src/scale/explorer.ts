import { formatLength, formatNumber, measurable, nearestObject, objects, type ScaleObject } from "./catalog";
import { zoomLayout } from "./zoom";

function element<T extends HTMLElement>(id: string): T {
  return document.getElementById(id) as T;
}

export function mountScale() {
  const select = element<HTMLSelectElement>("scale-object");
  const slider = element<HTMLInputElement>("scale-zoom");
  const previous = element<HTMLButtonElement>("scale-prev");
  const next = element<HTMLButtonElement>("scale-next");
  const stage = element<HTMLElement>("scale-stage");
  const field = element<HTMLElement>("zoom-field");
  const model = element<HTMLElement>("electron-model");
  const reference = element<HTMLElement>("scale-reference");
  const lengthLabel = element<HTMLElement>("field-length");
  const tiles = new Map(
    Array.from(field.querySelectorAll<HTMLElement>("[data-object]")).map((tile) => [tile.dataset.object!, tile]),
  );
  const source = element<HTMLAnchorElement>("scale-source");
  const compareA = element<HTMLSelectElement>("compare-a");
  const compareB = element<HTMLSelectElement>("compare-b");
  const byId = new Map(objects.map((object) => [object.id, object]));
  let current = byId.get("human")!;
  const minimum = Number(slider.min);
  const maximum = Number(slider.max);
  const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  let exponent = Math.log10(current.meters!);
  let targetZoom = exponent;
  let animation = 0;

  function updateDetails(object: ScaleObject) {
    current = object;
    const index = objects.indexOf(object);
    select.value = object.id;
    element("scale-name").textContent = object.name;
    element("scale-category").textContent = object.group;
    element("scale-size").textContent = object.meters === null ? "No measured diameter" : `≈ ${formatLength(object.meters)}`;
    element("scale-dimension").textContent = object.meters === null ? "Pointlike in the Standard Model" : object.measurement;
    element("scale-fact").textContent = object.fact;
    element("scale-count").textContent = `${index + 1} / ${objects.length}`;
    source.hidden = !object.source;
    if (object.source) source.href = object.source;
    previous.disabled = index === 0;
    next.disabled = index === objects.length - 1;
    for (const button of document.querySelectorAll<HTMLButtonElement>("[data-group]")) {
      button.setAttribute("aria-pressed", String(button.dataset.group === object.group));
    }
  }

  function paintField() {
    const scale = zoomLayout(exponent, field.clientWidth, field.clientHeight);
    const unmeasured = current.meters === null;
    model.hidden = !unmeasured;
    reference.hidden = unmeasured;
    lengthLabel.textContent = unmeasured ? "Unmeasured" : formatLength(scale.referenceLength);
    reference.style.width = `${scale.referencePixels}px`;

    for (const object of scale.objects) {
      const tile = tiles.get(object.id)!;
      // Avoid allocating immense image boxes when an object is far outside the field.
      const visible = !unmeasured && object.size >= 0.75
        && object.size <= field.clientWidth * 12
        && object.x < field.clientWidth && object.x + object.width > 0;
      tile.hidden = !visible;
      if (!visible) continue;
      tile.style.width = `${object.width}px`;
      tile.style.height = `${object.height}px`;
      tile.classList.toggle("is-vertical", object.isVertical);
      const image = tile.querySelector<HTMLImageElement>("img")!;
      image.style.width = `${object.imageSize}px`;
      image.style.height = `${object.imageSize}px`;
      image.style.left = `${object.imageLeft}px`;
      image.style.top = `${object.imageTop}px`;
      const baseline = field.clientHeight - 56;
      const group = byId.get(object.id)!.group;
      const floats = group === "Space" || group === "Cosmos" || group === "Particles"
        || group === "Atoms & molecules" || group === "Microscopic life" || object.id === "whale";
      const top = floats ? baseline * 0.52 - object.height / 2 : baseline - object.height;
      tile.style.top = `${top}px`;
      tile.style.bottom = "auto";
      tile.style.transform = `translateX(${object.x}px)`;
      const measure = tile.querySelector<HTMLElement>(".object-measure")!;
      measure.style.top = object.isVertical ? "0" : `${baseline - top}px`;
      measure.style.bottom = "auto";
      const label = tile.querySelector<HTMLElement>(".object-label")!;
      const visibleLeft = Math.max(0, object.x);
      const visibleRight = Math.min(field.clientWidth, object.x + object.width);
      const center = (visibleLeft + visibleRight) / 2;
      label.style.top = `${baseline - top + 4}px`;
      label.style.left = `${Math.max(45, Math.min(field.clientWidth - 45, center)) - object.x}px`;
      label.hidden = object.size < 48 || visibleRight - visibleLeft < 25;
    }

    element("scale-exponent").textContent = unmeasured ? "Unmeasured" : `10^${exponent.toFixed(1)} m`;
    slider.setAttribute("aria-valuetext", unmeasured ? "Electron, no measured diameter" : `Scale ${formatLength(scale.referenceLength)}; nearest object ${current.name}`);
  }

  function renderZoom() {
    const closest = nearestObject(exponent);
    if (closest !== current) updateDetails(closest);
    paintField();
  }

  function animateZoom() {
    const distance = targetZoom - exponent;
    if (Math.abs(distance) < 0.002 || reducedMotion) {
      exponent = targetZoom;
      animation = 0;
      renderZoom();
      return;
    }
    exponent += distance * 0.22;
    renderZoom();
    animation = requestAnimationFrame(animateZoom);
  }

  function setZoom(value: number, smooth: boolean) {
    targetZoom = Math.min(maximum, Math.max(minimum, value));
    slider.value = String(targetZoom);
    if (animation) cancelAnimationFrame(animation);
    animation = 0;
    if (!smooth || reducedMotion) {
      exponent = targetZoom;
      renderZoom();
    } else {
      animation = requestAnimationFrame(animateZoom);
    }
  }

  function show(object: ScaleObject) {
    if (animation) cancelAnimationFrame(animation);
    animation = 0;
    exponent = Math.log10(object.meters ?? measurable[0].meters);
    targetZoom = exponent;
    slider.value = String(exponent);
    updateDetails(object);
    paintField();
  }

  function step(direction: number) {
    const index = objects.indexOf(current) + direction;
    if (objects[index]) show(objects[index]);
  }

  select.addEventListener("change", () => show(byId.get(select.value)!));
  slider.addEventListener("input", () => setZoom(Number(slider.value), false));
  previous.addEventListener("click", () => step(-1));
  next.addEventListener("click", () => step(1));
  element("scale-reset").addEventListener("click", () => show(byId.get("human")!));

  stage.addEventListener("keydown", (event) => {
    if (event.target !== stage) return;
    if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
      event.preventDefault();
      const direction = event.key === "ArrowLeft" ? -1 : 1;
      if (current.meters === null && direction < 0) return;
      if (direction < 0 && targetZoom <= minimum) show(objects[0]);
      else setZoom(targetZoom + direction * 0.18, true);
    }
  });

  stage.addEventListener("wheel", (event) => {
    if (event.ctrlKey || event.metaKey || !event.deltaY) return;
    const direction = Math.sign(event.deltaY);
    if (current.meters === null && direction < 0) return;
    if (direction > 0 && targetZoom >= maximum) return;
    event.preventDefault();
    if (direction < 0 && targetZoom <= minimum) {
      show(objects[0]);
      return;
    }
    const delta = event.deltaY * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? 120 : 1);
    setZoom(targetZoom + Math.max(-1.2, Math.min(1.2, delta * 0.0035)), true);
  }, { passive: false });

  new ResizeObserver(paintField).observe(field);

  document.querySelectorAll<HTMLButtonElement>("[data-group]").forEach((button) => {
    button.addEventListener("click", () => {
      const object = objects.find((item) => item.group === button.dataset.group);
      if (object) show(object);
    });
  });

  function updateComparison() {
    const a = byId.get(compareA.value)!;
    const b = byId.get(compareB.value)!;
    for (const [side, object] of [["a", a], ["b", b]] as const) {
      element<HTMLImageElement>(`compare-image-${side}`).src = `/scale/${object.id}.webp`;
      element(`compare-size-${side}`).textContent = object.meters === null ? "No measured diameter" : `≈ ${formatLength(object.meters)}`;
      element(`bar-name-${side}`).textContent = object.name;
    }
    const ratioLabel = element("compare-ratio");
    const perspective = element("compare-perspective");
    const bars = element("compare-bars");
    if (a.meters === null || b.meters === null) {
      ratioLabel.textContent = "A size ratio cannot be calculated.";
      perspective.textContent = "The electron has no measured physical diameter. Choose two measured objects to compare them.";
      bars.hidden = true;
      return;
    }
    bars.hidden = false;
    const max = Math.max(a.meters, b.meters);
    const larger = a.meters >= b.meters ? a : b;
    const smaller = larger === a ? b : a;
    const ratio = max / Math.min(a.meters, b.meters);
    ratioLabel.textContent = ratio === 1
      ? "These measurements are equal."
      : `${larger.name} is about ${formatNumber(ratio)}× the measured length of ${smaller.name}.`;
    perspective.textContent = `If ${a.name} were the size of a tennis ball, ${b.name.replace(/^The /, "the ")} would measure about ${formatLength(0.067 * b.meters / a.meters)}.`;
    element("bar-a").style.width = `${100 * a.meters / max}%`;
    element("bar-b").style.width = `${100 * b.meters / max}%`;
  }

  compareA.addEventListener("change", updateComparison);
  compareB.addEventListener("change", updateComparison);
  element("compare-current").addEventListener("click", () => {
    compareA.value = current.id;
    updateComparison();
  });
  element("compare-swap").addEventListener("click", () => {
    [compareA.value, compareB.value] = [compareB.value, compareA.value];
    updateComparison();
  });
  document.querySelectorAll<HTMLButtonElement>("[data-compare]").forEach((button) => {
    button.addEventListener("click", () => {
      const [a, b] = button.dataset.compare!.split(",");
      compareA.value = a;
      compareB.value = b;
      updateComparison();
    });
  });

  show(current);
  updateComparison();
}
