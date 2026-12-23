export interface Level {
  title: string;
  kind: string;
  story: string;
  clues: { label: string; text: string }[];
  answer: string;
  hints: [string, string];
  explanation: string;
}

export const levels: Level[] = [
  {
    title: "The Forgotten PIN", kind: "Deduction",
    story: "Milo has locked his snack stash. He left a reminder on the fridge.",
    clues: [
      { label: "Sticky note", text: "My PIN is the year I was born." },
      { label: "Birthday card", text: "Happy 24th birthday, Milo! — 2025" },
    ],
    answer: "2001", hints: ["The birthday card tells you when he reached that age.", "Subtract 24 from 2025."],
    explanation: "Milo turned 24 in 2025, so he was born in 2001.",
  },
  {
    title: "The Little Observatory", kind: "Pattern",
    story: "An astronomer has a habit of rearranging words before combining them with numbers.",
    clues: [
      { label: "Notebook", text: "STAR → TARS\nMOON → OONM" },
      { label: "Password reminder", text: "Transform LUNA using the same rule, then append the next number: 1, 1, 2, 3, 5, 8, 13, ?" },
    ],
    answer: "unal21", hints: ["Notice where the first letter goes in both examples.", "Move the first letter to the end. The next number is the sum of the previous two."],
    explanation: "Moving L to the end of LUNA gives UNAL. The next number is 8 + 13 = 21.",
  },
  {
    title: "The Unsent Letter", kind: "Hidden message",
    story: "A letter arrived at the archive with no signature. Its writer insists there's a word hidden inside.",
    clues: [
      { label: "Letter", text: "Every night the street grows quiet.\nMorning seems impossibly far away.\nBirds have abandoned the old garden.\nEven the clocks have fallen silent.\nRain is all that remains." },
      { label: "Postscript", text: "First impressions matter more than anything that follows." },
    ],
    answer: "ember", hints: ["The meaning of the sentences may be a distraction.", "Look at the beginning of each line."],
    explanation: "The first letters of Every, Morning, Birds, Even and Rain spell EMBER.",
  },
  {
    title: "The Night Shift", kind: "Extraction",
    story: "Four entries from a museum's overnight log were printed out of order. The curator's usual trick was to turn the log into a word.",
    clues: [
      { label: "Log entries", text: "08:30 — BOAT — 4\n06:40 — LAMP — 3\n09:00 — SHIP — 2\n07:15 — BONE — 2" },
      { label: "Curator's note", text: "Time matters. Every object has exactly one part worth keeping." },
    ],
    answer: "moth", hints: ["Arrange the entries as they happened.", "Treat the number beside each object as a position within its name, starting at 1."],
    explanation: "In time order, LAMP[3], BONE[2], BOAT[4] and SHIP[2] yield M, O, T and H.",
  },
  {
    title: "The Wrong Alphabet", kind: "Cipher",
    story: "An intercepted note contains a word and a missing key. The sender always locks the safe with both.",
    clues: [
      { label: "Intercepted message", text: "VHFUHW" },
      { label: "Recovered practice sheet", text: "TIDE → WLGH\nMOON → PRRQ" },
      { label: "Lock manual", text: "The original word comes first. The size of the shift comes last." },
    ],
    answer: "secret3", hints: ["Compare corresponding letters in the examples. The same rule applies to every letter.", "The examples move letters forward. Move the intercepted letters the same distance backward."],
    explanation: "Each example shifts letters forward three places. Reverse that shift to decode SECRET, then append 3.",
  },
  {
    title: "The Exhibition", kind: "Logic",
    story: "Five artifacts have been returned to the museum. Their original left-to-right display order unlocks the storage vault.",
    clues: [
      { label: "Inventory tags", text: "Moon — 8\nKey — 1\nBell — 7\nStar — 5\nRose — 3" },
      { label: "Curator's recollection", text: "The Moon was immediately to the right of the Rose.\nThe Key was two positions to the right of the Moon.\nThe Bell was to the left of the Rose.\nThe Star was between the Moon and the Key." },
      { label: "Vault inscription", text: "The display is remembered by its inventory tags." },
    ],
    answer: "73851", hints: ["Try arranging five empty positions on paper.", "Rose, Moon, Star and Key must form four consecutive positions. Where can the Bell fit?"],
    explanation: "From left to right: Bell, Rose, Moon, Star, Key. Their tags give 73851.",
  },
  {
    title: "The Courier's Route", kind: "Spatial reasoning",
    story: "A courier mapped a delivery route through five districts. The stamps collected along the way form the vault code.",
    clues: [
      { label: "Map", text: "    A B C D E\n1   Q P F T L\n2   W E S I B\n3   D O X C N\n4   V R M H A\n5   J U K G Y" },
      { label: "Route ticket", text: "Departure C3\nN 2 · E 2 · S 3 · W 3 · N 2" },
      { label: "Courier's rule", text: "One stamp per destination. The departure and squares passed along the way don't count." },
    ],
    answer: "flare", hints: ["North takes you toward row 1. East takes you toward column E.", "The first two destinations are C1 and E1. Continue moving from your current square."],
    explanation: "The stops C1, E1, E4, B4 and B2 give F, L, A, R and E.",
  },
  {
    title: "The Failed Attempts", kind: "Deduction",
    story: "Someone tried five combinations before abandoning this lock. Its memory retained the feedback, and only one code satisfies all five results.",
    clues: [
      { label: "Attempt log", text: "5819 — 2 in place, 1 misplaced\n3408 — 0 in place, 2 misplaced\n1056 — 0 in place, 2 misplaced\n7892 — 1 in place, 0 misplaced\n6173 — 0 in place, 2 misplaced" },
      { label: "Lock specification", text: "Four different digits. Every count is exact; any uncounted digit is absent." },
    ],
    answer: "5831", hints: ["Start with 7892: exactly one of those four digits is present, in the position shown.", "Compare 5819 with 7892 and 3408. Test which two positions in 5819 can actually remain fixed, then use the remaining logs to eliminate candidates."],
    explanation: "5831 gives exactly the five logged results. In 5819, 5 and 8 are fixed, 1 is misplaced and 9 is absent. The other logs rule out all other arrangements.",
  },
  {
    title: "The Scrambled Transmission", kind: "Transposition",
    story: "A transmitter sends words through a square device. Someone has connected its three output wires in the opposite order.",
    clues: [
      { label: "Training transmission", text: "ABCD → ACBD\nABCDEFGHI → ADGBEHCFI" },
      { label: "Incoming transmission", text: "AITTLHSRG" },
      { label: "Technician's note", text: "The three output wires are reversed left to right. Each wire is intact." },
    ],
    answer: "starlight", hints: ["The training examples read down columns after filling a square left to right.", "Split the incoming message into three equal groups, reverse the order of the groups, then read across the reconstructed square."],
    explanation: "The received groups AIT, TLH and SRG belong to columns 3, 2 and 1. Restoring columns gives rows STA, RLI and GHT: STARLIGHT.",
  },
  {
    title: "The Last Transmission", kind: "Multi-stage cipher",
    story: "The final safe contains the archive's missing master record. A scrambled message, four index cards and a cipher manual are all that remain.",
    clues: [
      { label: "Index cards", text: "7 — LANTERN — 3\n9 — NIGHT — 2\n2 — MIST — 3\n5 — DUSK — 2" },
      { label: "Archivist's instructions", text: "Only prime-numbered cards are genuine. Restore their numerical order and take the marked letter from each." },
      { label: "Cipher manual", text: "The resulting key repeats across the message. A=0, B=1, … Z=25. Encryption adds the key letter's value and wraps around the alphabet. Example: B with key C becomes D." },
      { label: "Transmission", text: "K C T F U Y" },
      { label: "Final lock", text: "Decoded word, immediately followed by the sum of the genuine card numbers." },
    ],
    answer: "signal14", hints: ["Identify the genuine cards using the definition of prime: exactly two positive divisors. Then use the final number on each card as a character index.", "Cycle through your three-letter key twice. Subtract each key letter's A=0 value from the matching ciphertext letter, wrapping below A when necessary."],
    explanation: "Cards 2, 5 and 7 yield S, U, N. Repeat SUN and subtract its shifts (18, 20, 13) from KCTFUY to reveal SIGNAL. Their card numbers sum to 14.",
  },
];

export function score(attempts: number, hints: number) {
  return Math.max(0, 100 - attempts * 10 - hints * 20);
}

export function normalize(value: string) {
  return value.trim().toLowerCase();
}

// Count each matching character only once, including repeated letters.
export function compareGuess(guess: string, answer: string) {
  let exact = 0;
  const remaining = [...answer];
  const unmatched: string[] = [];
  for (const [index, char] of [...guess].entries()) {
    if (char === answer[index]) {
      exact++;
      remaining[index] = "";
    } else {
      unmatched.push(char);
    }
  }
  let misplaced = 0;
  for (const char of unmatched) {
    const index = remaining.indexOf(char);
    if (index >= 0) {
      misplaced++;
      remaining[index] = "";
    }
  }
  return { exact, misplaced };
}
