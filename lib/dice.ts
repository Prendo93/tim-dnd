import type { GameState, StatId } from "./types";

export function rollD20(): number {
  return Math.floor(Math.random() * 20) + 1;
}

export function statModifier(score: number): number {
  // D&D-style: (score - 10) / 2, rounded down. Clamp at -5 / +5.
  return Math.max(-5, Math.min(5, Math.floor((score - 10) / 2)));
}

export type RollOutcome = {
  raw: number;
  modifier: number;
  total: number;
  target: number;
  success: boolean;
  critical: "success" | "failure" | null;
  skill: StatId;
};

export function performCheck(
  state: GameState,
  skill: StatId,
  difficulty: number,
  options: { advantage?: boolean; disadvantage?: boolean } = {},
): RollOutcome {
  let raw = rollD20();
  if (options.advantage && !options.disadvantage) {
    raw = Math.max(raw, rollD20());
  } else if (options.disadvantage && !options.advantage) {
    raw = Math.min(raw, rollD20());
  }

  const score = state.stats[skill];
  let modifier = statModifier(score);

  // Drunkenness adjustments — confidence helps banter, hurts diplomacy
  if (state.drunkenness >= 4) {
    if (skill === "banter" || skill === "beerWisdom") modifier += 1;
    if (skill === "diplomacy") modifier -= 1;
  }
  if (state.drunkenness >= 8) {
    if (skill === "diplomacy" || skill === "conflictResistance") modifier -= 2;
  }

  // Energy adjustments — exhaustion hurts everything
  if (state.energy <= 30) modifier -= 1;
  if (state.energy <= 10) modifier -= 2;

  const total = raw + modifier;
  const success = raw === 20 ? true : raw === 1 ? false : total >= difficulty;

  return {
    raw,
    modifier,
    total,
    target: difficulty,
    success,
    critical: raw === 20 ? "success" : raw === 1 ? "failure" : null,
    skill,
  };
}
