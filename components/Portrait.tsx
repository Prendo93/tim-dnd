"use client";

import Image from "next/image";
import { useState } from "react";
import { CHARACTERS } from "@/lib/characters";
import type { CharacterId } from "@/lib/types";

type Props = {
  id: CharacterId;
  size?: number;
  showName?: boolean;
};

export default function Portrait({ id, size = 48, showName = false }: Props) {
  const profile = CHARACTERS[id];
  const [errored, setErrored] = useState(false);
  const src = `/portraits/${id}.png`;

  return (
    <div className="flex flex-col items-center gap-1">
      <div
        className="pixel-border-tight relative overflow-hidden"
        style={{ width: size, height: size, background: profile.color }}
      >
        {!errored && (
          <Image
            src={src}
            alt={profile.name}
            width={size}
            height={size}
            unoptimized
            onError={() => setErrored(true)}
            style={{
              imageRendering: "pixelated",
              width: "100%",
              height: "100%",
              objectFit: "cover",
            }}
          />
        )}
        {errored && (
          <div
            className="flex h-full w-full items-center justify-center font-pixel text-[8px]"
            style={{ color: "rgba(255,255,255,0.85)" }}
          >
            {profile.name.slice(0, 2).toUpperCase()}
          </div>
        )}
      </div>
      {showName && (
        <div className="font-pixel text-[8px] text-parchment">{profile.name}</div>
      )}
    </div>
  );
}
