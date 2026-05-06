"use client";

import { useCallback, useEffect } from "react";
import HUD from "@/components/HUD";
import RelationshipDrawer from "@/components/RelationshipDrawer";
import ChatWindow from "@/components/ChatWindow";
import ActionInput from "@/components/ActionInput";
import IntroScreen from "@/components/IntroScreen";
import EndingScreen from "@/components/EndingScreen";
import { useGameStore } from "@/lib/store";
import { encounterById, ENCOUNTERS } from "@/lib/encounters";
import { performCheck, type RollOutcome } from "@/lib/dice";
import { selectNextEncounter } from "@/lib/director";
import { CHAPTERS } from "@/lib/chapters";
import { streamDm } from "@/lib/dm-client";
import { evaluateEnding, type EndingId } from "@/lib/endings";
import type { Encounter } from "@/lib/types";

export default function Home() {
  const status = useGameStore((s) => s.status);
  const endingId = useGameStore((s) => s.endingId);
  const currentEncounterId = useGameStore((s) => s.currentEncounterId);
  const setEncounter = useGameStore((s) => s.setEncounter);
  const markEncounterPlayed = useGameStore((s) => s.markEncounterPlayed);
  const addMessage = useGameStore((s) => s.addMessage);
  const updateMessageText = useGameStore((s) => s.updateMessageText);
  const applyEffects = useGameStore((s) => s.applyEffects);
  const advanceBeat = useGameStore((s) => s.advanceBeat);
  const advanceChapter = useGameStore((s) => s.advanceChapter);
  const endGame = useGameStore((s) => s.endGame);
  const setDmThinking = useGameStore((s) => s.setDmThinking);

  /** Open an encounter: mark it active, narrate the (authored) intro, apply onEnter effects. */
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
      setTimeout(() => advance(), 0);
    } else if (decision.kind === "gameComplete") {
      const endingId: EndingId = evaluateEnding(state);
      addMessage({ role: "system", text: "─── THE WEEKEND ENDS ───" });
      endGame(endingId);
    }
  }, [advanceChapter, addMessage, endGame, openEncounter]);

  useEffect(() => {
    if (status === "playing" && !currentEncounterId) {
      advance();
    }
  }, [status, currentEncounterId, advance]);

  async function handlePlayerAction(text: string) {
    addMessage({ role: "player", text });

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

    // App owns the dice. Roll first, then ask the LLM to narrate the result.
    const check = enc.possibleSkillChecks?.[0];
    let outcome: RollOutcome | null = null;
    if (check) {
      const state = useGameStore.getState();
      outcome = performCheck(state, check.skill, check.difficulty);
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
    }

    // Stream DM narration into a freshly-created message.
    const dmMessageId = addMessage({ role: "dm", text: "" });
    setDmThinking(true);
    try {
      await streamDm(
        {
          state: useGameStore.getState(),
          encounterId: enc.id,
          playerAction: text,
          diceOutcome: outcome
            ? {
                success: outcome.success,
                skill: outcome.skill,
                critical: outcome.critical,
              }
            : undefined,
          log: useGameStore.getState().log,
        },
        (_chunk, accumulated) => {
          updateMessageText(dmMessageId, accumulated);
        },
      );
    } catch {
      // Streaming failed — fall back to authored narration so the game stays playable.
      const fallback = outcome
        ? outcome.success
          ? "The action lands. The room exhales. Phil, somewhere, makes a sound that may be approval."
          : "The action does not land. There is a polite silence that costs something."
        : "A beat passes. The household reorders itself by a single millimetre.";
      updateMessageText(dmMessageId, fallback);
    } finally {
      setDmThinking(false);
    }

    // Apply mechanical effects after narration starts (they show up in the HUD as the text streams).
    if (outcome) {
      const effects = outcome.success ? enc.successEffects : enc.failEffects;
      if (effects) applyEffects(effects);
    }

    advanceBeat();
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
    <>
      <main className="mx-auto flex w-full max-w-3xl flex-col gap-3 p-3 sm:p-5">
        <HUD />
        <RelationshipDrawer />
        <ChatWindow />
        <ActionInput onSubmit={handlePlayerAction} />
        <p className="text-center font-pixel text-[7px] text-parchmentDark/60">
          the trials of kerikeri · a birthday card for Tim · v0.4
        </p>
      </main>
      {status === "ended" && endingId && (
        <EndingScreen endingId={endingId as EndingId} />
      )}
    </>
  );
}
