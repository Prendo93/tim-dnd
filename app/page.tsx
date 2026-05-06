"use client";

import { useCallback, useEffect } from "react";
import HUD from "@/components/HUD";
import RelationshipDrawer from "@/components/RelationshipDrawer";
import ChatWindow from "@/components/ChatWindow";
import ActionInput from "@/components/ActionInput";
import IntroScreen from "@/components/IntroScreen";
import { useGameStore } from "@/lib/store";
import { encounterById, ENCOUNTERS } from "@/lib/encounters";
import { performCheck } from "@/lib/dice";
import { selectNextEncounter } from "@/lib/director";
import { CHAPTERS } from "@/lib/chapters";
import type { Encounter } from "@/lib/types";

export default function Home() {
  const status = useGameStore((s) => s.status);
  const currentEncounterId = useGameStore((s) => s.currentEncounterId);
  const setEncounter = useGameStore((s) => s.setEncounter);
  const markEncounterPlayed = useGameStore((s) => s.markEncounterPlayed);
  const addMessage = useGameStore((s) => s.addMessage);
  const applyEffects = useGameStore((s) => s.applyEffects);
  const advanceBeat = useGameStore((s) => s.advanceBeat);
  const advanceChapter = useGameStore((s) => s.advanceChapter);
  const endGame = useGameStore((s) => s.endGame);

  /** Open an encounter: mark it active, narrate the intro, apply onEnter effects. */
  const openEncounter = useCallback(
    (enc: Encounter) => {
      setEncounter(enc.id);
      markEncounterPlayed(enc.id);
      addMessage({ role: "dm", text: enc.narrativeIntro });
      if (enc.onEnterEffects) applyEffects(enc.onEnterEffects);
    },
    [setEncounter, markEncounterPlayed, addMessage, applyEffects],
  );

  /** Ask the director for the next beat and act on it. */
  const advance = useCallback(() => {
    const state = useGameStore.getState();
    const decision = selectNextEncounter(state);
    if (decision.kind === "encounter") {
      const enc = ENCOUNTERS[decision.id];
      if (!enc) {
        addMessage({
          role: "system",
          text: `(missing encounter ${decision.id} — check encounter db)`,
        });
        return;
      }
      openEncounter(enc);
    } else if (decision.kind === "chapterComplete") {
      const next = (state.chapter + 1) as 1 | 2 | 3 | 4 | 5;
      const nextMeta = CHAPTERS.find((c) => c.id === next);
      addMessage({
        role: "system",
        text: `─── ${nextMeta?.title}: ${nextMeta?.subtitle} ───`,
      });
      advanceChapter();
      // Recurse into the new chapter's first beat.
      // Defer to the next tick so the chapter advance is visible in state.
      setTimeout(() => advance(), 0);
    } else if (decision.kind === "gameComplete") {
      // Phase 4 picks the actual ending; Phase 2 just signals completion.
      addMessage({
        role: "system",
        text: "─── THE WEEKEND ENDS ───",
      });
      addMessage({
        role: "dm",
        text: "The bags are in the car. Tully sits in the front seat with the dignity of a survivor. The driveway recedes. Phil lifts a single hand. Megan waves until the road bends.",
      });
      endGame("placeholder");
    }
  }, [advanceChapter, addMessage, endGame, openEncounter]);

  // Kick the director when we transition into 'playing' with no current encounter.
  useEffect(() => {
    if (status === "playing" && !currentEncounterId) {
      advance();
    }
  }, [status, currentEncounterId, advance]);

  async function handlePlayerAction(text: string) {
    addMessage({ role: "player", text });

    // Phase 2: still hardcoded resolution per encounter. Phase 3 hands narration to the LLM.
    const enc = encounterById(currentEncounterId);
    if (!enc) {
      addMessage({
        role: "dm",
        text: "The moment passes. Someone, somewhere, opens a fridge.",
      });
      advanceBeat();
      advance();
      return;
    }

    const check = enc.possibleSkillChecks?.[0];
    if (check) {
      const state = useGameStore.getState();
      const outcome = performCheck(state, check.skill, check.difficulty);
      addMessage({
        role: "dice",
        text: `Rolled ${outcome.raw} (${
          outcome.modifier >= 0 ? "+" : ""
        }${outcome.modifier}) vs DC ${outcome.target}`,
        meta: {
          rollResult: outcome.raw,
          rollTarget: outcome.target,
          rollSkill: outcome.skill,
          success: outcome.success,
        },
      });
      if (outcome.success) {
        addMessage({ role: "dm", text: phase2Resolve(enc, true) });
        if (enc.successEffects) applyEffects(enc.successEffects);
      } else {
        addMessage({ role: "dm", text: phase2Resolve(enc, false) });
        if (enc.failEffects) applyEffects(enc.failEffects);
      }
    } else {
      addMessage({ role: "dm", text: phase2Resolve(enc, true) });
    }

    advanceBeat();
    // Move on to the next beat.
    advance();
  }

  if (status === "intro") {
    return (
      <main className="mx-auto w-full max-w-2xl">
        <IntroScreen />
      </main>
    );
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-col gap-3 p-3 sm:p-5">
      <HUD />
      <RelationshipDrawer />
      <ChatWindow />
      <ActionInput onSubmit={handlePlayerAction} />
      <p className="text-center font-pixel text-[7px] text-parchmentDark/60">
        the trials of kerikeri · a birthday card for Tim · v0.2
      </p>
    </main>
  );
}

/** Phase 2 placeholder narration. Phase 3 replaces this with a streamed LLM response. */
function phase2Resolve(enc: Encounter, success: boolean): string {
  if (success) {
    return [
      `Your action lands. ${enc.title} resolves cleanly.`,
      "Someone exhales. The room returns to a manageable temperature.",
    ].join(" ");
  }
  return [
    `Things tilt. ${enc.title} did not go to plan.`,
    "There is a small, polite, devastating silence.",
  ].join(" ");
}
