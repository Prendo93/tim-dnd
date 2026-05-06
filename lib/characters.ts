import type { CharacterId } from "./types";

export type CharacterProfile = {
  id: CharacterId;
  name: string;
  title: string;
  short: string;
  combatStyle: string;
  wants: string;
  weakness: string;
  catchphrases: string[];
  // Hex color used for portrait fallback square
  color: string;
  // For UI ordering
  priority: number;
  // Whether to show in the relationship drawer
  trackRelationship: boolean;
};

export const CHARACTERS: Record<CharacterId, CharacterProfile> = {
  tim: {
    id: "tim",
    name: "Tim",
    title: "The Diplomat of Kerikeri",
    short:
      "A diplomatic veterinarian who loves whiskey, his dog Tully, and avoiding confrontation. Builds community through pickled vegetables.",
    combatStyle: "Community building, awkward laughter, retreating to the dog.",
    wants: "To survive the weekend with relationships intact.",
    weakness: "Conflict with Caitlin or Megan. Hates singing in public.",
    catchphrases: [],
    color: "#3a6ea5",
    priority: 0,
    trackRelationship: false,
  },
  megan: {
    id: "megan",
    name: "Megan",
    title: "Matriarch of Emotional Extremes",
    short:
      "The mother-in-law. Exuberant highs and unexpected lows. Cooks dairy-heavy meals with love.",
    combatStyle:
      "Unexpected emotional swings, mostly aimed at her own children. Tricky questions about marriage proposals.",
    wants: "To be appreciated. Sentimental gifts. A sandwich, when one is being made.",
    weakness: "Sentimental gifts melt her. Remembers the wrap-gate forever.",
    catchphrases: ["love bananas, love megan"],
    color: "#c0392b",
    priority: 1,
    trackRelationship: true,
  },
  phil: {
    id: "phil",
    name: "Phil",
    title: "The Silent Observer",
    short:
      "The father-in-law. Says little. Steals chairs, books, and tea without speaking. Wants olive harvest labour.",
    combatStyle:
      "Unassuming power moves. Surprise conservative political comments. Talking through movies.",
    wants: "Help with the olive harvest. Quiet competence.",
    weakness: "Loose singlets. Talking during a movie. A loyal nephew-figure.",
    catchphrases: ["what was that"],
    color: "#5a4a2a",
    priority: 2,
    trackRelationship: true,
  },
  caitlin: {
    id: "caitlin",
    name: "Caitlin",
    title: "The Forthright Obstetrician",
    short:
      "Tim's fiery girlfriend, an OB-GYN who does not suffer foolishness. Wields a speculum metaphorically and, on bad days, literally.",
    combatStyle:
      "Aggressive, may go physical. Direct verbal strikes. Very low tolerance for conservative talking points.",
    wants: "Tim to behave, sleep through the night, and book a Europe trip in May.",
    weakness: "Conservative political chat. Sleep deprivation. Family arguments.",
    catchphrases: [],
    color: "#e07b39",
    priority: 1,
    trackRelationship: true,
  },
  jesse: {
    id: "jesse",
    name: "Jesse",
    title: "The Volleyball Wordsmith",
    short:
      "Brother-in-law. Kind, sensitive, made volleyball his entire personality. Insists he never gets hungover.",
    combatStyle: "Wordplay, jokes, surprise volleyball monologues.",
    wants: "Tim's woodworking tools. Tim's vinyl records.",
    weakness: "Too much whiskey. Being drawn into a serious political discussion.",
    catchphrases: [],
    color: "#5fa052",
    priority: 3,
    trackRelationship: true,
  },
  daniela: {
    id: "daniela",
    name: "Daniela",
    title: "The Mothering Therapist of the Balkans",
    short:
      "Jesse's girlfriend. A Serbian/Montenegrin mental health therapist. Always offering food. Lactose-intolerant ally.",
    combatStyle: "Serbian dance moves. Disarming hospitality.",
    wants: "Lactese pills. A quiet bathroom.",
    weakness: "Lactose. Occasional bowel control.",
    catchphrases: ["I'm six dozen eggs", "as an adult"],
    color: "#7e3f9a",
    priority: 4,
    trackRelationship: true,
  },
  prendo: {
    id: "prendo",
    name: "Prendo",
    title: "The Sky-Bound Contrarian",
    short:
      "Brother-in-law (Michael). Serious, overworked sports commentary startup founder. Flies planes and gliders. Just asking questions.",
    combatStyle: "Right-leaning contrarian inquiries. 'Just asking questions.'",
    wants: "An audience. Technical respect.",
    weakness: "A genuine technical puzzle. Sharp wordplay.",
    catchphrases: [],
    color: "#3a6ea5",
    priority: 5,
    trackRelationship: true,
  },
  hannah: {
    id: "hannah",
    name: "Hannah",
    title: "The Peacemaker",
    short:
      "Prendo's wife. Caring, family-oriented. Cannot bear conflict or raised voices.",
    combatStyle: "Non-confrontational sulking. Intense quiet.",
    wants: "A sympathetic ally amidst the craziness.",
    weakness: "Anyone not getting along.",
    catchphrases: [],
    color: "#d8a7c8",
    priority: 6,
    trackRelationship: true,
  },
  tully: {
    id: "tully",
    name: "Tully",
    title: "The Wise Black-and-White Farm Dog",
    short:
      "Tim and Caitlin's dog. Smart, ball-obsessed, occasionally digs unauthorised holes. A constant source of energy regen.",
    combatStyle: "Zoomies. Accusatory sniffing. Devastating eye contact.",
    wants: "The ball. To be thrown the ball. To have the ball.",
    weakness: "Unauthorised digging incidents.",
    catchphrases: [],
    color: "#1a1208",
    priority: 7,
    trackRelationship: true,
  },
};

export const RELATIONSHIP_ORDER: CharacterId[] = [
  "caitlin",
  "megan",
  "phil",
  "jesse",
  "daniela",
  "prendo",
  "hannah",
  "tully",
];
