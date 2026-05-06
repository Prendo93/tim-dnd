import type { CharacterId, GameState } from "./types";

export type EndingId =
  | "sacred_nod"
  | "legendary_son_in_law"
  | "quietly_successful"
  | "irish_goodbye"
  | "exile"
  | "dairy_catastrophe"
  | "irreparable_damage";

export type Ending = {
  id: EndingId;
  title: string;
  subtitle: string;
  /** Final cinematic narration shown when the ending screen opens. */
  epilogue: string;
  /** Fake credits cards shown after the epilogue, in order. */
  creditsCards: { role: string; line: string }[];
  awardsTickets: boolean;
  /** Hex tint for the ending screen. */
  tint: string;
};

const NON_TIM_TRACKED: CharacterId[] = [
  "caitlin",
  "megan",
  "phil",
  "jesse",
  "daniela",
  "prendo",
  "hannah",
  "tully",
];

function minRelationship(state: GameState): number {
  return Math.min(...NON_TIM_TRACKED.map((id) => state.relationships[id]));
}

function isLactoseWrecked(state: GameState): boolean {
  return (
    state.conditions.includes("lactoseCompromised") ||
    state.conditions.includes("bloated") ||
    state.conditions.includes("gastrointestinalPeril")
  );
}

/**
 * Evaluate the campaign's ending. Order matters — failure modes take precedence
 * over success modes, so a sandwich-redeeming Tim who has nevertheless broken
 * Megan still gets the irreparable_damage ending.
 */
export function evaluateEnding(state: GameState): EndingId {
  // 1. Catastrophic — any non-Tim relationship at zero.
  if (minRelationship(state) <= 0) return "irreparable_damage";

  // 2. Specific failure flavour — a dairy-driven Megan estrangement.
  if (isLactoseWrecked(state) && state.relationships.megan < 40) {
    return "dairy_catastrophe";
  }

  const r = state.relationships;
  const allHealthy = NON_TIM_TRACKED.every((id) => r[id] >= 30);

  // 3. Top-tier endings.
  if (
    allHealthy &&
    r.phil >= 75 &&
    r.megan >= 60 &&
    r.caitlin >= 70 &&
    state.energy > 20
  ) {
    return "sacred_nod";
  }

  if (allHealthy && r.megan >= 80 && r.caitlin >= 70) {
    return "legendary_son_in_law";
  }

  // 4. Mid-tier — quiet success vs. exhausted exit.
  if (allHealthy && state.energy > 20) return "quietly_successful";
  if (state.energy <= 10 && allHealthy) return "irish_goodbye";

  // 5. Fallback — Tim survived but the household is uneasy.
  return "exile";
}

