"use client";

import { useEffect, useRef, useState } from "react";

const TRACK_PATH = "/audio/theme.mp3";

/**
 * Drop a CC0 / public-domain RPG track at /public/audio/theme.mp3 and it'll
 * play on toggle. The component gracefully no-ops if the file is missing.
 */
export default function MusicToggle() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const [available, setAvailable] = useState(false);
  const [playing, setPlaying] = useState(false);

  useEffect(() => {
    // Probe the track once so we can hide the toggle if it's not deployed.
    fetch(TRACK_PATH, { method: "HEAD" })
      .then((r) => setAvailable(r.ok))
      .catch(() => setAvailable(false));
  }, []);

  if (!available) return null;

  function toggle() {
    const el = audioRef.current;
    if (!el) return;
    if (playing) {
      el.pause();
      setPlaying(false);
    } else {
      el.volume = 0.45;
      el.loop = true;
      el.play().then(() => setPlaying(true)).catch(() => setPlaying(false));
    }
  }

  return (
    <>
      <audio ref={audioRef} src={TRACK_PATH} preload="auto" />
      <button
        type="button"
        className="pixel-btn text-[8px]"
        onClick={toggle}
        title={playing ? "Mute music" : "Play music"}
      >
        {playing ? "♪ ON" : "♪ OFF"}
      </button>
    </>
  );
}
