"use client";

import { useEffect, useRef } from "react";
import { useGameStore } from "@/lib/store";
import DiceRoll from "./DiceRoll";

export default function ChatWindow() {
  const log = useGameStore((s) => s.log);
  const isThinking = useGameStore((s) => s.isDmThinking);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [log.length, isThinking]);

  return (
    <div
      ref={scrollRef}
      className="pixel-scroll pixel-border flex max-h-[55vh] flex-col gap-3 overflow-y-auto p-4 text-[11px] leading-[1.6]"
    >
      {log.length === 0 && (
        <div className="font-pixel text-[10px] text-parchmentDark">
          The story is about to begin...
        </div>
      )}
      {log.map((m) => {
        if (m.role === "dice" && m.meta) return <DiceRoll key={m.id} meta={m.meta} />;
        if (m.role === "system") {
          return (
            <div
              key={m.id}
              className="animate-fade-in font-pixel text-[9px] text-rpgGold"
            >
              {m.text}
            </div>
          );
        }
        if (m.role === "player") {
          return (
            <div
              key={m.id}
              className="animate-fade-in self-end pixel-border-tight max-w-[85%] p-2 text-parchment"
              style={{ background: "#1c2c4a" }}
            >
              <span className="label mb-1 block">TIM</span>
              <span className="font-pixel text-[10px]">{m.text}</span>
            </div>
          );
        }
        // dm
        return (
          <div key={m.id} className="animate-fade-in">
            <span className="label">DM</span>
            <p className="mt-1 whitespace-pre-wrap font-pixel text-[10px] leading-[1.7] text-parchment">
              {m.text}
            </p>
          </div>
        );
      })}
      {isThinking && (
        <div className="animate-fade-in">
          <span className="label">DM</span>
          <p className="mt-1 font-pixel text-[10px] text-parchmentDark cursor">
            {" "}
          </p>
        </div>
      )}
    </div>
  );
}
