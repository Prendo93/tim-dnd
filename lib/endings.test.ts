import { describe, expect, it } from "vitest";
import { ENDINGS, evaluateEnding } from "./endings";
import type { GameState } from "./types";

function state(overrides: Partial<GameState> = {}): GameState {
  return {
    chapter: 5,
    energy: 50,
    drunkenness: 0,
    politicalTension: 30,
    stats: {
      diplomacy: 13,
      endurance: 11,
      banter: 14,
      domesticSurvival: 10,
      beerWisdom: 15,
      conflictResistance: 9,
      communityBuilding: 16,
      stealthSandwichcraft: 8,
    },
    relationships: {
      tim: 100,
      caitlin: 60,
      megan: 50,
      phil: 50,
      jesse: 50,
      daniela: 50,
      prendo: 50,
      hannah: 50,
      tully: 90,
    },
    conditions: [],
    inventory: [],
    flags: {},
    log: [],
    currentEncounterId: null,
    playedEncounters: [],
    beatsThisChapter: 0,
    resetsRemaining: 3,
    resetsRemainingThisChapter: 3,
    status: "ended",
    endingId: null,
    chapterCheckpoint: null,
    isDmThinking: false,
    ...overrides,
  };
}

describe("evaluateEnding — failure modes take precedence", () => {
  it("returns irreparable_damage when any non-Tim relationship hits 0", () => {
    expect(
      evaluateEnding(
        state({
          relationships: {
            tim: 100,
            caitlin: 50,
            megan: 0, // catastrophic
            phil: 50,
            jesse: 50,
            daniela: 50,
            prendo: 50,
            hannah: 50,
            tully: 50,
          },
        }),
      ),
    ).toBe("irreparable_damage");
  });

  it("does NOT trigger irreparable_damage when only Tim's self-relationship is 100 and others are healthy", () => {
    expect(evaluateEnding(state())).not.toBe("irreparable_damage");
  });

  it("returns dairy_catastrophe when Tim is lactose-compromised and Megan has soured", () => {
    expect(
      evaluateEnding(
        state({
          conditions: ["lactoseCompromised", "bloated"],
          relationships: {
            tim: 100,
            caitlin: 50,
            megan: 25,
            phil: 50,
            jesse: 50,
            daniela: 50,
            prendo: 50,
            hannah: 50,
            tully: 80,
          },
        }),
      ),
    ).toBe("dairy_catastrophe");
  });
});

describe("evaluateEnding — best-tier endings", () => {
  it("returns sacred_nod when Phil >= 75, Megan >= 60, Caitlin >= 70, all relationships >= 30, energy > 20", () => {
    expect(
      evaluateEnding(
        state({
          energy: 30,
          relationships: {
            tim: 100,
            caitlin: 78,
            megan: 65,
            phil: 80,
            jesse: 60,
            daniela: 60,
            prendo: 50,
            hannah: 60,
            tully: 95,
          },
        }),
      ),
    ).toBe("sacred_nod");
  });

  it("returns legendary_son_in_law when Megan >= 80 and Caitlin >= 70 (regardless of Phil)", () => {
    expect(
      evaluateEnding(
        state({
          energy: 30,
          relationships: {
            tim: 100,
            caitlin: 75,
            megan: 85,
            phil: 50,
            jesse: 60,
            daniela: 60,
            prendo: 50,
            hannah: 60,
            tully: 95,
          },
        }),
      ),
    ).toBe("legendary_son_in_law");
  });
});

describe("evaluateEnding — middle-tier endings", () => {
  it("returns quietly_successful when no relationship has fallen below 30 and energy > 20", () => {
    expect(
      evaluateEnding(
        state({
          energy: 40,
          relationships: {
            tim: 100,
            caitlin: 55,
            megan: 50,
            phil: 50,
            jesse: 50,
            daniela: 50,
            prendo: 35,
            hannah: 50,
            tully: 80,
          },
        }),
      ),
    ).toBe("quietly_successful");
  });

  it("returns irish_goodbye when energy is at floor but relationships are intact", () => {
    expect(
      evaluateEnding(
        state({
          energy: 8,
          relationships: {
            tim: 100,
            caitlin: 50,
            megan: 45,
            phil: 45,
            jesse: 45,
            daniela: 45,
            prendo: 45,
            hannah: 45,
            tully: 80,
          },
        }),
      ),
    ).toBe("irish_goodbye");
  });
});

describe("evaluateEnding — fallback", () => {
  it("returns exile when middle-tier conditions fail (one or more relationships in dangerous territory)", () => {
    expect(
      evaluateEnding(
        state({
          energy: 50,
          relationships: {
            tim: 100,
            caitlin: 25, // dangerous
            megan: 40,
            phil: 50,
            jesse: 50,
            daniela: 50,
            prendo: 50,
            hannah: 50,
            tully: 80,
          },
        }),
      ),
    ).toBe("exile");
  });
});

describe("ENDINGS database", () => {
  it("includes every ending id evaluateEnding can return", () => {
    const ids: Array<keyof typeof ENDINGS> = [
      "sacred_nod",
      "legendary_son_in_law",
      "quietly_successful",
      "irish_goodbye",
      "exile",
      "dairy_catastrophe",
      "irreparable_damage",
    ];
    for (const id of ids) {
      expect(ENDINGS[id], `missing ending: ${id}`).toBeDefined();
    }
  });

  it("only the top three endings award Operation Mincemeat tickets", () => {
    expect(ENDINGS.sacred_nod.awardsTickets).toBe(true);
    expect(ENDINGS.legendary_son_in_law.awardsTickets).toBe(true);
    expect(ENDINGS.quietly_successful.awardsTickets).toBe(true);
    expect(ENDINGS.irish_goodbye.awardsTickets).toBe(false);
    expect(ENDINGS.exile.awardsTickets).toBe(false);
    expect(ENDINGS.dairy_catastrophe.awardsTickets).toBe(false);
    expect(ENDINGS.irreparable_damage.awardsTickets).toBe(false);
  });
});
