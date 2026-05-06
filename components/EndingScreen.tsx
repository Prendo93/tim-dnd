"use client";

import { useEffect, useState } from "react";
import { ENDINGS, type EndingId } from "@/lib/endings";
import { useGameStore } from "@/lib/store";

type Phase = "epilogue" | "credits" | "tickets";

export default function EndingScreen({ endingId }: { endingId: EndingId }) {
  const ending = ENDINGS[endingId];
  const resetAll = useGameStore((s) => s.resetAll);
  const [phase, setPhase] = useState<Phase>("epilogue");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center"
      style={{
        background:
          "radial-gradient(circle at 50% 30%, #1b1438 0%, #060414 80%)",
      }}
    >
      <div className="mx-auto flex w-full max-w-2xl flex-col items-center gap-6 p-6 text-center">
        {phase === "epilogue" && (
          <Epilogue
            ending={ending}
            onContinue={() => setPhase("credits")}
          />
        )}

        {phase === "credits" && (
          <Credits
            ending={ending}
            onDone={() =>
              setPhase(ending.awardsTickets ? "tickets" : "epilogue")
            }
            onSkip={() =>
              ending.awardsTickets ? setPhase("tickets") : null
            }
          />
        )}

        {phase === "tickets" && <TicketsReveal />}

        {phase !== "epilogue" && (
          <button
            type="button"
            className="pixel-btn pixel-btn-gold mt-4"
            onClick={() => resetAll()}
          >
            ↺ PLAY AGAIN
          </button>
        )}
      </div>
    </div>
  );
}

function Epilogue({
  ending,
  onContinue,
}: {
  ending: ReturnType<typeof getEnding>;
  onContinue: () => void;
}) {
  return (
    <>
      <div
        className="font-pixel text-[10px] sm:text-[12px]"
        style={{ color: ending.tint }}
      >
        {ending.subtitle}
      </div>
      <h1
        className="font-pixel text-[14px] sm:text-[20px] leading-[1.7]"
        style={{ color: ending.tint }}
      >
        {ending.title}
      </h1>
      <div
        className="pixel-border-gold w-full max-w-xl p-4"
        style={{ borderColor: ending.tint }}
      >
        <p className="font-pixel text-[10px] leading-[1.8] text-parchment">
          {ending.epilogue}
        </p>
      </div>
      <button
        type="button"
        className="pixel-btn pixel-btn-gold"
        onClick={onContinue}
      >
        ➤ ROLL CREDITS
      </button>
    </>
  );
}

function Credits({
  ending,
  onDone,
  onSkip,
}: {
  ending: ReturnType<typeof getEnding>;
  onDone: () => void;
  onSkip: (() => void) | null;
}) {
  // Auto-advance after the scroll completes.
  const totalDurationMs = 1200 + ending.creditsCards.length * 1400;
  useEffect(() => {
    const timer = setTimeout(onDone, totalDurationMs);
    return () => clearTimeout(timer);
  }, [onDone, totalDurationMs]);

  return (
    <>
      <div className="font-pixel text-[10px] text-parchmentDark sm:text-[12px]">
        — credits —
      </div>
      <div className="flex w-full flex-col gap-3">
        {ending.creditsCards.map((c, i) => (
          <div
            key={`${c.role}-${i}`}
            className="font-pixel text-[10px] sm:text-[11px] animate-fade-in opacity-0"
            style={{
              animationDelay: `${i * 1.4}s`,
              animationFillMode: "forwards",
            }}
          >
            <span className="text-parchmentDark">{c.role}</span>
            <span className="mx-2 text-parchmentDark/40">·</span>
            <span className="text-parchment">{c.line}</span>
          </div>
        ))}
      </div>
      {onSkip && (
        <button
          type="button"
          className="pixel-btn mt-2 text-[8px]"
          onClick={onSkip}
        >
          skip »
        </button>
      )}
    </>
  );
}

function TicketsReveal() {
  return (
    <>
      <div className="font-pixel text-[10px] text-rpgGold sm:text-[12px]">
        — also included —
      </div>
      <div className="pixel-border-gold w-full max-w-md p-5 animate-fade-in">
        <div className="flex flex-col items-center gap-3 font-pixel">
          <div className="text-[8px] tracking-[3px] text-parchmentDark">
            ★ ADMIT TWO ★
          </div>
          <div className="text-[12px] sm:text-[14px] leading-[1.7] text-rpgGold">
            OPERATION
            <br />
            MINCEMEAT
          </div>
          <div
            className="my-2 w-full border-t-2 border-dashed"
            style={{ borderColor: "#9a7a0c" }}
          />
          <div className="text-[7px] leading-[1.8] text-parchment">
            a musical, in the dark
          </div>
          <div className="text-[7px] leading-[1.8] text-parchmentDark">
            one weekend's worth of correct decisions:
            <br />
            redeemable, with love
          </div>
          <div
            className="my-2 w-full border-t-2 border-dashed"
            style={{ borderColor: "#9a7a0c" }}
          />
          <div className="text-[8px] leading-[1.7] text-parchment">
            🎂 happy birthday, Tim
          </div>
        </div>
      </div>
    </>
  );
}

function getEnding(id: EndingId) {
  return ENDINGS[id];
}
