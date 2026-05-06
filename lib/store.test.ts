import { beforeEach, describe, expect, it } from "vitest";
import {
  drunkennessTier,
  relationshipTier,
  useGameStore,
} from "./store";

beforeEach(() => {
  useGameStore.getState().resetAll();
});

describe("game store: initial state", () => {
  it("starts in intro status", () => {
    expect(useGameStore.getState().status).toBe("intro");
  });

  it("starts at chapter 1 with 80 energy and 0 drunkenness", () => {
    const s = useGameStore.getState();
    expect(s.chapter).toBe(1);
    expect(s.energy).toBe(80);
    expect(s.drunkenness).toBe(0);
  });

  it("has 3 resets remaining", () => {
    expect(useGameStore.getState().resetsRemaining).toBe(3);
  });
});

describe("startGame", () => {
  it("transitions to playing and snapshots chapter checkpoint", () => {
    useGameStore.getState().startGame();
    const s = useGameStore.getState();
    expect(s.status).toBe("playing");
    expect(s.chapterCheckpoint).not.toBeNull();
    expect(s.chapterCheckpoint?.chapter).toBe(1);
  });
});

describe("applyEffects", () => {
  beforeEach(() => useGameStore.getState().startGame());

  it("clamps energy at 0 and 100", () => {
    useGameStore.getState().applyEffects([{ kind: "energy", delta: -200 }]);
    expect(useGameStore.getState().energy).toBe(0);
    useGameStore.getState().applyEffects([{ kind: "energy", delta: 500 }]);
    expect(useGameStore.getState().energy).toBe(100);
  });

  it("clamps drunkenness at 0..15", () => {
    useGameStore.getState().applyEffects([{ kind: "drunkenness", delta: 50 }]);
    expect(useGameStore.getState().drunkenness).toBe(15);
    useGameStore
      .getState()
      .applyEffects([{ kind: "drunkenness", delta: -100 }]);
    expect(useGameStore.getState().drunkenness).toBe(0);
  });

  it("clamps relationships at 0..100", () => {
    useGameStore
      .getState()
      .applyEffects([{ kind: "relationship", who: "megan", delta: -500 }]);
    expect(useGameStore.getState().relationships.megan).toBe(0);
  });

  it("adds and removes conditions without duplicates", () => {
    const a = useGameStore.getState().applyEffects;
    a([{ kind: "addCondition", condition: "passiveAggressed" }]);
    a([{ kind: "addCondition", condition: "passiveAggressed" }]);
    expect(useGameStore.getState().conditions).toEqual(["passiveAggressed"]);
    a([{ kind: "removeCondition", condition: "passiveAggressed" }]);
    expect(useGameStore.getState().conditions).toEqual([]);
  });

  it("adds inventory items without duplicates", () => {
    const a = useGameStore.getState().applyEffects;
    a([{ kind: "addItem", item: "lactesePills" }]);
    a([{ kind: "addItem", item: "lactesePills" }]);
    expect(useGameStore.getState().inventory).toContain("lactesePills");
    expect(
      useGameStore
        .getState()
        .inventory.filter((i) => i === "lactesePills").length,
    ).toBe(1);
  });

  it("flags persist primitives", () => {
    useGameStore
      .getState()
      .applyEffects([{ kind: "flag", key: "wrapGate", value: true }]);
    expect(useGameStore.getState().flags.wrapGate).toBe(true);
  });
});

describe("resetChapter", () => {
  beforeEach(() => useGameStore.getState().startGame());

  it("restores stats from checkpoint and decrements resets", () => {
    useGameStore.getState().applyEffects([
      { kind: "energy", delta: -50 },
      { kind: "relationship", who: "megan", delta: -40 },
      { kind: "addCondition", condition: "passiveAggressed" },
    ]);
    expect(useGameStore.getState().energy).toBe(30);

    useGameStore.getState().resetChapter();
    const s = useGameStore.getState();
    expect(s.energy).toBe(80);
    expect(s.relationships.megan).toBe(60);
    expect(s.conditions).toEqual([]);
    expect(s.resetsRemaining).toBe(2);
    expect(s.resetsRemainingThisChapter).toBe(2);
  });

  it("preserves the chat log across resets (transparency)", () => {
    useGameStore.getState().addMessage({ role: "dm", text: "Test message" });
    const before = useGameStore.getState().log.length;
    useGameStore.getState().resetChapter();
    const after = useGameStore.getState().log.length;
    // Log keeps prior messages plus a system reset notice.
    expect(after).toBeGreaterThan(before);
  });

  it("does nothing when resets exhausted", () => {
    useGameStore.getState().resetChapter();
    useGameStore.getState().resetChapter();
    useGameStore.getState().resetChapter();
    const before = { ...useGameStore.getState() };
    useGameStore.getState().resetChapter();
    const after = useGameStore.getState();
    expect(after.resetsRemaining).toBe(before.resetsRemaining);
    expect(after.resetsRemaining).toBe(0);
  });
});

