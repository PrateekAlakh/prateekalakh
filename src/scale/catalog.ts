export interface ScaleObject {
  id: string;
  name: string;
  group: string;
  meters: number | null;
  measurement: string;
  fact: string;
  source?: string;
}

const nist = "https://physics.nist.gov/cuu/pdf/RevModPhys.97.025002.pdf";
const biology = "https://bionumbers.hms.harvard.edu/Includes/KeyNumbersLinks.pdf";
const micro = "https://www.exploratorium.edu/snacks/life-size";
const planets = "https://nssdc.gsfc.nasa.gov/planetary/factsheet/";
const lightYear = 9.4607e15;

export const objects: ScaleObject[] = [
  { id: "electron", name: "Electron", group: "Particles", meters: null, measurement: "No measured diameter", fact: "In the Standard Model, an electron is a pointlike elementary particle. Its symbol here is an illustration, not a measurable physical sphere.", source: "https://home.web.cern.ch/science/physics/standard-model" },
  { id: "proton", name: "Proton", group: "Particles", meters: 1.68e-15, measurement: "Twice its rms charge radius", fact: "A proton contains quarks and gluons. Its charge radius describes how its electric charge is distributed.", source: nist },
  { id: "hydrogen", name: "Hydrogen atom", group: "Atoms & molecules", meters: 1.058e-10, measurement: "Twice the Bohr radius", fact: "A hydrogen atom is one proton and one electron. Its electron cloud has no sharp outer boundary.", source: nist },
  { id: "water", name: "Water molecule", group: "Atoms & molecules", meters: 3e-10, measurement: "Approximate diameter", fact: "Two hydrogen atoms and one oxygen atom make a molecule of water.", source: biology },
  { id: "dna", name: "DNA double helix", group: "Atoms & molecules", meters: 2e-9, measurement: "Width of the helix", fact: "The double helix is about two nanometres wide. Its length depends on the amount of genetic information it contains.", source: biology },
  { id: "virus", name: "A small virus", group: "Microscopic life", meters: 1e-7, measurement: "Representative diameter", fact: "Viruses vary enormously in size. A typical small virus is much smaller than a bacterium.", source: micro },
  { id: "tiny-cell", name: "Ultramicrobacterium", group: "Microscopic life", meters: 2e-7, measurement: "Smallest observed cell diameter range", fact: "Some extremely small bacterial cells measure about 0.2–0.3 micrometres across.", source: "https://bionumbers.hms.harvard.edu/bionumber.aspx?id=110072&s=n&v=1" },
  { id: "ecoli", name: "E. coli", group: "Microscopic life", meters: 2e-6, measurement: "Typical cell length", fact: "A single rod-shaped E. coli bacterium is only a few micrometres long.", source: biology },
  { id: "blood", name: "Red blood cell", group: "Microscopic life", meters: 7.5e-6, measurement: "Typical diameter", fact: "Its biconcave shape helps increase surface area for exchanging gases.", source: "https://nano.montana.edu/size-scale-page-after-game.html" },
  { id: "hair", name: "Human hair", group: "Microscopic life", meters: 7e-5, measurement: "Representative strand thickness", fact: "Hair varies in thickness from person to person. Compare its width with a red blood cell." },
  { id: "paramecium", name: "Paramecium", group: "Microscopic life", meters: 2e-4, measurement: "Representative cell length", fact: "This single-celled organism swims using hundreds of tiny hair-like cilia." },
  { id: "ant", name: "Ant", group: "Everyday life", meters: 0.005, measurement: "Representative body length", fact: "Ants vary widely in size. A small worker ant is only a few millimetres long.", source: micro },
  { id: "valonia", name: "Bubble algae", group: "Everyday life", meters: 0.051, measurement: "Large cell diameter", fact: "Valonia ventricosa can grow into a green sphere visible to the naked eye, even though it is just one cell.", source: "https://www.guinnessworldrecords.com/world-records/779643-largest-single-celled-organism" },
  { id: "tennis", name: "Tennis ball", group: "Everyday life", meters: 0.067, measurement: "Representative diameter", fact: "A familiar object to use as a reference when shrinking much bigger things." },
  { id: "egg", name: "Ostrich egg", group: "Everyday life", meters: 0.15, measurement: "Typical overall length", fact: "An ostrich egg is a useful example of the size an egg can reach. This measurement includes the shell and other structures." },
  { id: "caulerpa", name: "Caulerpa seaweed", group: "Everyday life", meters: 1, measurement: "Example length of one giant cell", fact: "This marine alga can exceed a metre in length while remaining a single cell with many nuclei.", source: "https://www.nature.com/articles/s41467-023-41813-6" },
  { id: "human", name: "Human", group: "Everyday life", meters: 1.7, measurement: "Representative adult height", fact: "The human scale is our everyday reference for understanding everything else." },
  { id: "whale", name: "Blue whale", group: "Everyday life", meters: 30, measurement: "Large adult length", fact: "A blue whale can grow to roughly the length of a basketball court.", source: "https://www.fisheries.noaa.gov/national/outreach-and-education/fun-facts-about-wonderful-whales" },
  { id: "rocket", name: "Large launch rocket", group: "Built world", meters: 100, measurement: "Illustrative rocket height", fact: "A hundred-metre rocket is taller than many city buildings." },
  { id: "bennu", name: "Asteroid Bennu", group: "Space", meters: 500, measurement: "Approximate equatorial width", fact: "Bennu is a rubble-pile asteroid about half a kilometre across.", source: "https://science.nasa.gov/solar-system/asteroids/101955-bennu/facts/" },
  { id: "burj", name: "Burj Khalifa", group: "Built world", meters: 828, measurement: "Architectural height", fact: "The tower in Dubai reaches 828 metres from the ground to its architectural top.", source: "https://www.burjkhalifa.ae/en/assets/FACT-SHEET.pdf" },
  { id: "everest", name: "Mount Everest", group: "Earth", meters: 8849, measurement: "Elevation above sea level", fact: "Its height here is measured from sea level, rather than from the mountain's base." },
  { id: "neutron", name: "Neutron star", group: "Space", meters: 2e4, measurement: "Typical diameter", fact: "A neutron star can contain more mass than the Sun in a sphere about the width of a city.", source: "https://science.nasa.gov/universe/glossary/" },
  { id: "moon", name: "The Moon", group: "Space", meters: 3.475e6, measurement: "Diameter", fact: "Our Moon is about one quarter as wide as Earth.", source: planets },
  { id: "mars", name: "Mars", group: "Space", meters: 6.792e6, measurement: "Equatorial diameter", fact: "Mars is only a little more than half Earth's diameter.", source: planets },
  { id: "earth", name: "Earth", group: "Space", meters: 1.2756e7, measurement: "Equatorial diameter", fact: "If Earth were shrunk to the diameter of a tennis ball, the Sun would be about seven metres across.", source: planets },
  { id: "jupiter", name: "Jupiter", group: "Space", meters: 1.42984e8, measurement: "Approximate equatorial diameter", fact: "About eleven Earth diameters span Jupiter.", source: planets },
  { id: "sun", name: "The Sun", group: "Space", meters: 1.391e9, measurement: "Approximate diameter", fact: "The Sun is about 109 times as wide as Earth.", source: "https://science.nasa.gov/resource/solar-system-sizes/" },
  { id: "betelgeuse", name: "Betelgeuse", group: "Space", meters: 1.391e12, measurement: "Illustrative diameter at about 1,000 solar diameters", fact: "This red supergiant changes size as it pulsates, and its diameter has substantial uncertainty.", source: "https://science.nasa.gov/solar-system/skywatching/night-sky-network/betelgeuse-and-the-crab-nebula/" },
  { id: "solar-system", name: "Solar System", group: "Cosmos", meters: 9e12, measurement: "Diameter of Neptune’s orbit (approx.)", fact: "There is no single outer edge. The distant Oort Cloud extends far beyond the planets.", source: "https://science.nasa.gov/learning-resources/how-big-is-the-solar-system/" },
  { id: "milky-way", name: "Milky Way", group: "Cosmos", meters: 100000 * lightYear, measurement: "Approximate stellar disk diameter", fact: "Light takes around one hundred thousand years to cross our galaxy’s disk.", source: "https://imagine.gsfc.nasa.gov/features/cosmic/milkyway_info.html" },
  { id: "universe", name: "Observable universe", group: "Cosmos", meters: 93e9 * lightYear, measurement: "Approximate present-day diameter", fact: "Space has expanded while light travelled toward us. The observable universe is around 93 billion light-years across.", source: "https://imagine.gsfc.nasa.gov/educators/programs/cosmictimes/educators/guide/age_size.html" },
];

export const measurable = objects.filter((object): object is ScaleObject & { meters: number } => object.meters !== null);

export function formatLength(meters: number): string {
  const units: [number, string][] = [
    [lightYear, "ly"], [1000, "km"], [1, "m"], [0.01, "cm"], [0.001, "mm"],
    [1e-6, "µm"], [1e-9, "nm"], [1e-12, "pm"], [1e-15, "fm"],
  ];
  const [factor, unit] = units.find(([factor]) => meters >= factor) ?? [1, "m"];
  return `${formatNumber(meters / factor)} ${unit}`;
}

export function formatNumber(value: number): string {
  if (value === 0) return "0";
  if (Math.abs(value) >= 1e12 || Math.abs(value) < 0.001) return value.toExponential(2);
  return new Intl.NumberFormat("en", { maximumSignificantDigits: 4 }).format(value);
}

export function nearestObject(exponent: number) {
  return measurable.reduce((best, object) =>
    Math.abs(Math.log10(object.meters) - exponent) < Math.abs(Math.log10(best.meters) - exponent) ? object : best);
}
