"use client";

import { useState } from "react";
import { useGameStore } from "@/lib/store";

type Props = {
  onSubmit: (text: string) => void | Promise<void>;
  placeholder?: string;
};

export default function ActionInput({ onSubmit, placeholder }: Props) {
  const [value, setValue] = useState("");
  const isThinking = useGameStore((s) => s.isDmThinking);
  const status = useGameStore((s) => s.status);
  const resetChapter = useGameStore((s) => s.resetChapter);
  const resetsRemaining = useGameStore((s) => s.resetsRemaining);
  const resetsThisChapter = useGameStore((s) => s.resetsRemainingThisChapter);

  const disabled = isThinking || status !== "playing";

  async function submit(e?: React.FormEvent) {
    e?.preventDefault();
    const text = value.trim();
    if (!text || disabled) return;
    setValue("");
    await onSubmit(text);
  }

  return (
    <form onSubmit={submit} className="flex flex-col gap-2">
      <div className="flex items-center gap-2">
        <textarea
          rows={2}
          className="pixel-input"
          placeholder={
            placeholder ?? "What does Tim do? (e.g. 'I offer Phil a beer.')"
          }
          value={value}
          onChange={(e) => setValue(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              submit();
            }
          }}
          disabled={disabled}
        />
      </div>
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          className="pixel-btn"
          onClick={() => resetChapter()}
          disabled={resetsThisChapter <= 0 || resetsRemaining <= 0}
          title={`Resets remaining (chapter): ${resetsThisChapter} · total: ${resetsRemaining}`}
        >
          ↺ Reset Chapter ({resetsRemaining})
        </button>
        <button
          type="submit"
          className="pixel-btn pixel-btn-gold"
          disabled={disabled || !value.trim()}
        >
          ➤ ACT
        </button>
      </div>
    </form>
  );
}
