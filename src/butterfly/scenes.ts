import type { NarrativeNode } from "./types.ts";

export interface SceneArt {
  file: string;
  alt: string;
}

const art: Record<string, SceneArt> = {
  apartment: {file: "apartment.webp", alt: "A phone and keys on a kitchen table overlooking a rainy street at dawn"},
  cafe: {file: "cafe.webp", alt: "Two cups of coffee beside a rain-streaked café window"},
  station: {file: "station.webp", alt: "A train platform with a suitcase and a footbridge on a misty morning"},
  bakery: {file: "bakery.webp", alt: "A yellow backpack and handmade birthday card on a bakery counter"},
  storefront: {file: "storefront.webp", alt: "An unoccupied storefront beside a café with a cardboard shop model"},
  birthday: {file: "birthday.webp", alt: "A warm café table with chocolate cake, a paper crown and chairs"},
  home: {file: "home.webp", alt: "A welcoming house with a bird feeder and a warmly lit kitchen"},
  workshop: {file: "workshop.webp", alt: "A radio, lamp and tools on a neighborhood repair workshop bench"},
  evening: {file: "evening.webp", alt: "A dinner table with a phone and folded receipt beside a dusk-lit window"},
};

const sceneKeys: Record<string, keyof typeof art> = {
  "coffee-wake": "apartment",
  "coffee-cafe": "cafe",
  "coffee-table": "cafe",
  "coffee-station": "station",
  "coffee-interruption": "bakery",
  "coffee-bakery": "bakery",
  "coffee-birthday-cafe": "birthday",
  "coffee-birthday-home": "home",
  "coffee-shop": "storefront",
  "coffee-proposal": "storefront",
  "coffee-trial": "workshop",
  "coffee-together": "cafe",
  "coffee-last-call": "station",
  "coffee-phone-platform": "station",
  "coffee-thursdays": "evening",
  "coffee-next": "evening",
  "coffee-still-love": "cafe",
  "coffee-take-care": "cafe",
  "coffee-eli": "birthday",
  "coffee-box": "birthday",
  "coffee-soup": "home",
  "coffee-doorstep": "home",
  "coffee-saturdays": "workshop",
  "coffee-key": "workshop",
  "coffee-radio": "workshop",
  "coffee-window": "workshop",
  "coffee-next-train": "station",
  "coffee-shared-table": "birthday",
  "coffee-card-later": "bakery",
  "coffee-phone-goodbye": "evening",
};

export function sceneArt(nodeId: string): SceneArt {
  return art[sceneKeys[nodeId] ?? "evening"];
}

interface Detail { label: string; icon: string; text: string }

