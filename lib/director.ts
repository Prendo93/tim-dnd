import { CHAPTERS, chapterById } from "./chapters";
import { ENCOUNTERS } from "./encounters";
import type { EncounterId, GameState } from "./types";

export type DirectorDecision =
  | { kind: "encounter"; id: EncounterId }
  | { kind: "chapterComplete" }
  | { kind: "gameComplete" };

export type DirectorOptions = {
  // Picks an index in [0, n). Defaults to a Math.random-backed picker.
  pick?: (n: number) => number;
};

const FINAL_CHAPTER = 5;

export function selectNextEncounter(
  state: GameState,
  options: DirectorOptions = {},
): DirectorDecision {
  const chapter = chapterById(state.chapter);
  const pick = options.pick ?? ((n: number) => Math.floor(Math.random() * n));

  const candidates = chapter.encounterIds.filter((id) => {
    if (state.playedEncounters.includes(id)) return false;
    const enc = ENCOUNTERS[id];
    if (!enc) return false;
    if (enc.preconditions && !enc.preconditions(state)) return false;
    return true;
  });

  // No candidates: chapter is exhausted in some sense.
  if (candidates.length === 0) {
    return state.chapter === FINAL_CHAPTER
      ? { kind: "gameComplete" }
      : { kind: "chapterComplete" };
  }

  // Hit min beats: chapter complete (or game complete on the final chapter).
  if (state.beatsThisChapter >= chapter.minBeats) {
    return state.chapter === FINAL_CHAPTER
      ? { kind: "gameComplete" }
      : { kind: "chapterComplete" };
  }

  const idx = Math.max(
    0,
    Math.min(candidates.length - 1, pick(candidates.length)),
  );
  return { kind: "encounter", id: candidates[idx] };
}

export { CHAPTERS };
