"use client";

import { create } from "zustand";
import type {
  ChatMessage,
  ChapterCheckpoint,
  ConditionId,
  Effect,
  GameState,
  ItemId,
  StatId,
  CharacterId,
  ChapterId,
} from "./types";
import { RELATIONSHIP_ORDER } from "./characters";
import { drunkennessTier, relationshipTier } from "./tiers";

const INITIAL_STATS: Record<StatId, number> = {
  diplomacy: 13,
  endurance: 11,
  banter: 14,
  domesticSurvival: 10,
  beerWisdom: 15,
  conflictResistance: 9,
  communityBuilding: 16,
  stealthSandwichcraft: 8,
};

const INITIAL_RELATIONSHIPS: Record<CharacterId, number> = {
  tim: 100,
  caitlin: 78,
  megan: 60,
  phil: 55,
  jesse: 70,
  daniela: 70,
  prendo: 55,
  hannah: 65,
  tully: 95,
};

function clampRange(n: number, min: number, max: number) {
  return Math.max(min, Math.min(max, n));
}

function freshState(): GameState {
  return {
    chapter: 1,
    energy: 80,
    drunkenness: 0,
    politicalTension: 10,
    stats: { ...INITIAL_STATS },
    relationships: { ...INITIAL_RELATIONSHIPS },
    conditions: [],
    inventory: ["whiskeyFlask", "dogBall"],
    flags: {},
    log: [],
    currentEncounterId: null,
    playedEncounters: [],
    beatsThisChapter: 0,
    resetsRemaining: 3,
    resetsRemainingThisChapter: 3,
    status: "intro",
    endingId: null,
    chapterCheckpoint: null,
    isDmThinking: false,
  };
}

function snapshot(state: GameState): ChapterCheckpoint {
  return {
    chapter: state.chapter,
    energy: state.energy,
    drunkenness: state.drunkenness,
    politicalTension: state.politicalTension,
    stats: { ...state.stats },
    relationships: { ...state.relationships },
    conditions: [...state.conditions],
    inventory: [...state.inventory],
    flags: { ...state.flags },
    resetsRemaining: state.resetsRemaining,
  };
}

function restore(checkpoint: ChapterCheckpoint, prev: GameState): GameState {
  return {
    ...prev,
    chapter: checkpoint.chapter,
    energy: checkpoint.energy,
    drunkenness: checkpoint.drunkenness,
    politicalTension: checkpoint.politicalTension,
    stats: { ...checkpoint.stats },
    relationships: { ...checkpoint.relationships },
    conditions: [...checkpoint.conditions],
    inventory: [...checkpoint.inventory],
    flags: { ...checkpoint.flags },
    log: prev.log,
    beatsThisChapter: 0,
    playedEncounters: [],
    currentEncounterId: null,
    isDmThinking: false,
    chapterCheckpoint: { ...checkpoint },
  };
}

export type GameActions = {
  startGame: () => void;
  resetAll: () => void;
  resetChapter: () => void;
  addMessage: (msg: Omit<ChatMessage, "id"> & { id?: string }) => string;
  updateMessageText: (id: string, text: string) => void;
  applyEffects: (effects: Effect[]) => void;
  setEncounter: (id: string | null) => void;
  markEncounterPlayed: (id: string) => void;
  advanceBeat: () => void;
  advanceChapter: () => void;
  endGame: (endingId: string) => void;
  setDmThinking: (thinking: boolean) => void;
  addCondition: (c: ConditionId) => void;
  removeCondition: (c: ConditionId) => void;
  addItem: (i: ItemId) => void;
  removeItem: (i: ItemId) => void;
  setFlag: (key: string, value: boolean | number | string) => void;
};

type Store = GameState & GameActions;

let messageCounter = 0;
function nextId() {
  messageCounter += 1;
  return `m${messageCounter}_${Date.now().toString(36)}`;
}

