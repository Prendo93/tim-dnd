import type { Encounter, EncounterId, GameState } from "./types";

/**
 * Encounter database for all five chapters of The Trials of Kerikeri.
 *
 * Each encounter ships:
 *  - narrativeIntro: hand-authored fallback used before the LLM is wired in,
 *    and as a safety net when streaming fails.
 *  - sceneDirective: the directive injected into the DM's system prompt for
 *    this beat (Phase 3).
 *  - possibleSkillChecks / successEffects / failEffects: deterministic
 *    mechanics owned by the app, not the LLM.
 *  - preconditions: optional gate; the director skips encounters that fail.
 */
export const ENCOUNTERS: Record<EncounterId, Encounter> = {
  // ─────────────────────────────────────────────────────────────────────────
  // CHAPTER I — The Invitation
  // ─────────────────────────────────────────────────────────────────────────
  arrival: {
    id: "arrival",
    chapter: 1,
    title: "The Arrival",
    participants: ["megan", "phil", "caitlin", "tully"],
    narrativeIntro:
      "The car door clunks shut. Kerikeri sun. Citrus and silent judgement. Megan emerges from the front porch with her arms wide and an expression that could mean six different things. Phil is already halfway to your boot, eyeing the bags. Tully is doing a low, dignified circle of greeting.",
    sceneDirective:
      "Establish the arrival. Megan offers a long hug. Phil quietly relocates a bag. Caitlin watches everyone for a fraction of a second too long. End on a moment where Tim must decide how to greet Megan.",
    onEnterEffects: [{ kind: "energy", delta: -2 }],
    possibleSkillChecks: [
      {
        skill: "diplomacy",
        difficulty: 12,
        description: "Greet Megan warmly without setting off the matriarch alarm.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "megan", delta: 4 },
      { kind: "relationship", who: "phil", delta: 2 },
    ],
    failEffects: [
      { kind: "relationship", who: "megan", delta: -3 },
      { kind: "addCondition", condition: "passiveAggressed" },
    ],
    tags: ["greeting", "tutorial"],
  },

  tea_offering: {
    id: "tea_offering",
    chapter: 1,
    title: "The Tea Offering",
    participants: ["megan", "phil"],
    narrativeIntro:
      "Megan asks if anyone wants a cup of tea. The kettle is already on. There is a correct answer to this question. There are several incorrect ones. Phil is in his armchair, pretending to read.",
    sceneDirective:
      "A polite trap: 'cup of tea?' is a load-bearing social act. Tim must accept gracefully, refuse gracefully, or offer to make it himself. Phil's tea preferences are mysterious and absolute.",
    possibleSkillChecks: [
      {
        skill: "domesticSurvival",
        difficulty: 11,
        description: "Navigate the tea ritual without unintended consequences.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "megan", delta: 3 },
      { kind: "energy", delta: 4 },
      { kind: "addItem", item: "teaMug" },
    ],
    failEffects: [
      { kind: "relationship", who: "megan", delta: -2 },
      { kind: "addCondition", condition: "passiveAggressed" },
    ],
    tags: ["domestic"],
  },

  tully_introduction: {
    id: "tully_introduction",
    chapter: 1,
    title: "Tully Settles In",
    participants: ["tully", "phil"],
    narrativeIntro:
      "Tully has located the back door, the cat, the cat's food, three hidden socks, and one possibly-buried bone. She presents you with a tennis ball that is no longer fully a tennis ball. Phil, from his armchair, grunts something that could be approval or weather commentary.",
    sceneDirective:
      "A warm scene with Tully. Tim can play, scold, or introduce her formally to Phil. Tully restores energy when interacted with kindly. Light, joyful, very brief.",
    possibleSkillChecks: [
      {
        skill: "communityBuilding",
        difficulty: 10,
        description: "Use Tully to build a small bridge with Phil.",
      },
    ],
    successEffects: [
      { kind: "energy", delta: 8 },
      { kind: "relationship", who: "phil", delta: 3 },
      { kind: "relationship", who: "tully", delta: 2 },
      { kind: "addItem", item: "dogBall" },
    ],
    failEffects: [
      { kind: "energy", delta: -2 },
      { kind: "relationship", who: "phil", delta: -1 },
    ],
    tags: ["dog", "warm"],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // CHAPTER II — The Olive Harvest
  // ─────────────────────────────────────────────────────────────────────────
  olive_labour: {
    id: "olive_labour",
    chapter: 2,
    title: "The Olive Labour",
    participants: ["phil", "jesse"],
    narrativeIntro:
      "Phil hands you a bucket and points, wordlessly, at a tree. Jesse is somewhere in the rows, narrating an imaginary volleyball play. The sun has already decided things. There is no shade strategy.",
    sceneDirective:
      "Outdoor labour. Tim must show endurance and willingness. Phil is observing. Jesse keeps trying to engage in wordplay. Mild sweat is inevitable.",
    onEnterEffects: [
      { kind: "addCondition", condition: "mildlySweaty" },
      { kind: "energy", delta: -6 },
    ],
    possibleSkillChecks: [
      {
        skill: "endurance",
        difficulty: 12,
        description: "Outlast the row without suggesting a break.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "phil", delta: 5 },
      { kind: "addItem", item: "oliveBasket" },
    ],
    failEffects: [
      { kind: "addCondition", condition: "sunFatigued" },
      { kind: "energy", delta: -6 },
      { kind: "relationship", who: "phil", delta: -1 },
    ],
    tags: ["outdoor", "phil-quest"],
  },

  phil_observes: {
    id: "phil_observes",
    chapter: 2,
    title: "Phil Observes",
    participants: ["phil"],
    narrativeIntro:
      "Phil has been watching you for an unspecified amount of time. He says nothing. The silence has weight. Eventually he says: 'what was that.' He may be referring to a bird, a sound, a thought, or your technique.",
    sceneDirective:
      "Phil's quiet observation. He may speak as little as four words. Tim's response shapes the rest of the day. Tim can ignore, engage, deflect, or compliment a tree.",
    possibleSkillChecks: [
      {
        skill: "diplomacy",
        difficulty: 13,
        description: "Decode and respond to Phil's 'what was that' correctly.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "phil", delta: 6 },
      { kind: "flag", key: "phil_noticed", value: true },
    ],
    failEffects: [
      { kind: "relationship", who: "phil", delta: -2 },
      { kind: "addCondition", condition: "philIsWatching" },
    ],
    tags: ["phil-quest", "subtle"],
  },

  jesse_volleyball_tangent: {
    id: "jesse_volleyball_tangent",
    chapter: 2,
    title: "Jesse's Volleyball Tangent",
    participants: ["jesse"],
    narrativeIntro:
      "Jesse, holding two olives, says: 'Bro, this is exactly like a side-out scenario.' He is fully committed. The trees have become a metaphor. He produces, from nowhere, an analogy involving libero rotation.",
    sceneDirective:
      "Jesse is fully on volleyball. Tim can engage with banter, redirect, or pretend to understand. Wordplay is the dominant currency. Banter rolls feel right here.",
    possibleSkillChecks: [
      {
        skill: "banter",
        difficulty: 12,
        description: "Match Jesse's wordplay without inviting a thirty-minute monologue.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "jesse", delta: 5 },
      { kind: "energy", delta: 3 },
    ],
    failEffects: [
      { kind: "relationship", who: "jesse", delta: -1 },
      { kind: "energy", delta: -4 },
    ],
    tags: ["banter", "jesse"],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // CHAPTER III — The Feast of Dairy
  // ─────────────────────────────────────────────────────────────────────────
  creamy_pasta: {
    id: "creamy_pasta",
    chapter: 3,
    title: "Megan's Creamy Pasta",
    participants: ["megan", "daniela"],
    narrativeIntro:
      "Megan has prepared what she calls 'just a little something.' It contains, by volume, more cream than pasta. She is watching for your reaction. Daniela, beside you, makes the smallest, most diplomatic eye contact in the history of the Balkans.",
    sceneDirective:
      "A dairy ambush. Tim must eat enough to honour Megan, manage his lactose situation, and possibly trade a quiet glance with Daniela. Refusing is dangerous.",
    onEnterEffects: [{ kind: "addCondition", condition: "emotionallyTrapped" }],
    possibleSkillChecks: [
      {
        skill: "endurance",
        difficulty: 13,
        description: "Constitution save vs. cream sauce.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "megan", delta: 5 },
      { kind: "relationship", who: "daniela", delta: 2 },
    ],
    failEffects: [
      { kind: "addCondition", condition: "lactoseCompromised" },
      { kind: "addCondition", condition: "bloated" },
      { kind: "energy", delta: -8 },
    ],
    tags: ["dairy", "megan"],
  },

  lactese_economy: {
    id: "lactese_economy",
    chapter: 3,
    title: "The Lactese Economy",
    participants: ["daniela"],
    narrativeIntro:
      "Daniela leans toward you with the conspiratorial calm of a black-market diplomat. 'I'm six dozen eggs,' she says. 'But also — do you have any Lactese pills.'",
    sceneDirective:
      "A trade scene. Daniela offers companionship in exchange for Lactese. Community-building roll. Possible pact formed. Daniela's catchphrases must appear naturally if she speaks.",
    possibleSkillChecks: [
      {
        skill: "communityBuilding",
        difficulty: 10,
        description: "Trade Lactese for goodwill.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "daniela", delta: 8 },
      { kind: "addItem", item: "lactesePills" },
      { kind: "flag", key: "daniela_pact", value: true },
    ],
    failEffects: [{ kind: "relationship", who: "daniela", delta: -2 }],
    tags: ["trade", "alliance"],
  },

  polite_refusal: {
    id: "polite_refusal",
    chapter: 3,
    title: "The Polite Refusal",
    participants: ["megan", "phil"],
    narrativeIntro:
      "Megan begins to plate seconds. The kitchen smells of butter and emotional consequence. Phil reads the back of a bottle of olive oil with intense concentration.",
    sceneDirective:
      "Tim must decline gracefully or accept and pay the price. Megan reads any refusal at three semantic depths. Phil may quietly sympathise, but only if no one notices.",
    possibleSkillChecks: [
      {
        skill: "diplomacy",
        difficulty: 14,
        description: "Refuse seconds without injuring Megan's spirit.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "megan", delta: 2 },
      { kind: "energy", delta: 3 },
    ],
    failEffects: [
      { kind: "relationship", who: "megan", delta: -5 },
      { kind: "addCondition", condition: "meganFeelsUnappreciated" },
    ],
    tags: ["dairy", "refusal"],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // CHAPTER IV — The Political Twilight
  // ─────────────────────────────────────────────────────────────────────────
  phil_quiet_remark: {
    id: "phil_quiet_remark",
    chapter: 4,
    title: "Phil's Quiet Remark",
    participants: ["phil", "caitlin"],
    narrativeIntro:
      "Phil, mid-pour of wine, says something quiet about 'these days.' It could be a weather observation. It is not. Caitlin's eyes do a thing.",
    sceneDirective:
      "Phil has dropped a soft conservative remark. Tim must avoid agreement, avoid disagreement, avoid eye contact with Caitlin, and ideally pivot. Political tension increases regardless.",
    onEnterEffects: [{ kind: "politicalTension", delta: 15 }],
    possibleSkillChecks: [
      {
        skill: "conflictResistance",
        difficulty: 13,
        description: "Pivot the conversation away without a wound.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "phil", delta: 1 },
      { kind: "relationship", who: "caitlin", delta: 2 },
    ],
    failEffects: [
      { kind: "politicalTension", delta: 10 },
      { kind: "relationship", who: "caitlin", delta: -3 },
      { kind: "addCondition", condition: "politicallyActivated" },
    ],
    tags: ["political"],
  },

  prendo_just_asking: {
    id: "prendo_just_asking",
    chapter: 4,
    title: "Just Asking Questions",
    participants: ["prendo", "caitlin", "hannah"],
    narrativeIntro:
      "Prendo has poured a second whiskey. He says, 'I'm just asking questions, mate.' He is not. Hannah looks at the ceiling. Caitlin's hand finds the table.",
    sceneDirective:
      "Prendo is in full contrarian mode. Hannah dreads the next minute. Caitlin is loading. Tim can disarm with a technical puzzle, sharp wordplay, or whiskey diplomacy. Each fails differently.",
    onEnterEffects: [{ kind: "politicalTension", delta: 15 }],
    possibleSkillChecks: [
      {
        skill: "banter",
        difficulty: 14,
        description: "Defuse Prendo with wordplay or a technical pivot.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "prendo", delta: 4 },
      { kind: "relationship", who: "hannah", delta: 4 },
      { kind: "politicalTension", delta: -8 },
    ],
    failEffects: [
      { kind: "politicalTension", delta: 15 },
      { kind: "relationship", who: "hannah", delta: -3 },
      { kind: "addCondition", condition: "politicallyActivated" },
    ],
    tags: ["political", "prendo"],
  },

  caitlin_activated: {
    id: "caitlin_activated",
    chapter: 4,
    title: "Caitlin Activated",
    participants: ["caitlin", "megan"],
    narrativeIntro:
      "Caitlin sets her glass down. The glass agrees with her decision. She exhales the exhale of a woman who has, professionally, delivered babies in worse conditions.",
    sceneDirective:
      "Caitlin is approaching combat stance. Tim must stand with her without escalating. Megan watches, weighing whether to protect or attack. Tim's relationship with Caitlin is the load-bearing relationship of the entire game.",
    preconditions: (s: GameState) => s.politicalTension >= 30,
    onEnterEffects: [{ kind: "politicalTension", delta: 5 }],
    possibleSkillChecks: [
      {
        skill: "diplomacy",
        difficulty: 15,
        description: "Stand with Caitlin without becoming a co-belligerent.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "caitlin", delta: 8 },
      { kind: "relationship", who: "megan", delta: -1 },
      { kind: "politicalTension", delta: -10 },
    ],
    failEffects: [
      { kind: "relationship", who: "caitlin", delta: -10 },
      { kind: "politicalTension", delta: 20 },
    ],
    tags: ["political", "caitlin"],
  },

  // ─────────────────────────────────────────────────────────────────────────
  // CHAPTER V — Wrap-Gate Reborn
  // ─────────────────────────────────────────────────────────────────────────
  sandwich_choice: {
    id: "sandwich_choice",
    chapter: 5,
    title: "The Sandwich Choice",
    participants: ["megan", "phil", "caitlin"],
    narrativeIntro:
      "You open the fridge. Cheddar. Tomato. Bread. The light is biblical. Behind you, Megan moves through the kitchen with the soft footstep of unspoken expectation. Phil is not in the room. He is, somehow, also in the room.",
    sceneDirective:
      "The legendary wrap-gate moment, reborn. Tim must choose: make for everyone, make for self, ask, delay, or weaponise the sandwich. Whatever he chooses, the room will feel it. Reference 'wrap-gate' implicitly.",
    possibleSkillChecks: [
      {
        skill: "stealthSandwichcraft",
        difficulty: 13,
        description: "Execute the sandwich with full social awareness.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "megan", delta: 6 },
      { kind: "relationship", who: "phil", delta: 4 },
      { kind: "flag", key: "wrap_gate_redeemed", value: true },
    ],
    failEffects: [
      { kind: "relationship", who: "megan", delta: -8 },
      { kind: "addCondition", condition: "meganFeelsUnappreciated" },
      { kind: "flag", key: "wrap_gate_compounded", value: true },
    ],
    tags: ["legendary", "wrap-gate"],
  },

  day_three_fight: {
    id: "day_three_fight",
    chapter: 5,
    title: "The Day-Three Fight",
    participants: ["megan", "caitlin", "hannah", "jesse"],
    narrativeIntro:
      "It is Sunday. Everyone has slept badly. A cupboard slams that no one slammed. A small comment lands too sharp. The air thickens. Tully retreats to her bed and looks at you with mild concern.",
    sceneDirective:
      "The inevitable Sunday flare-up. Three threads are about to converge: a Megan-Caitlin tension, a Hannah-bystander quiet damage event, and a Jesse-attempts-a-joke beat. Tim must pick which to defuse first.",
    onEnterEffects: [
      { kind: "addCondition", condition: "sleepDeprived" },
      { kind: "energy", delta: -10 },
    ],
    possibleSkillChecks: [
      {
        skill: "diplomacy",
        difficulty: 15,
        description: "Defuse the three-front Sunday flare without taking sides.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "caitlin", delta: 5 },
      { kind: "relationship", who: "hannah", delta: 4 },
      { kind: "politicalTension", delta: -15 },
    ],
    failEffects: [
      { kind: "relationship", who: "caitlin", delta: -6 },
      { kind: "relationship", who: "megan", delta: -4 },
      { kind: "relationship", who: "hannah", delta: -4 },
    ],
    tags: ["legendary", "day3"],
  },

  megan_final: {
    id: "megan_final",
    chapter: 5,
    title: "Megan, Matriarch of Emotional Extremes",
    participants: ["megan"],
    narrativeIntro:
      "The bags are by the door. Megan is suddenly everywhere — handing you leftovers in three different containers, asking when you'll next visit, pressing a banana into your hand. 'Love bananas,' she says. Her eyes are glassy. The weekend's accounting is being tallied in real time.",
    sceneDirective:
      "Final boss: Megan. Not combative — emotional. She may launch Banana Invocation, Sudden Sentimentality, Unspoken Disappointment, or 'It's Fine.' Tim's choice here decides the ending. Sentimental gifts melt her. Sandwich callbacks land hard.",
    possibleSkillChecks: [
      {
        skill: "communityBuilding",
        difficulty: 14,
        description: "Close the weekend with grace.",
      },
    ],
    successEffects: [
      { kind: "relationship", who: "megan", delta: 10 },
      { kind: "energy", delta: 4 },
      { kind: "flag", key: "megan_loves_you", value: true },
    ],
    failEffects: [
      { kind: "relationship", who: "megan", delta: -10 },
      { kind: "addCondition", condition: "meganFeelsUnappreciated" },
    ],
    tags: ["legendary", "boss", "megan"],
  },
};

export function encounterById(id: EncounterId | null): Encounter | null {
  if (!id) return null;
  return ENCOUNTERS[id] ?? null;
}
