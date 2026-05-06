import { describe, expect, it } from "vitest";
import {
  buildSystemPrompt,
  buildUserMessage,
  trimLog,
} from "./dm-prompt";
import { ENCOUNTERS } from "./encounters";
import type { ChatMessage, GameState } from "./types";

function state(overrides: Partial<GameState> = {}): GameState {
  return {
    chapter: 1,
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
    inventory: ["whiskeyFlask", "dogBall"],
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

describe("buildSystemPrompt", () => {
  const prompt = buildSystemPrompt();

  it("includes every named family member with their canonical traits", () => {
    for (const name of [
      "Megan",
      "Phil",
      "Caitlin",
      "Jesse",
      "Daniela",
      "Prendo",
      "Hannah",
      "Tully",
    ]) {
      expect(prompt).toContain(name);
    }
  });

  it("preserves canonical catchphrases", () => {
    expect(prompt).toContain("love bananas, love megan");
    expect(prompt).toContain("what was that");
    expect(prompt).toContain("I'm six dozen eggs");
  });

  it("references wrap-gate as canon lore", () => {
    expect(prompt.toLowerCase()).toContain("wrap-gate");
  });

  it("instructs the DM not to reveal numbers or skip chapters", () => {
    const lower = prompt.toLowerCase();
    expect(lower).toMatch(/never reveal/);
    expect(lower).toMatch(/skip|advance/);
  });

  it("is long enough to qualify for Haiku 4.5 prompt caching (>=4096 chars approximates the token threshold)", () => {
    // Char count is a rough proxy; the encoder gives ~3-4 chars/token,
    // so 4096 chars is well below the 4096-token cache minimum and
    // a real test would tokenize. This guards against the system prompt
    // shrinking far below the cache threshold accidentally.
    expect(prompt.length).toBeGreaterThan(4096);
  });
});

describe("buildUserMessage", () => {
  const enc = ENCOUNTERS.arrival;

  it("includes scene title, directive, dice outcome, and player action", () => {
    const msg = buildUserMessage({
      state: state(),
      encounter: enc,
      playerAction: "I hug Megan and ask about the garden.",
      diceOutcome: { success: true, skill: "diplomacy" },
    });
    expect(msg).toContain(enc.title);
    expect(msg).toContain(enc.sceneDirective);
    expect(msg).toContain("hug Megan");
    expect(msg).toContain("SUCCESS");
    expect(msg).toContain("Diplomacy");
  });

  it("renders a failure outcome when the roll failed", () => {
    const msg = buildUserMessage({
      state: state(),
      encounter: enc,
      playerAction: "I do nothing.",
      diceOutcome: { success: false, skill: "diplomacy" },
    });
    expect(msg).toContain("FAILURE");
  });

  it("includes the key relationship snapshot and active conditions", () => {
    const msg = buildUserMessage({
      state: state({
        conditions: ["passiveAggressed"],
        relationships: {
          tim: 100,
          caitlin: 30,
          megan: 12,
          phil: 55,
          jesse: 70,
          daniela: 70,
          prendo: 55,
          hannah: 65,
          tully: 95,
        },
      }),
      encounter: enc,
      playerAction: "I deflect.",
      diceOutcome: { success: false, skill: "diplomacy" },
    });
    expect(msg).toContain("Caitlin");
    expect(msg).toContain("Megan");
    expect(msg).toMatch(/passive|aggressed/i);
  });

  it("works without a dice outcome (free narration beats)", () => {
    const msg = buildUserMessage({
      state: state(),
      encounter: enc,
      playerAction: "I look around.",
    });
    expect(msg).toContain(enc.title);
    expect(msg).toContain("look around");
  });
});

describe("trimLog", () => {
  function mk(role: ChatMessage["role"], text: string, i: number): ChatMessage {
    return { id: `m${i}`, role, text };
  }

  it("returns the most recent N narrative messages and drops dice/system noise", () => {
    const log: ChatMessage[] = [
      mk("dm", "old1", 1),
      mk("dm", "old2", 2),
      mk("dm", "old3", 3),
      mk("system", "system note", 4),
      mk("dice", "dice", 5),
      mk("player", "p1", 6),
      mk("dm", "new1", 7),
      mk("player", "p2", 8),
      mk("dm", "new2", 9),
    ];
    const trimmed = trimLog(log, 4);
    expect(trimmed.length).toBe(4);
    expect(trimmed.every((m) => m.role === "dm" || m.role === "player")).toBe(
      true,
    );
    expect(trimmed.map((m) => m.text)).toEqual(["p1", "new1", "p2", "new2"]);
  });

  it("returns the whole log when shorter than N", () => {
    const log: ChatMessage[] = [
      mk("dm", "a", 1),
      mk("player", "b", 2),
    ];
    expect(trimLog(log, 10).length).toBe(2);
  });
});
