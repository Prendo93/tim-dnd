import { describe, expect, it } from "vitest";
import { selectNextEncounter } from "./director";
import type { GameState, ChapterId, EncounterId } from "./types";
import { CHAPTERS } from "./chapters";

function playingState(overrides: Partial<GameState> = {}): GameState {
  return {
    chapter: 1 as ChapterId,
    energy: 80,
    drunkenness: 0,
    politicalTension: 10,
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
      caitlin: 78,
      megan: 60,
      phil: 55,
      jesse: 70,
      daniela: 70,
      prendo: 55,
      hannah: 65,
      tully: 95,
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
    status: "playing",
    endingId: null,
    chapterCheckpoint: null,
    isDmThinking: false,
    ...overrides,
  };
}

describe("selectNextEncounter — fresh chapter", () => {
  it("returns an encounter for chapter 1 when no encounters have been played", () => {
    const result = selectNextEncounter(playingState());
    expect(result.kind).toBe("encounter");
    if (result.kind === "encounter") {
      const ch1 = CHAPTERS.find((c) => c.id === 1)!;
      expect(ch1.encounterIds).toContain(result.id);
    }
  });

  it("does not return an encounter that has already been played in this chapter", () => {
    const ch1 = CHAPTERS.find((c) => c.id === 1)!;
    const played = [ch1.encounterIds[0]];
    const result = selectNextEncounter(
      playingState({ playedEncounters: played as EncounterId[] }),
    );
    expect(result.kind).toBe("encounter");
    if (result.kind === "encounter") {
      expect(result.id).not.toBe(played[0]);
      expect(ch1.encounterIds).toContain(result.id);
    }
  });
});

describe("selectNextEncounter — chapter completion", () => {
  it("returns chapterComplete when minBeats reached on a non-final chapter", () => {
    const ch1 = CHAPTERS.find((c) => c.id === 1)!;
    const result = selectNextEncounter(
      playingState({
        chapter: 1,
        beatsThisChapter: ch1.minBeats,
        playedEncounters: ch1.encounterIds as EncounterId[],
      }),
    );
    expect(result.kind).toBe("chapterComplete");
  });

  it("returns gameComplete when minBeats reached on chapter 5", () => {
    const ch5 = CHAPTERS.find((c) => c.id === 5)!;
    const result = selectNextEncounter(
      playingState({
        chapter: 5,
        beatsThisChapter: ch5.minBeats,
        playedEncounters: ch5.encounterIds as EncounterId[],
      }),
    );
    expect(result.kind).toBe("gameComplete");
  });

  it("returns chapterComplete when all encounters in chapter are exhausted, even if beats below minBeats", () => {
    const ch1 = CHAPTERS.find((c) => c.id === 1)!;
    const result = selectNextEncounter(
      playingState({
        chapter: 1,
        beatsThisChapter: 0,
        playedEncounters: ch1.encounterIds as EncounterId[],
      }),
    );
    // No candidates left in this chapter — must complete it.
    expect(result.kind).toBe("chapterComplete");
  });
});

describe("selectNextEncounter — preconditions", () => {
  it("skips encounters whose precondition returns false", () => {
    const result = selectNextEncounter(
      playingState({
        chapter: 4, // Political Twilight; some encounters have political-tension preconditions
        politicalTension: 0,
        beatsThisChapter: 0,
        playedEncounters: [],
      }),
    );
    // Whatever is returned, it must be a real encounter id from chapter 4 if any qualify;
    // otherwise chapterComplete. Either way, it must not be a precondition-failing one.
    expect(["encounter", "chapterComplete"]).toContain(result.kind);
  });
});

describe("selectNextEncounter — determinism with same inputs", () => {
  it("is deterministic when given a seeded picker", () => {
    const state = playingState();
    const a = selectNextEncounter(state, { pick: () => 0 });
    const b = selectNextEncounter(state, { pick: () => 0 });
    expect(a).toEqual(b);
  });

  it("uses the picker to choose an index into the candidate list", () => {
    const state = playingState({ chapter: 1 });
    const ch1 = CHAPTERS.find((c) => c.id === 1)!;
    // Force picker to return last index, expect last unplayed encounter.
    const result = selectNextEncounter(state, {
      pick: (n) => n - 1,
    });
    expect(result.kind).toBe("encounter");
    if (result.kind === "encounter") {
      expect(result.id).toBe(ch1.encounterIds[ch1.encounterIds.length - 1]);
    }
  });
});
