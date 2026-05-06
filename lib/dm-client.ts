"use client";

import type { ChatMessage, GameState, StatId } from "./types";

export type DmRequest = {
  state: GameState;
  encounterId: string;
  playerAction: string;
  diceOutcome?: { success: boolean; skill: StatId; critical?: "success" | "failure" | null };
  log: ChatMessage[];
};

/**
 * Streams DM narration from /api/dm and invokes onDelta for each text chunk.
 * Returns the accumulated final string.
 */
export async function streamDm(
  req: DmRequest,
  onDelta: (chunk: string, accumulated: string) => void,
  signal?: AbortSignal,
): Promise<string> {
  const res = await fetch("/api/dm", {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(req),
    signal,
  });
  if (!res.ok || !res.body) {
    throw new Error(`dm stream failed: ${res.status}`);
  }
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let acc = "";
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    const text = decoder.decode(value, { stream: true });
    if (text) {
      acc += text;
      onDelta(text, acc);
    }
  }
  return acc;
}
