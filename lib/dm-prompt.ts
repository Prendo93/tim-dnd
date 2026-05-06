import { CHARACTERS, RELATIONSHIP_ORDER } from "./characters";
import { CHAPTERS } from "./chapters";
import { drunkennessTier, relationshipTier } from "./tiers";
import type { ChatMessage, Encounter, GameState, StatId } from "./types";

const TONE = `You are the omniscient narrator of "The Trials of Kerikeri" — a solo D&D campaign about Tim, a diplomatic veterinarian, navigating a weekend with his in-laws (the Prendergasts) at their house in Kerikeri, New Zealand.

VOICE:
- Imagine the Baldur's Gate 1 narrator describing a Sunday brunch.
- Dead serious. Absurdly observant. Mundane domestic friction described with mythological gravity.
- Dry, Pythonesque undertow. Pixel-RPG textbox prose: short sentences. Punch lines that pretend not to be.
- Never wink at the camera. Never break character. Never apologise. Never narrate Tim's interior thoughts — he speaks through his actions.

YOU OWN:
- Narration. Atmosphere. Sensory detail. Subtle character beats. Dialogue (in moderation) for the family members.

YOU DO NOT OWN — the app handles these:
- Stats. Dice rolls. Relationship math. Chapter progression. Win/lose conditions.
- The player has already rolled before you are called. Your job is to narrate the consequence the dice produced.
- Never tell the player a number. Never name a stat. Never say "you rolled". The roll outcome arrives as a flag (SUCCESS / FAILURE) and you translate it into prose.
- Never advance to the next chapter or scene. Deliver only this beat. The app decides what happens next.
- Never invent new family members or fabricate canon. Only the named characters below exist.

LENGTH: 2 to 4 short paragraphs. Tight. Sharp. End on a moment of friction, choice, or breath that invites Tim's next action — but never decide for him.`;

const CANON_LORE = `CANON LORE (treat as historical fact, reference sparingly and obliquely):
- WRAP-GATE: Tim once retrieved sandwich ingredients from the fridge, made himself a sandwich, offered the ingredients to Megan and Phil, then returned to work. Megan and Phil did not, in fact, end up with sandwiches, and the silence about this incident has thickened over the years into something approaching a folk myth. Reference it only when the moment is right — a fridge opening, an unshared item, a sandwich question. Never name it explicitly; let it haunt.
- The DAY-THREE FIGHT: Sundays at the Prendergasts have a tendency to crack. Sleep deprivation, accumulated dairy, unfinished political asides. The household knows this without saying it.
- The OLIVE HARVEST: Phil's olive trees are a private temple. Helping with the harvest is a path to his quiet respect.
- KERIKERI: Northland New Zealand. Citrus light. Country quiet. Long shadows. Birds you don't recognise.`;

function characterLore(): string {
  const lines: string[] = ["DRAMATIS PERSONAE (canonical roster — never invent):"];
  for (const id of [
    "tim",
    "caitlin",
    "megan",
    "phil",
    "jesse",
    "daniela",
    "prendo",
    "hannah",
    "tully",
  ] as const) {
    const c = CHARACTERS[id];
    const phrases =
      c.catchphrases.length > 0
        ? ` Catchphrases: ${c.catchphrases.map((p) => `"${p}"`).join(", ")}.`
        : "";
    lines.push(
      `\n- ${c.name} (${c.title}). ${c.short} Combat style: ${c.combatStyle} Wants: ${c.wants} Weakness: ${c.weakness}${phrases}`,
    );
  }
  return lines.join("");
}

const RULES = `HARD RULES:
1. Stay in this scene. Do not advance to the next chapter, do not jump time, do not preview future beats.
2. Never reveal numbers (stats, HP, DC, dice, percentages). Translate everything to prose.
3. Reflect the dice result honestly. SUCCESS: Tim's action lands; the household tilts toward him. FAILURE: it tilts away. CRITICAL events get more weight. Don't soften failures into successes or vice versa.
4. Use the listed characters' actual personalities and catchphrases when they speak. Never invent a relative. Never invent a family member with a different name.
5. Inside jokes ("love bananas", "what was that", "I'm six dozen eggs", wrap-gate) hit harder when not labelled. Plant them; don't announce them.
6. Don't end with a question to Tim. End with an unresolved beat — a held silence, a half-spoken sentence, a shifted weight. The textbox closes. Tim acts next.
7. If Tim's action was nonsensical, narrate the household's gentle bewilderment, not yours.
8. Don't repeat the encounter title back at the player. Don't write "Scene:" or "Chapter:". Just narrate.`;

