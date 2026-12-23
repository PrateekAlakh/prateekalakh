export interface CharacterPortrait {
  file: string;
  pace: number;
}

const portraits: Record<string, CharacterPortrait> = {
  Nora: { file: "nora.webp", pace: 30 },
  Alice: { file: "alice.webp", pace: 22 },
  Rose: { file: "rose.webp", pace: 27 },
  Grandpa: { file: "grandpa.webp", pace: 32 },
  Dad: { file: "dad.webp", pace: 28 },
  "Café owner": { file: "cafe-owner.webp", pace: 25 },
  Driver: { file: "driver.webp", pace: 24 },
};

export function characterName(speaker: string) {
  return speaker.split(" · ")[0];
}

export function portraitFor(speaker: string, line = ""): CharacterPortrait | undefined {
  const name = characterName(speaker);
  const base = portraits[name];
  if (!base) return undefined;
  if (name === "Nora" && /missed|glad|love you|hope|smile/i.test(line)) return { ...base, file: "nora-warm.webp" };
  if (name === "Alice" && /couldn.t|cancelled|dad said|can you take me/i.test(line)) return { ...base, file: "alice-worried.webp" };
  if (name === "Rose" && /shall we|thanks|could use|would you|next month/i.test(line)) return { ...base, file: "rose-smile.webp" };
  return base;
}

export function speakingPace(speaker: string) {
  return portraits[characterName(speaker)]?.pace ?? (speaker === "Narration" ? 24 : 27);
}