// The detail cards repeat only what has already appeared in the current scene.
const detailsByNode: Record<string, Detail[]> = {
  "coffee-wake": [
    {label: "The voicemail",icon: "✉",text: "Nora is across the street and wants to talk. Three months have passed since you last heard from her."},
    {label: "The clock",icon: "◷",text: "Your train leaves in twenty minutes. You promised to present a project at nine."},
    {label: "The café window",icon: "☕",text: "The lights are on across the street."},
  ],
  "coffee-cafe": [
    {label: "The second cup",icon: "☕",text: "Nora still orders your coffee first, even when she is by herself."},
    {label: "The suitcase",icon: "▣",text: "She has a train at eight and meant to tell you before today."},
    {label: "The missing phone",icon: "▯",text: "Her phone may have been left in the cab; her train ticket is on it."},
  ],
  "coffee-table": [
    {label: "The coffee",icon: "☕",text: "Nora was glad you came through the café door."},
    {label: "The clock",icon: "◷",text: "The cab still has a few minutes before returning her phone."},
  ],
  "coffee-station": [
    {label: "The recovered phone",icon: "▯",text: "The driver returned Nora's phone and she has checked her ticket."},
    {label: "Work message",icon: "✉",text: "A colleague offered to cover your presentation if you are late."},
    {label: "The train",icon: "↗",text: "The train is boarding. Nora is holding her suitcase."},
  ],
  "coffee-bakery": [
    {label: "The coffee",icon: "☕",text: "Nora left the cup with your name on it before leaving for the station."},
    {label: "The birthday card",icon: "✉",text: "Alice has made her grandfather a yellow paper crown."},
    {label: "The bus notice",icon: "↗",text: "The bus to Pine Road has been cancelled."},
  ],
  "coffee-interruption": [
    {label: "The shop phone",icon: "▯",text: "The owner offers one phone for either call."},
    {label: "The time",icon: "◷",text: "Nora says the train leaves at eight."},
  ],
  "coffee-birthday-cafe": [
    {label: "The paper crown",icon: "✦",text: "Alice unfolds the crown and puts it on Grandpa herself."},
    {label: "The extra place",icon: "▤",text: "Alice has written Dad on a folded place card beside Grandpa."},
  ],
  "coffee-birthday-home": [
    {label: "The bird feeder",icon: "⌂",text: "A crooked bird feeder stands outside Grandpa's house."},
    {label: "The dinner",icon: "♨",text: "The house smells like tomato soup. Grandpa has invited you back."},
  ],
  "coffee-together": [
    {label: "The back table",icon: "▤",text: "Alice and Rose agree to share it, moving the model before dinner."},
    {label: "The ticket",icon: "↗",text: "Nora has fifteen minutes to reach her train."},
  ],
  "coffee-shop": [
    {label: "The model",icon: "▧",text: "Rose has made a cardboard model of the vacant shop next door."},
    {label: "The workbench",icon: "⚒",text: "Rose can fix the things people bring; she needs a budget and help opening the doors."},
  ],
  "coffee-proposal": [
    {label: "The schedule",icon: "▤",text: "The shop owner has offered Rose the space for a month."},
    {label: "The cup sleeve",icon: "☕",text: "Your name is still on the empty sleeve from the coffee Nora bought."},
  ],
  "coffee-trial": [
    {label: "The signup sheet",icon: "▤",text: "Four out of six spaces have filled before the evening."},
    {label: "The back table",icon: "⚒",text: "The café owner has agreed to lend the space for Saturday."},
  ],
  "coffee-last-call": [
    {label: "The phone",icon: "▯",text: "Nora called back from the station after you left a message."},
    {label: "The footbridge",icon: "↗",text: "Your train and Nora's are on different platforms."},
  ],
  "coffee-phone-platform": [
    {label: "The ticket",icon: "↗",text: "Nora is holding it as the conductor opens the doors."},
    {label: "The other platform",icon: "◷",text: "Your train has already left."},
  ],
};

export function sceneDetails(node: NarrativeNode): Detail[] {
  return detailsByNode[node.id] ?? [];
}

// Some narrative nodes move between places. Change the setting only at the beat that describes the move.
const beatLocations: Record<string, readonly [fromBeat: number, scene: string][]> = {
  "coffee-station": [[0, "cafe"], [9, "station"]],
  "coffee-birthday-cafe": [[0, "bakery"], [3, "birthday"]],
  "coffee-birthday-home": [[0, "bakery"], [3, "home"]],
  "coffee-shop": [[0, "storefront"], [5, "station"]],
  "coffee-thursdays": [[0, "station"], [3, "evening"]],
  "coffee-next": [[0, "station"], [3, "evening"]],
  "coffee-soup": [[0, "home"], [6, "evening"]],
  "coffee-doorstep": [[0, "home"], [4, "evening"]],
  "coffee-saturdays": [[0, "evening"], [1, "workshop"]],
  "coffee-key": [[0, "workshop"], [3, "station"]],
  "coffee-next-train": [[0, "station"], [5, "storefront"]],
  "coffee-shared-table": [[0, "cafe"], [1, "birthday"]],
  "coffee-phone-goodbye": [[0, "station"], [1, "storefront"], [2, "evening"]],
};

export function sceneArtAtBeat(nodeId: string, index: number): { art: SceneArt; fromBeat: number } {
  const location = beatLocations[nodeId]?.filter(([fromBeat]) => fromBeat <= index).at(-1);
  return location ? { art: art[location[1]], fromBeat: location[0] } : { art: sceneArt(nodeId), fromBeat: 0 };
}
