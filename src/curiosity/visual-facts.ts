import { action, bars, node, panel, slider } from "./visual-ui";
import { stages, type Stage } from "./visual-lab";

interface Story { title: string; detail: string; steps: Stage[] }
const stories: Record<string, Story> = {
  "sf-banana-berry": { title: "Look inside the fruit", detail: "Switch between the two botanical structures.", steps: [
    {icon:"🍌",title:"Banana",detail:"Fleshy fruit from one flower with one ovary; the botanical berry rule fits."},
    {icon:"🍓",title:"Strawberry",detail:"It is an aggregate accessory fruit; the little structures on the surface are individual fruits."},
  ]},
  "sf-oxford-aztec": { title:"Travel through history",detail:"Compare the two origins.",steps:[
    {icon:"🏫",title:"Late 11th century",detail:"Teaching was already taking place at Oxford."},
    {icon:"🏛️",title:"Around 1325",detail:"The founding of the Aztec capital Tenochtitlan came later."},
  ]},
  "sf-glass-flow": {title:"Examine the pane",detail:"Explore how old window glass gets its shape.",steps:[
    {icon:"🪟",title:"Manufacture",detail:"Blown and spun panes could be uneven in thickness."},
    {icon:"📐",title:"Installation",detail:"A thicker edge could be placed at the bottom."},
    {icon:"⏳",title:"Centuries later",detail:"Glass is an amorphous solid; the uneven shape was already there."},
  ]},
  "sf-great-wall": {title:"Move the viewpoint",detail:"The scale of a structure changes dramatically with distance.",steps:[
    {icon:"🏯",title:"On Earth",detail:"The Wall is easy to recognize from the ground."},
    {icon:"🛰️",title:"Low orbit",detail:"Its narrow width and surrounding land colors make it difficult to distinguish without aid."},
    {icon:"🌕",title:"From the Moon",detail:"Earth is a bright disc; individual human structures are beyond unaided vision."},
  ]},
  "sf-honey": {title:"Open the conditions",detail:"See what helps honey last and what can change that.",steps:[
    {icon:"🍯",title:"Sealed",detail:"Low water and acidity inhibit microbial growth."},
    {icon:"💧",title:"Moisture enters",detail:"Absorbed water can allow fermentation."},
    {icon:"🫙",title:"Contamination",detail:"An ancient jar is not automatically safe if the contents were contaminated."},
  ]},
  "sf-octopus-hearts": {title:"Follow the circulation",detail:"Tap each route to see what the hearts do.",steps:[
    {icon:"♥",title:"Gill heart 1",detail:"One heart pumps blood through a gill."},
    {icon:"♥",title:"Gill heart 2",detail:"A second heart pumps blood through the other gill."},
    {icon:"♥",title:"Body heart",detail:"The third circulates blood around the body."},
  ]},
  "sf-alaska-ends": {title:"Cross the date meridian",detail:"Explore the geographic distinction.",steps:[
    {icon:"🧭",title:"180° meridian",detail:"East and west longitudes meet at the opposite side of the globe."},
    {icon:"🏝️",title:"Aleutian Islands",detail:"The chain extends across that meridian into both eastern and western hemispheres."},
    {icon:"🗺️",title:"Lower 48",detail:"Maine is the easternmost state in the contiguous United States."},
  ]},
  "sf-wombat-cubes": {title:"Compare the shapes",detail:"Explore why the cube is useful and how it forms.",steps:[
    {icon:"●",title:"Round",detail:"A round shape can roll away from where it is placed."},
    {icon:"◼",title:"Cube",detail:"The flat faces stack, useful for scent-marking."},
    {icon:"〰️",title:"Intestine",detail:"Regions with different stiffness shape the droppings."},
  ]},
  "sb-dancing-plague": {title:"Explore the historical record",detail:"Distinguish the reported event from its uncertain cause.",steps:[
    {icon:"🏘️",title:"Strasbourg, 1518",detail:"City records describe the unusual dancing outbreak."},
    {icon:"💃",title:"Days of dancing",detail:"People danced for extended periods; exhaustion followed."},
    {icon:"❓",title:"Cause",detail:"The exact cause remains debated."},
  ]},
  "sb-moth": {title:"Debug the machine",detail:"Reconstruct the incident that made the word literal.",steps:[
    {icon:"🖥️",title:"1947",detail:"A fault occurred in the Harvard Mark II computer."},
    {icon:"🦋",title:"Found it",detail:"A moth was found in the machine."},
    {icon:"📒",title:"The log",detail:"The insect was recorded in the logbook. The word bug was already used for faults."},
  ]},
  "sb-rat-laugh": {title:"Listen beyond human hearing",detail:"Explore the difference between behavior and interpretation.",steps:[
    {icon:"🐀",title:"Play",detail:"Researchers tickled rats and observed them return for more."},
    {icon:"〰️",title:"Ultrasonic chirps",detail:"They produced sounds outside normal human hearing."},
    {icon:"😄",title:"Interpretation",detail:"Calling the sounds laughter is an interpretation of the behavior."},
  ]},
  "sb-canary": {title:"Trace the name",detail:"Follow the name from animal to island to bird.",steps:[
    {icon:"🐕",title:"Dogs",detail:"The Roman name Canariae Insulae referred to dogs."},
    {icon:"🏝️",title:"Islands",detail:"The Canary Islands carried that name."},
    {icon:"🐦",title:"Birds",detail:"The birds were named after the islands."},
  ]},
  "sb-orange": {title:"Trace the word",detail:"Follow how this familiar name changed jobs.",steps:[
    {icon:"🍊",title:"Fruit name",detail:"English inherited the fruit name through older linguistic roots."},
    {icon:"🟠",title:"Color name",detail:"The word was later adopted for the orange color."},
  ]},
  "sb-kilogram": {title:"Change the definition",detail:"See why the reference changed.",steps:[
    {icon:"⚖️",title:"Before 2019",detail:"A platinum-iridium cylinder in France defined the kilogram."},
    {icon:"📏",title:"The copies",detail:"Physical reference copies could drift by micrograms."},
    {icon:"⚛️",title:"Since 2019",detail:"The kilogram is defined using Planck's constant."},
  ]},
  "sb-sahara": {title:"Change the landscape",detail:"Compare the Sahara in two climate periods.",steps:[
    {icon:"🌿",title:"African Humid Period",detail:"Between roughly 14,500 and 5,000 years ago, the region had lakes, rivers and grasslands."},
    {icon:"🏜️",title:"Today",detail:"Much of the region is now desert. Rock art preserves evidence of earlier wildlife."},
  ]},
  "sb-two-bombs": {title:"Follow the dates",detail:"A historical timeline of the two events and the survivor.",steps:[
    {icon:"📅",title:"6 August 1945",detail:"Yamaguchi was in Hiroshima when the atomic bomb was dropped."},
    {icon:"📅",title:"9 August 1945",detail:"He had returned to Nagasaki and survived the second bombing."},
    {icon:"🕊️",title:"After the war",detail:"Japan later recognized him as a survivor of both bombings. He died in 2010."},
  ]},
  "sb-moon-dust": {title:"From surface to cabin",detail:"The astronauts reported the smell after bringing dust inside.",steps:[
    {icon:"🌕",title:"On the Moon",detail:"Fine dust adhered to equipment and spacesuits."},
    {icon:"🚀",title:"Inside the lander",detail:"Astronauts reported gunpowder-like or metallic smells in the cabin."},
    {icon:"❓",title:"Chemistry",detail:"The exact chemical mechanism is not settled by their reports alone."},
  ]},
  "sb-zombie-ant": {title:"Follow the infection",detail:"A simplified sequence from infection to fungal growth.",steps:[
    {icon:"🐜",title:"Infection",detail:"The fungus infects an ant."},
    {icon:"🌿",title:"Behavior change",detail:"Climbing and biting behavior helps secure the ant to a twig or leaf."},
    {icon:"🍄",title:"Fungal growth",detail:"The fungus kills the ant and grows fruiting structures from its body."},
  ]},
  "sb-andromeda": {title:"Observe the galaxy",detail:"Explore sight and motion separately.",steps:[
    {icon:"🌌",title:"Naked eye",detail:"A faint smudge can be seen from dark sites."},
    {icon:"🔭",title:"With a telescope",detail:"Its apparent width on the sky is several times the Moon's."},
    {icon:"🌀",title:"Motion",detail:"Andromeda is approaching the Milky Way; a future interaction is expected."},
  ]},
  "sb-turtle-breath": {title:"Explore underwater breathing",detail:"Follow the oxygen route.",steps:[
    {icon:"🧊",title:"Below the surface",detail:"Ice makes access to the air difficult."},
    {icon:"🐢",title:"Water circulation",detail:"Some species can absorb dissolved oxygen through highly vascular cloacal tissue."},
    {icon:"💧",title:"Still needs oxygen",detail:"It is an alternative oxygen route, not an ability to survive without oxygen."},
  ]},
  "wi-black-hole": {title:"Compare black hole sizes",detail:"A qualitative thought experiment; distances are not to scale.",steps:[
    {icon:"🕳️",title:"Stellar mass",detail:"Tidal forces change sharply across the body, potentially tearing it apart before crossing."},
    {icon:"◉",title:"Supermassive",detail:"The change in gravity across a body can be much smaller at the horizon."},
    {icon:"🔒",title:"Beyond the horizon",detail:"In either case, the event horizon is a one-way boundary in the standard model."},
  ]},
  "wi-bees": {title:"Inspect the food basket",detail:"Choose the kind of food to see how losing honeybees may affect it.",steps:[
    {icon:"🍎",title:"Fruits and nuts",detail:"Many depend on insect pollination. Losing bees could reduce yields."},
    {icon:"🌾",title:"Staple grains",detail:"Wheat, rice and maize largely use wind or self-pollination."},
    {icon:"🌿",title:"Ecosystems",detail:"Pollination affects plants and the species that depend on them."},
  ]},
  "wi-magnetic": {title:"Toggle Earth's shield",detail:"A qualitative model of charged particles and magnetic protection.",steps:[
    {icon:"🧲🌍",title:"Field present",detail:"The magnetic field deflects many charged solar particles."},
    {icon:"☀️→🌍",title:"Field absent",detail:"Radiation exposure rises, compass navigation changes and auroras would be different."},
    {icon:"⏳",title:"Over long periods",detail:"Atmospheric erosion can occur, but the air does not simply vanish immediately."},
  ]},
  "wi-no-sleep": {title:"Explore sleep's roles",detail:"Prolonged total deprivation is dangerous. These are qualitative effects, not a schedule.",steps:[
    {icon:"🧠",title:"Attention",detail:"Sleep loss damages attention and cognition."},
    {icon:"💭",title:"Mood",detail:"Mood and emotional regulation are affected."},
    {icon:"🫀",title:"Body",detail:"Metabolism and basic body functions are affected; extreme total deprivation can be fatal."},
  ]},
  "wi-antibiotics": {title:"Explore the impact",detail:"Compare areas of medicine with different relationships to antibiotics.",steps:[
    {icon:"🦠",title:"Bacterial infections",detail:"Many infections become harder and more dangerous to treat."},
    {icon:"🏥",title:"Surgery and chemotherapy",detail:"Both depend in part on effective infection prevention and treatment."},
    {icon:"🤧",title:"Viral colds",detail:"Antibiotics are not treatments for the common viral cold."},
  ]},
  "wi-moon-gone": {title:"Switch the Moon",detail:"Compare the qualitative changes without treating this as a precise tide model.",steps:[
    {icon:"🌕🌊",title:"Moon present",detail:"Lunar gravity raises most of Earth's tides, and moonlight brightens many nights."},
    {icon:"🌑🌊",title:"Moon absent",detail:"Solar tides remain, but tides shrink and nights are darker."},
    {icon:"🌍",title:"Over long ages",detail:"The Moon helps stabilize Earth's axial tilt; its loss could affect long-term wobble."},
  ]},
};

