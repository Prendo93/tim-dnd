"use client";

import { useEffect } from "react";
import HUD from "@/components/HUD";
import RelationshipDrawer from "@/components/RelationshipDrawer";
import ChatWindow from "@/components/ChatWindow";
import ActionInput from "@/components/ActionInput";
import IntroScreen from "@/components/IntroScreen";
import { useGameStore } from "@/lib/store";
import { encounterById, ENCOUNTERS } from "@/lib/encounters";
import { performCheck } from "@/lib/dice";

export default function Home() {
  const status = useGameStore((s) => s.status);
  const currentEncounterId = useGameStore((s) => s.currentEncounterId);
  const setEncounter = useGameStore((s) => s.setEncounter);
  const addMessage = useGameStore((s) => s.addMessage);
  const applyEffects = useGameStore((s) => s.applyEffects);
  const advanceBeat = useGameStore((s) => s.advanceBeat);

  // Phase 1: when we begin playing and have no encounter, drop into "arrival".
  useEffect(() => {
    if (status === "playing" && !currentEncounterId) {
      const arrival = ENCOUNTERS.arrival;
      setEncounter(arrival.id);
      addMessage({ role: "dm", text: arrival.narrativeIntro });
      if (arrival.onEnterEffects) applyEffects(arrival.onEnterEffects);
    }
  }, [status, currentEncounterId, setEncounter, addMessage, applyEffects]);

  async function handlePlayerAction(text: string) {
    addMessage({ role: "player", text });

    // Phase 1: hardcoded resolution. Take the encounter's first skill check,
    // roll, narrate, and apply effects. Phase 3 replaces this with the LLM.
    const enc = encounterById(currentEncounterId);
    if (!enc) {
      addMessage({
        role: "dm",
        text: "(Phase 1 stub: no current encounter — the engine awaits Phase 2.)",
      });
      return;
    }

    const check = enc.possibleSkillChecks?.[0];
    if (!check) {
      addMessage({
        role: "dm",
        text: "Your action ripples gently through the household. (No skill check on this beat.)",
      });
      advanceBeat();
      return;
    }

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
      addMessage({
        role: "dm",
        text:
          "Megan beams and tells everyone you look great. Phil makes a noise that might be approval. Tully steps on your foot in solidarity.",
      });
      if (enc.successEffects) applyEffects(enc.successEffects);
    } else {
      addMessage({
        role: "dm",
        text:
          "Megan's smile shifts by a single, devastating millimetre. The hug ends sooner than expected. Phil takes your bag without comment.",
      });
      if (enc.failEffects) applyEffects(enc.failEffects);
    }
    advanceBeat();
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
        the trials of kerikeri · a birthday card for Tim · v0.1
      </p>
    </main>
  );
}