describe("advanceChapter", () => {
  beforeEach(() => useGameStore.getState().startGame());

  it("increments chapter, refreshes per-chapter resets, snapshots new checkpoint", () => {
    useGameStore.getState().resetChapter(); // burn one
    expect(useGameStore.getState().resetsRemainingThisChapter).toBe(2);
    useGameStore.getState().advanceChapter();
    const s = useGameStore.getState();
    expect(s.chapter).toBe(2);
    expect(s.resetsRemainingThisChapter).toBe(3);
    expect(s.chapterCheckpoint?.chapter).toBe(2);
    expect(s.beatsThisChapter).toBe(0);
  });
});

describe("addMessage and updateMessageText (DM streaming)", () => {
  beforeEach(() => useGameStore.getState().startGame());

  it("addMessage returns the new message id", () => {
    const id = useGameStore.getState().addMessage({ role: "dm", text: "" });
    expect(typeof id).toBe("string");
    const log = useGameStore.getState().log;
    expect(log[log.length - 1].id).toBe(id);
  });

  it("updateMessageText replaces the text on the matching id only", () => {
    const a = useGameStore.getState().addMessage({ role: "dm", text: "" });
    const b = useGameStore.getState().addMessage({ role: "dm", text: "B" });
    useGameStore.getState().updateMessageText(a, "streamed");
    const log = useGameStore.getState().log;
    expect(log.find((m) => m.id === a)?.text).toBe("streamed");
    expect(log.find((m) => m.id === b)?.text).toBe("B");
  });
});

describe("playedEncounters", () => {
  beforeEach(() => useGameStore.getState().startGame());

  it("starts empty", () => {
    expect(useGameStore.getState().playedEncounters).toEqual([]);
  });

  it("markEncounterPlayed appends without duplicates", () => {
    useGameStore.getState().markEncounterPlayed("arrival");
    useGameStore.getState().markEncounterPlayed("arrival");
    useGameStore.getState().markEncounterPlayed("tea_offering");
    expect(useGameStore.getState().playedEncounters).toEqual([
      "arrival",
      "tea_offering",
    ]);
  });

  it("resets when chapter advances", () => {
    useGameStore.getState().markEncounterPlayed("arrival");
    useGameStore.getState().advanceChapter();
    expect(useGameStore.getState().playedEncounters).toEqual([]);
  });

  it("resets when chapter is reset", () => {
    useGameStore.getState().markEncounterPlayed("arrival");
    useGameStore.getState().resetChapter();
    expect(useGameStore.getState().playedEncounters).toEqual([]);
  });
});

describe("relationshipTier", () => {
  it("maps values to tiers", () => {
    expect(relationshipTier(0).label).toBe("IRREPARABLY DAMAGED");
    expect(relationshipTier(5).label).toBe("Near Collapse");
    expect(relationshipTier(25).label).toBe("Dangerous");
    expect(relationshipTier(45).label).toBe("Tense");
    expect(relationshipTier(65).label).toBe("Warm");
    expect(relationshipTier(95).label).toBe("Devoted Ally");
  });
});

describe("drunkennessTier", () => {
  it("maps values to comedy tiers", () => {
    expect(drunkennessTier(0)).toBe("Sober");
    expect(drunkennessTier(5)).toBe("Courageous");
    expect(drunkennessTier(11)).toBe("Invincible");
    expect(drunkennessTier(15)).toBe("Psychic Damage Zone");
  });
});