export const useGameStore = create<Store>((set, get) => ({
  ...freshState(),

  startGame: () => {
    const fresh = freshState();
    fresh.status = "playing";
    fresh.chapterCheckpoint = snapshot(fresh);
    set(fresh);
  },

  resetAll: () => {
    set(freshState());
  },

  resetChapter: () => {
    const state = get();
    if (!state.chapterCheckpoint) return;
    if (state.resetsRemainingThisChapter <= 0) return;
    const restored = restore(state.chapterCheckpoint, state);
    restored.resetsRemainingThisChapter = state.resetsRemainingThisChapter - 1;
    restored.resetsRemaining = state.resetsRemaining - 1;
    restored.status = "playing";
    restored.endingId = null;
    restored.log = [
      ...state.log,
      {
        id: nextId(),
        role: "system",
        text: `🔁 Chapter ${state.chapter} reset. Resets remaining: ${restored.resetsRemaining}.`,
      },
    ];
    set(restored);
  },

  addMessage: (msg) => {
    const id = msg.id ?? nextId();
    set((s) => ({
      log: [...s.log, { ...msg, id } as ChatMessage],
    }));
    return id;
  },

  updateMessageText: (id, text) =>
    set((s) => ({
      log: s.log.map((m) => (m.id === id ? { ...m, text } : m)),
    })),

  applyEffects: (effects: Effect[]) =>
    set((s) => {
      let energy = s.energy;
      let drunkenness = s.drunkenness;
      let politicalTension = s.politicalTension;
      const stats = { ...s.stats };
      const relationships = { ...s.relationships };
      let conditions = [...s.conditions];
      let inventory = [...s.inventory];
      const flags = { ...s.flags };

      for (const e of effects) {
        switch (e.kind) {
          case "energy":
            energy = clampRange(energy + e.delta, 0, 100);
            break;
          case "drunkenness":
            drunkenness = clampRange(drunkenness + e.delta, 0, 15);
            break;
          case "politicalTension":
            politicalTension = clampRange(politicalTension + e.delta, 0, 100);
            break;
          case "relationship":
            relationships[e.who] = clampRange(
              relationships[e.who] + e.delta,
              0,
              100,
            );
            break;
          case "stat":
            stats[e.stat] = clampRange(stats[e.stat] + e.delta, 0, 20);
            break;
          case "addCondition":
            if (!conditions.includes(e.condition)) {
              conditions = [...conditions, e.condition];
            }
            break;
          case "removeCondition":
            conditions = conditions.filter((c) => c !== e.condition);
            break;
          case "addItem":
            if (!inventory.includes(e.item)) {
              inventory = [...inventory, e.item];
            }
            break;
          case "removeItem":
            inventory = inventory.filter((i) => i !== e.item);
            break;
          case "flag":
            flags[e.key] = e.value;
            break;
        }
      }

      return {
        energy,
        drunkenness,
        politicalTension,
        stats,
        relationships,
        conditions,
        inventory,
        flags,
      };
    }),

  setEncounter: (id) => set({ currentEncounterId: id }),

  markEncounterPlayed: (id) =>
    set((s) =>
      s.playedEncounters.includes(id)
        ? {}
        : { playedEncounters: [...s.playedEncounters, id] },
    ),

  advanceBeat: () =>
    set((s) => ({ beatsThisChapter: s.beatsThisChapter + 1 })),

  advanceChapter: () =>
    set((s) => {
      const next = (s.chapter + 1) as ChapterId;
      const newState: Partial<GameState> = {
        chapter: next,
        beatsThisChapter: 0,
        playedEncounters: [],
        currentEncounterId: null,
        resetsRemainingThisChapter: 3,
      };
      const checkpointSource: GameState = { ...s, ...newState } as GameState;
      newState.chapterCheckpoint = snapshot(checkpointSource);
      return newState;
    }),

  endGame: (endingId) =>
    set({ status: "ended", endingId, currentEncounterId: null }),

  setDmThinking: (thinking) => set({ isDmThinking: thinking }),

  addCondition: (c) =>
    set((s) =>
      s.conditions.includes(c)
        ? {}
        : { conditions: [...s.conditions, c] },
    ),

  removeCondition: (c) =>
    set((s) => ({ conditions: s.conditions.filter((x) => x !== c) })),

  addItem: (i) =>
    set((s) =>
      s.inventory.includes(i) ? {} : { inventory: [...s.inventory, i] },
    ),

  removeItem: (i) =>
    set((s) => ({ inventory: s.inventory.filter((x) => x !== i) })),

  setFlag: (key, value) =>
    set((s) => ({ flags: { ...s.flags, [key]: value } })),
}));

export { RELATIONSHIP_ORDER, drunkennessTier, relationshipTier };

// Dev/test hook: expose the store to Playwright (and the browser console) in
// non-production builds so an E2E driver can inspect or force state.
if (
  typeof window !== "undefined" &&
  process.env.NODE_ENV !== "production"
) {
  // @ts-expect-error attach for tests / debugging
  window.__gameStore = useGameStore;
}
