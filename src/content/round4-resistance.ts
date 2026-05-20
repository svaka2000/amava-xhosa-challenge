/**
 * round4-resistance.ts — Matching rows for Round 4 ("Resistance Match").
 *
 * Each row has an "anchor" (a resistance moment) and two slots: a strategy
 * and a key figure. The class drags strategy/figure cards from a shared
 * bank into the correct rows.
 *
 * EDITING GUIDE:
 *   • An anchor is the labeled row — it stays in place.
 *   • `correctStrategyId` and `correctFigureId` point at the cards that
 *     belong on that row.
 *   • The strategy and figure card pools below MUST contain exactly the
 *     answers used in the rows, plus optional decoys (the round still
 *     scores correctly with decoys present).
 */

export interface ResistanceAnchor {
  id: string;
  /** Display label: the resistance moment / event / image-described scene. */
  label: string;
  /** Period or year. */
  when: string;
  /** Short scene description, drawn from the unit. */
  detail: string;
  correctStrategyId: string;
  correctFigureId: string;
  /** Reveal: one-line contrast vs the other rows. */
  contrast: string;
}

export interface MatchCard {
  id: string;
  label: string;
  /** Optional caption — appears small under the label. */
  hint?: string;
}

export const ANCHORS: ResistanceAnchor[] = [
  {
    id: "an-frontier",
    label: "Xhosa Frontier Wars",
    when: "1779–1879",
    detail: "A century of armed resistance to colonial dispossession on the eastern Cape frontier.",
    correctStrategyId: "st-anticolonial",
    correctFigureId: "fig-maqoma",
    contrast: "Anti-colonial armed resistance against a settler frontier — earlier than, and different in kind from, the apartheid-era armed struggle.",
  },
  {
    id: "an-saltmarch",
    label: "Salt March",
    when: "1930",
    detail: "Gandhi leads followers on the Salt March to defy the British Salt Laws.",
    correctStrategyId: "st-nonviolent",
    correctFigureId: "fig-gandhi",
    contrast: "Nonviolent civil disobedience: the moral force of mass refusal, not arms.",
  },
  {
    id: "an-mk",
    label: "Umkhonto we Sizwe (MK)",
    when: "1961–1990",
    detail: "The ANC's armed wing; formed after peaceful avenues to ending apartheid were closed.",
    correctStrategyId: "st-armed",
    correctFigureId: "fig-tambo",
    contrast: "Armed struggle within apartheid South Africa — a deliberate strategic shift after Sharpeville and the banning of the ANC.",
  },
  {
    id: "an-release",
    label: "Mandela's 1990 release",
    when: "11 Feb 1990",
    detail: "After 27 years (10,050 days) in prison, Mandela walks free and gives his first speech as a free man.",
    correctStrategyId: "st-negotiated",
    correctFigureId: "fig-mandela",
    contrast: "Negotiated transition: armed struggle didn't end with a battlefield victory but with talks that led to the 1994 vote.",
  },
];

export const STRATEGY_CARDS: MatchCard[] = [
  { id: "st-anticolonial", label: "Anti-colonial armed resistance", hint: "Defending land against settler expansion" },
  { id: "st-nonviolent",   label: "Nonviolent civil disobedience", hint: "Mass refusal of unjust law" },
  { id: "st-armed",        label: "Armed struggle",                hint: "Sabotage and military action against the state" },
  { id: "st-negotiated",   label: "Negotiated transition",         hint: "Talks leading to a new political order" },
];

export const FIGURE_CARDS: MatchCard[] = [
  { id: "fig-maqoma",  label: "Chief Maqoma",   hint: "Xhosa chief & frontier-war leader" },
  { id: "fig-gandhi",  label: "Mahatma Gandhi", hint: "Leader of Indian independence movement" },
  { id: "fig-tambo",   label: "Oliver Tambo",   hint: "ANC president-in-exile, led the movement during the armed-struggle years" },
  { id: "fig-mandela", label: "Nelson Mandela", hint: "First democratically-elected president of South Africa" },
];
