import type { Encounter, EncounterId } from "./types";

/**
 * Phase 1 only ships a single placeholder encounter (the arrival) so the UI
 * shell can be exercised end-to-end before the encounter database is built
 * in Phase 2. The full database lives here once that phase begins.
 */
export const ENCOUNTERS: Record<EncounterId, Encounter> = {
  arrival: {
    id: "arrival",
    chapter: 1,
    title: "The Arrival",
    participants: ["megan", "phil", "caitlin", "tully"],
    narrativeIntro:
      "The car door clunks shut. Kerikeri sun. The smell of citrus and silent judgement. Megan emerges from the front porch with her arms wide and an expression that could mean six different things. Phil is already halfway to your boot, eyeing the bags. Tully is doing a low, dignified circle of greeting.",
    sceneDirective:
      "Establish the arrival. Introduce Megan's hugged-greeting and Phil's quiet observation. Light, warm, and slightly tense. End with an opportunity for Tim to choose what to do.",
    onEnterEffects: [{ kind: "energy", delta: -2 }],
    possibleSkillChecks: [
      {
        skill: "diplomacy",
        difficulty: 12,
        description: "Greet Megan warmly without setting off the matriarch alarm.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "megan", delta: 4 },
      { kind: "relationship", who: "phil", delta: 2 },
    ],
    failEffects: [
      { kind: "relationship", who: "megan", delta: -3 },
      { kind: "addCondition", condition: "passiveAggressed" },
    ],
    tags: ["greeting", "tutorial"],
  },
};

export function encounterById(id: EncounterId | null): Encounter | null {
  if (!id) return null;
  return ENCOUNTERS[id] ?? null;
}
