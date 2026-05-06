export type CharacterId =
  | "tim"
  | "caitlin"
  | "megan"
  | "phil"
  | "jesse"
  | "daniela"
  | "prendo"
  | "hannah"
  | "tully";

export type StatId =
  | "diplomacy"
  | "endurance"
  | "banter"
  | "domesticSurvival"
  | "beerWisdom"
  | "conflictResistance"
  | "communityBuilding"
  | "stealthSandwichcraft";

export type ConditionId =
  | "passiveAggressed"
  | "politicallyActivated"
  | "sulking"
  | "sociallyDrained"
  | "conflictAvoidant"
  | "lactoseCompromised"
  | "mildlySweaty"
  | "whiskeyCourage"
  | "overfed"
  | "sleepDeprived"
  | "philIsWatching"
  | "meganFeelsUnappreciated"
  | "tullyHasZoomies"
  | "sunFatigued"
  | "mildlyHungover"
  | "bloated"
  | "gastrointestinalPeril"
  | "emotionallyTrapped"
  | "tipsy";

export type ItemId =
  | "lactesePills"
  | "whiskeyFlask"
  | "dogBall"
  | "sandwichIngredients"
  | "oliveBasket"
  | "earplugs"
  | "sentimentalGift"
  | "vinylRecord"
  | "spareBlanket"
  | "teaMug";

export type Skill = StatId;

export type RelationshipTier =
  | "devoted"
  | "warm"
  | "tense"
  | "dangerous"
  | "near_collapse"
  | "irreparable";

export type ChatRole = "dm" | "player" | "system" | "dice";

export type ChatMessage = {
  id: string;
  role: ChatRole;
  text: string;
  meta?: {
    rollResult?: number;
    rollTarget?: number;
    rollSkill?: StatId;
    success?: boolean;
    advantage?: "advantage" | "disadvantage";
  };
};

export type Effect =
  | { kind: "energy"; delta: number }
  | { kind: "drunkenness"; delta: number }
  | { kind: "politicalTension"; delta: number }
  | { kind: "relationship"; who: CharacterId; delta: number }
  | { kind: "stat"; stat: StatId; delta: number }
  | { kind: "addCondition"; condition: ConditionId }
  | { kind: "removeCondition"; condition: ConditionId }
  | { kind: "addItem"; item: ItemId }
  | { kind: "removeItem"; item: ItemId }
  | { kind: "flag"; key: string; value: boolean | number | string };

export type EncounterId = string;

export type SkillCheck = {
  skill: StatId;
  difficulty: number; // DC, e.g. 10, 13, 15
  description?: string;
};

export type Encounter = {
  id: EncounterId;
  chapter: number;
  title: string;
  participants: CharacterId[];
  // Hand-authored fallback narration (used in Phase 1 before LLM, and as safety net)
  narrativeIntro: string;
  // What the LLM should aim for in this scene
  sceneDirective: string;
  possibleSkillChecks?: SkillCheck[];
  successEffects?: Effect[];
  failEffects?: Effect[];
  // Always applied when the encounter starts
  onEnterEffects?: Effect[];
  // Conditions that must be true for this encounter to be eligible
  preconditions?: (state: GameState) => boolean;
  // Tags help the chapter director pick the next beat
  tags?: string[];
};

export type ChapterId = 1 | 2 | 3 | 4 | 5;

export type Chapter = {
  id: ChapterId;
  title: string;
  subtitle: string;
  goal: string;
  encounterIds: EncounterId[];
  minBeats: number; // minimum number of encounters before chapter can advance
};

export type GameState = {
  chapter: ChapterId;
  energy: number; // 0-100
  drunkenness: number; // 0-15
  politicalTension: number; // 0-100
  stats: Record<StatId, number>; // stat scores 0-20 (D&D-ish)
  relationships: Record<CharacterId, number>; // 0-100
  conditions: ConditionId[];
  inventory: ItemId[];
  flags: Record<string, boolean | number | string>;
  log: ChatMessage[];
  currentEncounterId: EncounterId | null;
  playedEncounters: EncounterId[];
  beatsThisChapter: number;
  resetsRemaining: number; // 3 total
  resetsRemainingThisChapter: number;
  status: "intro" | "playing" | "ended";
  endingId: string | null;
  // Snapshot at start of current chapter (for reset)
  chapterCheckpoint: ChapterCheckpoint | null;
  // Whether the DM is currently streaming a response
  isDmThinking: boolean;
};

export type ChapterCheckpoint = {
  chapter: ChapterId;
  energy: number;
  drunkenness: number;
  politicalTension: number;
  stats: Record<StatId, number>;
  relationships: Record<CharacterId, number>;
  conditions: ConditionId[];
  inventory: ItemId[];
  flags: Record<string, boolean | number | string>;
  resetsRemaining: number;
};
