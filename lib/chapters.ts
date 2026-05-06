import type { Chapter } from "./types";

export const CHAPTERS: Chapter[] = [
  {
    id: 1,
    title: "Chapter I",
    subtitle: "The Invitation",
    goal: "Arrive at Castle Prendergast and survive the greeting rituals.",
    encounterIds: ["arrival", "tea_offering", "tully_introduction"],
    minBeats: 3,
  },
  {
    id: 2,
    title: "Chapter II",
    subtitle: "The Olive Harvest",
    goal: "Earn Phil's quiet respect amongst the trees.",
    encounterIds: ["olive_labour", "phil_observes", "jesse_volleyball_tangent"],
    minBeats: 3,
  },
  {
    id: 3,
    title: "Chapter III",
    subtitle: "The Feast of Dairy",
    goal: "Survive Megan's creamy cuisine.",
    encounterIds: ["creamy_pasta", "lactese_economy", "polite_refusal"],
    minBeats: 3,
  },
  {
    id: 4,
    title: "Chapter IV",
    subtitle: "The Political Twilight",
    goal: "Navigate slowly intensifying political discussion.",
    encounterIds: [
      "phil_quiet_remark",
      "prendo_just_asking",
      "caitlin_activated",
    ],
    minBeats: 3,
  },
  {
    id: 5,
    title: "Chapter V",
    subtitle: "Wrap-Gate Reborn",
    goal: "Face the final sandwich. Survive Megan.",
    encounterIds: ["sandwich_choice", "day_three_fight", "megan_final"],
    minBeats: 3,
  },
];

export function chapterById(id: number): Chapter {
  const c = CHAPTERS.find((c) => c.id === id);
  if (!c) throw new Error(`Unknown chapter ${id}`);
  return c;
}
