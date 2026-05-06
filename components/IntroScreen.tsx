"use client";

import { useGameStore } from "@/lib/store";

export default function IntroScreen() {
  const startGame = useGameStore((s) => s.startGame);
  const addMessage = useGameStore((s) => s.addMessage);

  function begin() {
    startGame();
    addMessage({
      role: "dm",
      text:
        "An invitation appears, sealed in red wax and pickled lemon. It reads:\n\n  YOU ARE SUMMONED TO CASTLE PRENDERGAST.\n  KERIKERI. THIS WEEKEND.\n  BRING WHISKEY. BRING TULLY. BRING DIPLOMACY.\n\nThe smell of olive oil and unspoken expectation drifts up from the parchment. Caitlin is already in the car.",
    });
    addMessage({
      role: "system",
      text: "Chapter I begins: The Invitation.",
    });
  }

  return (
    <div className="flex min-h-[80vh] flex-col items-center justify-center gap-6 p-6 text-center">
      <div className="font-pixel text-[14px] text-rpgGold leading-[1.7] sm:text-[18px]">
        THE TRIALS OF KERIKERI
      </div>
      <div className="font-pixel text-[8px] text-parchmentDark sm:text-[10px]">
        a solo D&D campaign
      </div>
      <div className="pixel-border-gold max-w-md p-4 font-pixel text-[10px] leading-[1.8] text-parchment">
        Tim. A weekend at the in-laws looms. Wrap-gate is still legend. Megan
        has been cooking. Phil watches the olive trees. Caitlin has not yet
        slept enough.
        <br />
        <br />
        Survive five chapters with energy above 0 and no relationship
        irreparably damaged. Earn the Sacred Nod of Approval.
        <br />
        <br />
        <span className="text-rpgGold">Reward: tickets to Operation Mincemeat.</span>
      </div>
      <button type="button" className="pixel-btn pixel-btn-gold" onClick={begin}>
        ➤ ACCEPT THE INVITATION
      </button>
    </div>
  );
}