export const ENDINGS: Record<EndingId, Ending> = {
  sacred_nod: {
    id: "sacred_nod",
    title: "THE SACRED NOD",
    subtitle: "ENDING I — Phil approves.",
    epilogue:
      "On Sunday afternoon, Phil walks Tim to the car. He does not speak. At the open door, he tilts his chin downward — once — and lifts it again. The nod. Megan, watching from the porch, presses one hand to her chest. Caitlin, in the passenger seat, says: 'did he just—' and Tim, very quietly, says: 'yes.' Tully sighs the deep sigh of a dog who knows the weekend held.",
    creditsCards: [
      { role: "TIM", line: "as himself" },
      { role: "CAITLIN", line: "fiery, forthright, mostly forgiving" },
      { role: "MEGAN", line: "Matriarch of Emotional Extremes" },
      { role: "PHIL", line: "Keeper of the Sacred Nod" },
      { role: "TULLY", line: "the only one who slept properly" },
      { role: "BANANA", line: "love bananas, love megan" },
      { role: "WRAP-GATE", line: "redeemed, finally" },
      { role: "OLIVE TREES", line: "as themselves" },
      { role: "DIRECTED BY", line: "the inevitable rhythms of family" },
    ],
    awardsTickets: true,
    tint: "#f5c518",
  },
  legendary_son_in_law: {
    id: "legendary_son_in_law",
    title: "LEGENDARY SON-IN-LAW",
    subtitle: "ENDING II — Megan calls a friend about you.",
    epilogue:
      "Megan tells someone on the phone — possibly her sister, possibly nobody — about Tim's weekend. The story bends slightly with each retelling. By Tuesday it is a small legend. Caitlin, packing the car, says nothing, but her hand rests on the small of Tim's back for slightly longer than it needs to.",
    creditsCards: [
      { role: "TIM", line: "diplomatic to a fault" },
      { role: "CAITLIN", line: "did not deploy the speculum" },
      { role: "MEGAN", line: "is calling someone about you" },
      { role: "PHIL", line: "tolerated the weekend" },
      { role: "JESSE", line: "remained on volleyball" },
      { role: "DANIELA", line: "as an adult" },
      { role: "TULLY", line: "Best Boy" },
    ],
    awardsTickets: true,
    tint: "#5fa052",
  },
  quietly_successful: {
    id: "quietly_successful",
    title: "QUIETLY SUCCESSFUL",
    subtitle: "ENDING III — A weekend, contained.",
    epilogue:
      "Nothing legendary happened. Nothing terrible happened. The car pulls out of the driveway. Phil lifts a hand. Megan pretends to wipe a counter. Caitlin says: 'that wasn't bad.' Tim, for the rest of the drive, considers this an honest review. Tully agrees, dreaming of a tennis ball that may or may not have existed.",
    creditsCards: [
      { role: "TIM", line: "did the work" },
      { role: "CAITLIN", line: "noticed" },
      { role: "PHIL & MEGAN", line: "are, on balance, fond of you" },
      { role: "JESSE", line: "side-out scenario" },
      { role: "TULLY", line: "was the truest among us" },
    ],
    awardsTickets: true,
    tint: "#3a6ea5",
  },
  irish_goodbye: {
    id: "irish_goodbye",
    title: "THE IRISH GOODBYE",
    subtitle: "ENDING IV — You made it. Just.",
    epilogue:
      "Tim leaves while everyone is, technically, looking the other way. The car is already running. Caitlin, halfway out the door, mouths the word 'sorry' to no one in particular. Megan finds, later, a thank-you note Tim apparently wrote at 4am. It is mostly correct. Phil, reading it over her shoulder, says: 'what was that.' Nobody answers.",
    creditsCards: [
      { role: "TIM", line: "ran out of energy bars" },
      { role: "CAITLIN", line: "is also tired" },
      { role: "MEGAN", line: "has questions" },
      { role: "PHIL", line: "what was that" },
      { role: "TULLY", line: "carried the team" },
    ],
    awardsTickets: false,
    tint: "#7e3f9a",
  },
  exile: {
    id: "exile",
    title: "THE LONG WAY HOME",
    subtitle: "ENDING V — A weekend miscalibrated.",
    epilogue:
      "The drive south is quiet. Caitlin drives. Tim watches Northland recede in the wing mirror. Somewhere behind them, a kitchen door is closing more firmly than usual. Tully sleeps. The radio plays something light and inoffensive that, in the years to come, neither Tim nor Caitlin will remember.",
    creditsCards: [
      { role: "TIM", line: "tried" },
      { role: "CAITLIN", line: "is processing" },
      { role: "MEGAN", line: "has a list" },
      { role: "PHIL", line: "watched the olives" },
      { role: "TULLY", line: "loyal as ever" },
    ],
    awardsTickets: false,
    tint: "#b85c00",
  },
  dairy_catastrophe: {
    id: "dairy_catastrophe",
    title: "THE FEAST RECOILS",
    subtitle: "ENDING VI — A bathroom is in your medical history now.",
    epilogue:
      "Two-thirty in the morning. The hallway light. The slow door. Megan, hearing it from the kitchen, says nothing. The car leaves before breakfast. Caitlin, driving, says: 'we'll talk about this in a week.' Tim, in the passenger seat, agrees with the deep, mortifying clarity of someone whose body has just lost a public negotiation. Tully, alarmed, does not understand.",
    creditsCards: [
      { role: "TIM", line: "should have packed the Lactese" },
      { role: "CAITLIN", line: "is silent" },
      { role: "MEGAN", line: "feels unappreciated" },
      { role: "DAIRY", line: "as itself" },
      { role: "DANIELA", line: "tried to warn you" },
      { role: "TULLY", line: "did not consent to any of this" },
    ],
    awardsTickets: false,
    tint: "#c0392b",
  },
  irreparable_damage: {
    id: "irreparable_damage",
    title: "IRREPARABLY DAMAGED",
    subtitle: "ENDING VII — Something will not come back.",
    epilogue:
      "Phil continues harvesting olives alone. Megan still remembers the sandwich incident. The drive home is the longest of Tim's life. Caitlin, somewhere outside Whangārei, says: 'we don't talk about this.' They don't. For a while.",
    creditsCards: [
      { role: "TIM", line: "is going to call his therapist" },
      { role: "CAITLIN", line: "is processing" },
      { role: "MEGAN", line: "still remembers the sandwich" },
      { role: "PHIL", line: "harvests alone" },
      { role: "TULLY", line: "misses you" },
    ],
    awardsTickets: false,
    tint: "#3a0a0a",
  },
};
