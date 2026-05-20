/**
 * round5-beadwork.ts — Beadwork content for Round 5 ("Decode the Beads").
 *
 * Three parts:
 *   1. The legend (colors + shapes and their meanings — straight from the
 *      unit's beadwork activity slide).
 *   2. The decode piece — a beadwork pattern with labeled "zones", each
 *      zone gets a single meaning word from the bank.
 *   3. The identity match — a short description of a person, plus three
 *      beadwork pieces. The class picks the one that represents them.
 *
 * EDITING GUIDE:
 *   • Each Piece has `beads` describing the visual rendering (a small grid
 *     of colored shapes), and either `zones` (for the decode piece) or
 *     just a meaning-description (for the identity-match options).
 *   • The render uses the `BeadColor` and `BeadShape` enums below. To add
 *     a new color or shape, also add a CSS swatch in the legend.
 */

export type BeadColor = "white" | "blue" | "green" | "red" | "black";
export type BeadShape = "circle" | "diamond" | "zigzag" | "triangle";

export interface BeadNode {
  row: number;
  col: number;
  color: BeadColor;
  shape: BeadShape;
}

export interface LegendEntry<T> {
  key: T;
  /** Display title for the legend row. */
  title: string;
  /** What the symbol means in Xhosa beadwork. */
  meaning: string;
}

export interface DecodeZone {
  /** Stable id for the zone target. */
  id: string;
  /** Display label for the zone (e.g. "White diamonds at the top"). */
  label: string;
  /** The meaning word the class needs to drop here. */
  correctMeaningId: string;
  /** Reveal text shown after this zone is correctly labeled. */
  why: string;
}

export interface MeaningCard {
  id: string;
  label: string;
}

export interface BeadPiece {
  id: string;
  title: string;
  /** Short prose context shown above the canvas. */
  context: string;
  beads: BeadNode[];
  /** Grid size for canvas layout. */
  cols: number;
  rows: number;
}

// ── Legend ────────────────────────────────────────────────────────────
export const COLOR_LEGEND: LegendEntry<BeadColor>[] = [
  { key: "white", title: "White", meaning: "Purity" },
  { key: "blue",  title: "Blue",  meaning: "Immersion in spirituality" },
  { key: "green", title: "Green", meaning: "Growth" },
  { key: "red",   title: "Red",   meaning: "Connection to ancestors" },
  { key: "black", title: "Black", meaning: "Married status, maturity" },
];

export const SHAPE_LEGEND: LegendEntry<BeadShape>[] = [
  { key: "diamond",  title: "Diamond",  meaning: "Celestial stars" },
  { key: "zigzag",   title: "Zig-zag",  meaning: "Rivers" },
  { key: "triangle", title: "Triangle", meaning: "Femininity" },
  { key: "circle",   title: "Round",    meaning: "A general bead — no symbolic shape" },
];

// ── Decode piece (the piece the class labels together) ────────────────
export const DECODE_PIECE: BeadPiece = {
  id: "decode-1",
  title: "A young woman's beaded collar",
  context: "This pattern is woven into a beaded collar (ingqosha) made for a young, unmarried Xhosa woman. Read it together: what is this collar saying about her?",
  cols: 9,
  rows: 5,
  beads: [
    // Row 0: white diamonds across the top (purity + stars)
    ...buildRow(0, 9, "white", "diamond"),
    // Row 1: blue zig-zag border (spirituality + rivers)
    ...buildRow(1, 9, "blue", "zigzag"),
    // Row 2-3: green circle field (growth)
    ...buildRow(2, 9, "green", "circle"),
    ...buildRow(3, 9, "green", "circle"),
    // Row 4: red triangles at the bottom (ancestors + femininity)
    ...buildRow(4, 9, "red", "triangle"),
  ],
};