function stageStory(id: string): HTMLElement | null {
  const story = stories[id];
  return story ? stages(story.title, story.detail, story.steps) : null;
}

function compareCleopatra() {
  return bars("Distance from Cleopatra's era", [
    {label:"Great Pyramid to Cleopatra",value:2500,display:"≈2,500 years"},
    {label:"Cleopatra to Moon landing",value:2000,display:"≈2,000 years"},
  ], "Approximate time differences.");
}

function treesStars() {
  return bars("Count the objects", [
    {label:"Earth's trees",value:3000,display:"≈3 trillion"},
    {label:"Milky Way stars",value:300,display:"Illustrative: 300 billion"},
  ], "The estimate for stars varies; this shows a few hundred billion for comparison.");
}

function saturn() {
  const el = panel("Density in an imaginary ocean", "The average density of Saturn is about 0.7 g/cm³. Change the surrounding liquid's density.");
  const tank = node("div", "cm-tank");
  const sphere = node("span", "cm-tank-sphere", "🪐");
  tank.append(sphere);
  const output = node("p", "cm-experiment-readout");
  output.setAttribute("aria-live", "polite");
  function update(tenths: number) {
    const density = tenths / 10;
    sphere.style.top = density > .7 ? "18%" : density === .7 ? "50%" : "76%";
    output.textContent = `${density.toFixed(1)} g/cm³ · ${density > .7 ? "Less dense object floats" : density === .7 ? "Equal densities" : "Denser object sinks"}`;
  }
  el.append(tank, slider("Liquid density (tenths of g/cm³)", 3, 15, 10, update), output);
  update(10);
  return el;
}

