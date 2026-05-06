"use client";

import { useGameStore, drunkennessTier } from "@/lib/store";
import { CHAPTERS } from "@/lib/chapters";
import MusicToggle from "./MusicToggle";

type MeterProps = {
  label: string;
  value: number;
  max: number;
  cells?: number;
  cellClass: string;
  hint?: string;
};

function Meter({ label, value, max, cells = 10, cellClass, hint }: MeterProps) {
  const filledCount = Math.round((value / max) * cells);
  return (
    <div className="flex flex-col gap-1">
      <div className="flex items-baseline justify-between">
        <span className="label">{label}</span>
        <span className="font-pixel text-[8px] text-parchmentDark">
          {hint ?? `${value}/${max}`}
        </span>
      </div>
      <div className="meter">
        {Array.from({ length: cells }, (_, i) => (
          <div
            key={i}
            className={`meter-cell ${i < filledCount ? cellClass : ""}`}
          />
        ))}
      </div>
    </div>
  );
}

export default function HUD() {
  const energy = useGameStore((s) => s.energy);
  const drunkenness = useGameStore((s) => s.drunkenness);
  const politicalTension = useGameStore((s) => s.politicalTension);
  const chapter = useGameStore((s) => s.chapter);
  const conditions = useGameStore((s) => s.conditions);
  const resetsRemaining = useGameStore((s) => s.resetsRemaining);
  const chapterMeta = CHAPTERS.find((c) => c.id === chapter);

  return (
    <div className="pixel-border flex flex-col gap-3 p-3">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="font-pixel text-[10px] text-rpgGold">
          {chapterMeta?.title}: {chapterMeta?.subtitle}
        </div>
        <div className="flex items-center gap-2">
          <MusicToggle />
          <div className="font-pixel text-[8px] text-parchmentDark">
            ↺ {resetsRemaining}
          </div>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
        <Meter
          label="Energy"
          value={energy}
          max={100}
          cellClass="filled-energy"
        />
        <Meter
          label="Drunkenness"
          value={drunkenness}
          max={15}
          cells={15}
          cellClass="filled-drunk"
          hint={drunkennessTier(drunkenness)}
        />
        <Meter
          label="Political Tension"
          value={politicalTension}
          max={100}
          cellClass="filled-tension"
        />
      </div>
      {conditions.length > 0 && (
        <div className="flex flex-wrap gap-1">
          {conditions.map((c) => (
            <span key={c} className="chip chip-bad font-pixel">
              {humanCondition(c)}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function humanCondition(id: string): string {
  return id
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}
