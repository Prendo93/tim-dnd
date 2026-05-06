"use client";

import { useState } from "react";
import { CHARACTERS, RELATIONSHIP_ORDER } from "@/lib/characters";
import { relationshipTier, useGameStore } from "@/lib/store";
import Portrait from "./Portrait";

export default function RelationshipDrawer() {
  const [open, setOpen] = useState(false);
  const relationships = useGameStore((s) => s.relationships);

  return (
    <div className="pixel-border">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="flex w-full items-center justify-between p-3 text-left"
      >
        <span className="font-pixel text-[10px] text-rpgGold">PARTY</span>
        <span className="font-pixel text-[10px] text-parchmentDark">
          {open ? "▾" : "▸"}
        </span>
      </button>
      {open && (
        <div className="border-t-2 border-parchment/40 p-3">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {RELATIONSHIP_ORDER.map((id) => {
              const profile = CHARACTERS[id];
              const value = relationships[id];
              const tier = relationshipTier(value);
              const cells = 10;
              const filled = Math.round((value / 100) * cells);
              return (
                <div key={id} className="flex items-start gap-2">
                  <Portrait id={id} size={36} />
                  <div className="flex min-w-0 flex-1 flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-pixel text-[10px] text-parchment">
                        {profile.name}
                      </span>
                      <span
                        className="font-pixel text-[7px]"
                        style={{ color: tier.color }}
                      >
                        {tier.label}
                      </span>
                    </div>
                    <div className="meter">
                      {Array.from({ length: cells }, (_, i) => (
                        <div
                          key={i}
                          className={`meter-cell ${
                            i < filled ? "filled-relationship" : ""
                          }`}
                          style={
                            i < filled
                              ? { background: tier.color }
                              : undefined
                          }
                        />
                      ))}
                    </div>
                    <span className="font-pixel text-[7px] text-parchmentDark">
                      {profile.title}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