export const DECODE_ZONES: DecodeZone[] = [
  {
    id: "z-top",
    label: "Top row — white diamonds",
    correctMeaningId: "mn-purity",
    why: "White beads symbolize purity; the diamond shapes are the celestial stars. Together: a piece marking the wearer as pure and watched over.",
  },
  {
    id: "z-rivers",
    label: "Second row — blue zig-zags",
    correctMeaningId: "mn-spirituality",
    why: "Blue is immersion in spirituality; the zig-zag shape is the river. Spirituality flowing like water — a common Xhosa visual metaphor.",
  },
  {
    id: "z-growth",
    label: "Middle field — green beads",
    correctMeaningId: "mn-growth",
    why: "Green is growth — the season of life this young woman is in. It fills the centre of the piece because it's what the piece is about.",
  },
  {
    id: "z-ancestors",
    label: "Bottom row — red triangles",
    correctMeaningId: "mn-ancestors",
    why: "Red signals connection to ancestors; the triangle shape signals femininity. Together: the wearer is anchored in her female ancestral line.",
  },
];

export const MEANING_CARDS: MeaningCard[] = [
  { id: "mn-purity",       label: "Purity" },
  { id: "mn-spirituality", label: "Spirituality" },
  { id: "mn-growth",       label: "Growth" },
  { id: "mn-ancestors",    label: "Ancestors" },
  // Decoys — keep the round from being a process of elimination.
  { id: "mn-maturity",     label: "Maturity / married" },
  { id: "mn-stars",        label: "Stars (decorative)" },
];

// ── Identity match (the closing question) ─────────────────────────────
export interface IdentityOption {
  id: string;
  /** Visual rendering of this beadwork piece. */
  piece: BeadPiece;
  /** What the design is "saying" — used in the reveal. */
  reads: string;
  isCorrect: boolean;
}

export const IDENTITY_PROMPT =
  "Read this person: a married Xhosa woman, deeply spiritual, who anchors her household in her ancestral line. Which beadwork piece represents her?";

export const IDENTITY_OPTIONS: IdentityOption[] = [
  {
    id: "id-A",
    isCorrect: false,
    reads: "Purity, growth, stars — this reads as a young, unmarried woman in a growth season. Not the right life stage.",
    piece: {
      id: "id-A-piece",
      title: "Piece A",
      context: "",
      cols: 5, rows: 5,
      beads: [
        ...buildRow(0, 5, "white", "diamond"),
        ...buildRow(1, 5, "green", "circle"),
        ...buildRow(2, 5, "green", "circle"),
        ...buildRow(3, 5, "white", "diamond"),
        ...buildRow(4, 5, "green", "circle"),
      ],
    },
  },
  {
    id: "id-B",
    isCorrect: true,
    reads: "Black (married, maturity) + blue (spirituality) + red triangles (ancestors + femininity). Exactly the person described.",
    piece: {
      id: "id-B-piece",
      title: "Piece B",
      context: "",
      cols: 5, rows: 5,
      beads: [
        ...buildRow(0, 5, "black", "circle"),
        ...buildRow(1, 5, "blue", "zigzag"),
        ...buildRow(2, 5, "black", "circle"),
        ...buildRow(3, 5, "blue", "zigzag"),
        ...buildRow(4, 5, "red", "triangle"),
      ],
    },
  },
  {
    id: "id-C",
    isCorrect: false,
    reads: "Heavy on green and white with stars — a young person beginning a journey. Not a married, established household keeper.",
    piece: {
      id: "id-C-piece",
      title: "Piece C",
      context: "",
      cols: 5, rows: 5,
      beads: [
        ...buildRow(0, 5, "green", "circle"),
        ...buildRow(1, 5, "white", "diamond"),
        ...buildRow(2, 5, "green", "circle"),
        ...buildRow(3, 5, "white", "diamond"),
        ...buildRow(4, 5, "green", "circle"),
      ],
    },
  },
];

function buildRow(row: number, cols: number, color: BeadColor, shape: BeadShape): BeadNode[] {
  const out: BeadNode[] = [];
  for (let c = 0; c < cols; c++) out.push({ row, col: c, color, shape });
  return out;
}