function eiffel() {
  const el = panel("Watch thermal expansion", "Move between two qualitative conditions. The height change is exaggerated in this drawing.");
  const scene = node("div", "cm-tower-scene");
  const tower = node("span", "cm-tower", "🗼");
  scene.append(tower);
  const output = node("p", "cm-experiment-readout");
  function update(hot: boolean) {
    tower.style.transform = `scaleY(${hot ? 1.13 : 1})`;
    output.textContent = hot ? "Hot day: the tower can be on the order of 15 cm taller." : "Cooler conditions: metal contracts again.";
  }
  el.append(scene, action("Cool day", () => update(false)), action("Hot day", () => update(true)), output);
  update(false);
  return el;
}

function spin() {
  const el = panel("Change your latitude", "A sudden stop is hypothetical. Estimate the initial relative speed if the surface stops while air keeps moving.");
  const output = node("p", "cm-experiment-readout");
  const meter = node("progress", "cm-progress");
  meter.max = 1670;
  meter.setAttribute("aria-label","Estimated relative speed");
  function update(latitude: number) {
    const speed = Math.round(1670 * Math.cos(latitude * Math.PI / 180));
    meter.value = speed;
    output.textContent = `${latitude}° latitude · ≈${speed.toLocaleString()} km/h initial speed`;
  }
  el.append(meter, slider("Latitude", 0, 90, 0, update), output);
  update(0);
  return el;
}

