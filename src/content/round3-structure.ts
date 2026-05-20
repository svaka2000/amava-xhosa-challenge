/**
 * round3-structure.ts — Tiles for Round 3 ("Build the Umzi").
 *
 * The student team drags labeled tiles into three tiers of a Xhosa social
 * hierarchy. Each tile knows which tier is its correct home; the round
 * doesn't care about order within a tier.
 *
 * EDITING GUIDE:
 *   • Tiers are ordered top → bottom in this list. Don't reorder them
 *     unless you also update the explanation text.
 *   • Each tile has a `correctTier` id. Wrong drops bounce.
 *   • `why` on a tile is what the reveal banner says when it locks.
 */

export interface Tier {
  id: string;
  /** Label shown above the tier. */
  label: string;
  /** Reveal text once the tier is fully populated. */
  why: string;
}

export interface StructureTile {
  id: string;
  /** Text on the draggable tile. */
  label: string;
  correctTier: string;
  /** One-line explanation that appears in the reveal. */
  why: string;
}

export const TIERS: Tier[] = [
  {
    id: "tier-1",
    label: "Top — political authority",
    why: "The chiefdom is the political umbrella: the chief governs and represents the people in matters that affect the whole group.",
  },
  {
    id: "tier-2",
    label: "Middle — lineage groups",
    why: "Clans are extended-family groups that share descent. Several clans together form a chiefdom; clan elders manage clan affairs.",
  },
  {
    id: "tier-3",
    label: "Foundation — daily life",
    why: "Umzi (the homestead) is where day-to-day Xhosa life happens — a family unit, in Ubuntu shaped by its ties to neighbours and ancestors.",
  },
];

export const STRUCTURE_TILES: StructureTile[] = [
  {
    id: "ti-chiefdom",
    label: "Chiefdom",
    correctTier: "tier-1",
    why: "The chiefdom is the political umbrella covering all clans in the community.",
  },
  {
    id: "ti-chief",
    label: "Chief",
    correctTier: "tier-1",
    why: "The chief leads the chiefdom; speaks for the people in matters between groups.",
  },
  {
    id: "ti-clans",
    label: "Clans",
    correctTier: "tier-2",
    why: "Clans are extended families that share descent — the middle layer between chiefdom and homestead.",
  },
  {
    id: "ti-elder",
    label: "Clan elder",
    correctTier: "tier-2",
    why: "Clan elders mediate clan affairs and carry oral history forward.",
  },
  {
    id: "ti-umzi",
    label: "Umzi (homestead)",
    correctTier: "tier-3",
    why: "The umzi is a family homestead — the everyday unit of Xhosa life.",
  },
  {
    id: "ti-family",
    label: "Family",
    correctTier: "tier-3",
    why: "Daily life is lived in family at the umzi: cooking, work, raising children, observing tradition.",
  },
];

/**
 * Ubuntu sentence shown after the structure is built. Connects the layers.
 */
export const STRUCTURE_UBUNTU_NOTE =
  "Ubuntu connects all three layers: a person is human through their family, their clan, and the wider chiefdom. The structure isn't a ladder of power — it's a web of belonging.";
