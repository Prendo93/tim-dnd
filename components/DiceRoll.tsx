"use client";

import type { ChatMessage } from "@/lib/types";

type Props = {
  meta: NonNullable<ChatMessage["meta"]>;
};

export default function DiceRoll({ meta }: Props) {
  const { rollResult, rollTarget, success, rollSkill, advantage } = meta;
  const color = success ? "#5fa052" : "#c0392b";
  return (
    <div
      className="pixel-border-tight my-2 inline-flex animate-fade-in items-center gap-3 p-2"
      style={{ borderColor: color }}
    >
      <div
        className="flex h-12 w-12 animate-dice-roll items-center justify-center font-pixel text-[14px]"
        style={{
          background: color,
          color: "#0d0820",
          clipPath:
            "polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)",
        }}
      >
        {rollResult}
      </div>
      <div className="flex flex-col gap-1">
        <span className="font-pixel text-[8px] text-parchmentDark">
          {rollSkill ? humanise(rollSkill) : "Roll"} CHECK · DC {rollTarget}
        </span>
        <span
          className="font-pixel text-[10px]"
          style={{ color }}
        >
          {success ? "✦ SUCCESS" : "✗ FAILURE"}
          {advantage ? ` (${advantage.toUpperCase()})` : ""}
        </span>
      </div>
    </div>
  );
}

function humanise(s: string) {
  return s.replace(/([A-Z])/g, " $1").toUpperCase();
}