function jump() {
  const el = panel("Everyone jumps", "Illustrative motion, not to scale. Earth is vastly heavier than all of humanity.");
  const scene = node("div", "cm-jump-scene");
  const crowd = node("span", "cm-jump-crowd", "🧍 🧍 🧍 🧍 🧍");
  const earth = node("span", "cm-jump-earth", "🌍");
  scene.append(crowd, earth);
  const output = node("p", "cm-experiment-readout", "Everyone is on the ground.");
  let airborne = false;
  const toggle = action("Jump", () => {
    airborne = !airborne;
    scene.classList.toggle("is-airborne", airborne);
    toggle.textContent = airborne ? "Land" : "Jump";
    output.textContent = airborne ? "People move upward; Earth moves an imperceptible amount the other way." : "Landing reverses the movement. No lasting shift in Earth's orbit.";
  });
  el.append(scene, toggle, output);
  return el;
}

function ice() {
  const el = panel("Explore a sea-level estimate", "A simplified proportional model of the eventual contribution of melting land ice. It does not predict dates or local flooding.");
  const output = node("p", "cm-experiment-readout");
  const scene = node("div", "cm-flood-scene");
  const city = node("span", "cm-flood-city", "🏙️");
  const water = node("div", "cm-flood-water");
  scene.append(city, water);
  function update(percent: number) {
    water.style.height = `${15 + percent * .65}%`;
    output.textContent = `${percent}% of land ice · illustrative rise of ≈${(percent * .7).toFixed(1)} m`;
  }
  el.append(scene, slider("Land ice melted (%)", 0, 100, 0, update), output, node("p","cm-experiment-detail","Floating sea ice has very little direct effect on sea level when it melts."));
  update(0);
  return el;
}

function tilt() {
  const el = panel("Change Earth's tilt", "A simple illustration of how the tilt changes seasonal sunlight, not a climate forecast.");
  const scene = node("div", "cm-tilt-scene");
  scene.append(node("span", "cm-tilt-sun", "☀️"));
  const globe = node("span", "cm-tilt-globe", "🌍");
  scene.append(globe);
  const output = node("p", "cm-experiment-readout");
  function update(value: number) {
    globe.style.transform = `rotate(${value}deg)`;
    output.textContent = value === 0 ? "0° · seasonal differences in sun angle and day length largely disappear." : `${value}° · hemisphere exposure changes over an orbit.`;
  }
  el.append(scene, slider("Axial tilt (degrees)", 0, 24, 24, update), output);
  update(24);
  return el;
}

const custom: Record<string, () => HTMLElement> = {
  "sf-cleopatra": compareCleopatra,
  "sf-trees-stars": treesStars,
  "sf-saturn-float": saturn,
  "sf-short-war": () => bars("Compare time spans", [
    {label:"The conflict",value:38,display:"≈38 minutes"},
    {label:"One day",value:1440,display:"24 hours"},
    {label:"One week",value:10080,display:"7 days"},
  ], "Duration is shown proportionally, not a measure of the harm caused."),
  "sb-eiffel": eiffel,
  "sb-pacific-moon": () => bars("Width comparison", [
    {label:"Pacific Ocean",value:19000,display:"≈19,000 km"},
    {label:"Moon",value:3500,display:"≈3,500 km"},
  ], "Approximate widths."),
  "sb-chess-atoms": () => bars("The power of ten", [
    {label:"Chess game-tree estimate",value:120,display:"10¹²⁰"},
    {label:"Atoms in observable universe",value:80,display:"10⁸⁰"},
  ], "The bars compare base-10 exponents, not the raw quantities."),
  "wi-stop-spin": spin,
  "wi-everyone-jumps": jump,
  "wi-ice-melts": ice,
  "wi-no-tilt": tilt,
};

export function factExperiment(id: string): HTMLElement | null {
  return custom[id]?.() ?? stageStory(id);
}
