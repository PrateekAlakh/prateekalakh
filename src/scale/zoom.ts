import { measurable } from "./catalog.ts";

type Bounds = [left: number, top: number, width: number, height: number];

// Subject bounds in the 320px illustrations. These keep the artwork grounded
// at a shared baseline instead of scaling the empty margins in each tile.
const bounds: Record<string, Bounds> = {
  ant: [10, 95, 293, 151], bennu: [53, 63, 206, 220], betelgeuse: [15, 19, 293, 288],
  blood: [55, 78, 209, 184], burj: [83, 8, 161, 291], caulerpa: [15, 20, 282, 257],
  dna: [101, 21, 121, 282], earth: [18, 25, 280, 281], ecoli: [22, 63, 281, 166],
  egg: [54, 37, 208, 249], everest: [7, 60, 308, 222], hair: [77, 35, 189, 257],
  human: [116, 13, 93, 286], hydrogen: [67, 77, 186, 183], jupiter: [19, 20, 281, 286],
  mars: [26, 28, 265, 275], "milky-way": [10, 29, 299, 266], moon: [34, 34, 253, 259],
  neutron: [29, 31, 266, 259], paramecium: [27, 46, 259, 233], proton: [82, 92, 155, 153],
  rocket: [130, 22, 73, 273], "solar-system": [7, 72, 305, 187], sun: [12, 15, 293, 291],
  tennis: [56, 57, 209, 216], "tiny-cell": [64, 96, 185, 127], universe: [15, 17, 291, 289],
  valonia: [45, 47, 225, 233], virus: [40, 40, 236, 235], water: [67, 86, 194, 160],
  whale: [8, 112, 305, 139],
};

const vertical = new Set(["human", "rocket", "burj", "everest", "egg"]);

// Arrange along a shared linear axis using the illustrated aspect ratios.
let cursor = 0;
const positions = measurable.map((object) => {
  const crop = bounds[object.id];
  const isVertical = vertical.has(object.id);
  const measuredPixels = isVertical ? crop[3] : crop[2];
  const width = object.meters * crop[2] / measuredPixels;
  const height = object.meters * crop[3] / measuredPixels;
  const left = cursor;
  cursor += width + object.meters * 0.24;
  return { object, crop, isVertical, measuredPixels, width, height, left };
});

export function zoomLayout(exponent: number, width: number, height: number) {
  const referenceLength = Math.pow(10, exponent);
  const referencePixels = Math.max(1, Math.min(width * 0.37, (height - 56) * 0.82));
  const pixelsPerMeter = referencePixels / referenceLength;
  const center = (index: number) => positions[index].left + positions[index].width / 2;

  const upper = positions.findIndex(({ object }) => object.meters >= referenceLength);
  let camera = center(positions.length - 1);
  if (upper === 0) camera = center(0);
  else if (upper > 0) {
    const lower = upper - 1;
    const low = positions[lower].object.meters;
    const high = positions[upper].object.meters;
    const fraction = (referenceLength - low) / (high - low);
    camera = center(lower) + (center(upper) - center(lower)) * fraction;
  }

  return {
    referenceLength,
    referencePixels,
    objects: positions.map(({ object, left, crop, isVertical, measuredPixels, width: worldWidth, height: worldHeight }) => {
      const factor = object.meters * pixelsPerMeter / measuredPixels;
      return {
        id: object.id,
        x: width / 2 + (left - camera) * pixelsPerMeter,
        size: object.meters * pixelsPerMeter,
        width: worldWidth * pixelsPerMeter,
        height: worldHeight * pixelsPerMeter,
        imageSize: 320 * factor,
        imageLeft: -crop[0] * factor,
        imageTop: -crop[1] * factor,
        isVertical,
      };
    }),
  };
}
