import { afterEach, describe, expect, it, vi } from "vitest";
import { performCheck, statModifier, rollD20 } from "./dice";
import type { GameState } from "./types";

afterEach(() => {
  vi.restoreAllMocks();
});

function baseState(overrides: Partial<GameState> = {}): GameState {
  return {
    chapter: 1,
    energy: 80,
    drunkenness: 0,
    politicalTension: 0,
    stats: {
      diplomacy: 14, // +2
      endurance: 10, // +0
      banter: 12, // +1
      domesticSurvival: 8, // -1
      beerWisdom: 16, // +3
      conflictResistance: 10,
      communityBuilding: 16,
      stealthSandwichcraft: 8,
    },
    relationships: {} as never,
    conditions: [],
    inventory: [],
    flags: {},
    log: [],
    currentEncounterId: null,
    playedEncounters: [],
    beatsThisChapter: 0,
    resetsRemaining: 3,
    resetsRemainingThisChapter: 3,
    status: "playing",
    endingId: null,
    chapterCheckpoint: null,
    isDmThinking: false,
    ...overrides,
  };
}

/** Force rollD20 to return values from a queue. */
function mockRolls(values: number[]) {
  const queue = [...values];
  // rollD20 = floor(random * 20) + 1, so to return n we set random = (n - 1) / 20.
  vi.spyOn(Math, "random").mockImplementation(() => {
    const next = queue.shift();
    if (next === undefined) throw new Error("ran out of mocked rolls");
    return (next - 1) / 20 + 0.0001; // bias slightly to avoid floor edge-cases
  });
}

describe("statModifier", () => {
  it("converts D&D scores to modifiers", () => {
    expect(statModifier(10)).toBe(0);
    expect(statModifier(11)).toBe(0);
    expect(statModifier(12)).toBe(1);
    expect(statModifier(8)).toBe(-1);
    expect(statModifier(20)).toBe(5);
    expect(statModifier(1)).toBe(-5);
  });

  it("clamps absurd inputs", () => {
    expect(statModifier(99)).toBe(5);
    expect(statModifier(-99)).toBe(-5);
  });
});

describe("rollD20", () => {
  it("returns 1..20", () => {
    mockRolls([1]);
    expect(rollD20()).toBe(1);
    mockRolls([20]);
    expect(rollD20()).toBe(20);
    mockRolls([13]);
    expect(rollD20()).toBe(13);
  });
});

describe("performCheck", () => {
  it("succeeds when raw + modifier meets DC", () => {
    mockRolls([13]);
    const r = performCheck(baseState(), "diplomacy", 14); // 13 + 2 = 15
    expect(r.raw).toBe(13);
    expect(r.modifier).toBe(2);
    expect(r.total).toBe(15);
    expect(r.success).toBe(true);
    expect(r.critical).toBeNull();
  });

  it("fails when total below DC", () => {
    mockRolls([5]);
    const r = performCheck(baseState(), "diplomacy", 14); // 5 + 2 = 7
    expect(r.success).toBe(false);
  });

  it("nat 20 always succeeds, even if total below DC after penalties", () => {
    mockRolls([20]);
    const r = performCheck(
      baseState({ stats: { ...baseState().stats, diplomacy: 1 } }),
      "diplomacy",
      30,
    );
    expect(r.raw).toBe(20);
    expect(r.success).toBe(true);
    expect(r.critical).toBe("success");
  });

  it("nat 1 always fails, even if total above DC", () => {
    mockRolls([1]);
    const r = performCheck(baseState(), "diplomacy", 1);
    expect(r.raw).toBe(1);
    expect(r.success).toBe(false);
    expect(r.critical).toBe("failure");
  });

  it("advantage takes higher of two rolls", () => {
    mockRolls([4, 17]);
    const r = performCheck(baseState(), "diplomacy", 15, { advantage: true });
    expect(r.raw).toBe(17);
  });

  it("disadvantage takes lower of two rolls", () => {
    mockRolls([4, 17]);
    const r = performCheck(baseState(), "diplomacy", 15, {
      disadvantage: true,
    });
    expect(r.raw).toBe(4);
  });

  it("drunkenness 4+ boosts banter and hurts diplomacy", () => {
    mockRolls([10]);
    const drunk = performCheck(baseState({ drunkenness: 5 }), "banter", 12);
    expect(drunk.modifier).toBe(2); // +1 base banter, +1 drunk bonus

    mockRolls([10]);
    const dip = performCheck(baseState({ drunkenness: 5 }), "diplomacy", 12);
    expect(dip.modifier).toBe(1); // +2 base, -1 drunk penalty
  });

  it("drunkenness 8+ stacks an additional diplomacy/conflict penalty", () => {
    mockRolls([10]);
    const r = performCheck(baseState({ drunkenness: 9 }), "diplomacy", 12);
    expect(r.modifier).toBe(-1); // +2 base, -1 drunk4, -2 drunk8
  });

  it("low energy adds penalties", () => {
    mockRolls([10]);
    const tired = performCheck(baseState({ energy: 25 }), "diplomacy", 12);
    expect(tired.modifier).toBe(1); // +2 - 1
    mockRolls([10]);
    const wrecked = performCheck(baseState({ energy: 5 }), "diplomacy", 12);
    expect(wrecked.modifier).toBe(-1); // +2 - 1 - 2
  });
});