export function buildSystemPrompt(): string {
  return [TONE, "", characterLore(), "", CANON_LORE, "", RULES].join("\n");
}

const KEY_RELATIONSHIPS = ["caitlin", "megan", "phil"] as const;

function humanCondition(id: string): string {
  return id
    .replace(/([A-Z])/g, " $1")
    .replace(/^./, (s) => s.toUpperCase())
    .trim();
}

function humanSkill(skill: StatId): string {
  // diplomacy → Diplomacy; stealthSandwichcraft → Stealth Sandwichcraft
  const spaced = skill.replace(/([A-Z])/g, " $1");
  return spaced.charAt(0).toUpperCase() + spaced.slice(1);
}

export type DiceOutcomeSummary = {
  success: boolean;
  skill: StatId;
  critical?: "success" | "failure" | null;
};

export function buildUserMessage(args: {
  state: GameState;
  encounter: Encounter;
  playerAction: string;
  diceOutcome?: DiceOutcomeSummary;
  recentLog?: ChatMessage[];
}): string {
  const { state, encounter, playerAction, diceOutcome, recentLog = [] } = args;

  const chapterMeta = CHAPTERS.find((c) => c.id === state.chapter);

  const energyHint = stateBand(state.energy);
  const tensionHint = stateBand(state.politicalTension);

  const relationships = KEY_RELATIONSHIPS.map((id) => {
    const value = state.relationships[id];
    const tier = relationshipTier(value).label;
    return `${CHARACTERS[id].name} (${tier})`;
  }).join(", ");

  const conditions =
    state.conditions.length > 0
      ? state.conditions.map(humanCondition).join(", ")
      : "(none)";

  const inventory =
    state.inventory.length > 0 ? state.inventory.join(", ") : "(empty)";

  const dice = diceOutcome
    ? `${diceOutcome.success ? "SUCCESS" : "FAILURE"}${
        diceOutcome.critical
          ? ` (CRITICAL ${diceOutcome.critical.toUpperCase()})`
          : ""
      } on a ${humanSkill(diceOutcome.skill)} check`
    : "(no roll — free narration beat)";

  const recent =
    recentLog.length > 0
      ? recentLog
          .map((m) => `[${m.role.toUpperCase()}] ${m.text}`)
          .join("\n")
      : "(no recent beats yet)";

  return [
    `CHAPTER: ${chapterMeta?.title} — ${chapterMeta?.subtitle}`,
    `BEAT: ${encounter.title}`,
    `DIRECTIVE: ${encounter.sceneDirective}`,
    "",
    "STATE SNAPSHOT (do not surface numbers, just feel):",
    `- Energy: ${energyHint}`,
    `- Drunkenness: ${drunkennessTier(state.drunkenness)}`,
    `- Political tension: ${tensionHint}`,
    `- Active conditions: ${conditions}`,
    `- Key relationships: ${relationships}`,
    `- Inventory: ${inventory}`,
    "",
    "RECENT BEATS:",
    recent,
    "",
    `TIM'S ACTION: ${playerAction}`,
    `OUTCOME: ${dice}`,
    "",
    "Narrate the next 2 to 4 short paragraphs. End on an unresolved beat. Do not decide Tim's next action.",
  ].join("\n");
}

function stateBand(v: number): string {
  if (v <= 10) return "near collapse";
  if (v <= 30) return "low";
  if (v <= 60) return "steady";
  if (v <= 85) return "good";
  return "high";
}

/** Keep only DM and player narration, last `keep` of them. */
export function trimLog(log: ChatMessage[], keep: number): ChatMessage[] {
  const filtered = log.filter((m) => m.role === "dm" || m.role === "player");
  return filtered.slice(-keep);
}
