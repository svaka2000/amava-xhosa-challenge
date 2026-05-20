/**
 * round1-timeline.ts — Events for Round 1 (the Timeline).
 *
 * EDITING GUIDE (for the student team):
 *   • Each entry is one event on the timeline. Keep the `year` accurate;
 *     it is what the round uses to decide the correct order.
 *   • `label` shows on the draggable card. Keep it short (≤ 5 words).
 *   • `slotLabel` shows above the slot the card belongs in. It can be a
 *     year, a range, or a short period name.
 *   • `why` is what the reveal banner says after the card is locked.
 *     One or two short sentences, drawn from the unit. No filler.
 *   • To remove or add an event, edit this list. The round adapts to
 *     whatever length the array has (5–7 events recommended).
 *   • If you change a date, also update CONTENT-NOTES.md so the source
 *     is still documented.
 */

export interface TimelineEvent {
  /** Stable identifier — do not change once shipped. */
  id: string;
  /** The numeric year used for ordering. Earlier = smaller. */
  year: number;
  /** What the slot above the timeline displays (year or period). */
  slotLabel: string;
  /** What the draggable card displays. */
  label: string;
  /** Plain-language reveal: why this event sits here. */
  why: string;
}

export const TIMELINE_EVENTS: TimelineEvent[] = [
  {
    id: "ev-1779",
    year: 1779,
    slotLabel: "1779",
    label: "First Frontier War begins",
    why: "The Xhosa Wars start in 1779 on the eastern Cape frontier. They will run, on and off, for a century — the longest sustained African resistance to European colonization.",
  },
  {
    id: "ev-1820",
    year: 1820,
    slotLabel: "1820",
    label: "British settlers arrive",
    why: "Britain ships ~4,000 settlers to the Cape's eastern frontier as a buffer against the Xhosa. Land that Xhosa people lived and grazed on is reassigned to colonists by decree.",
  },
  {
    id: "ev-1879",
    year: 1879,
    slotLabel: "1879",
    label: "Ninth (final) Frontier War ends",
    why: "After nine wars across roughly 100 years, Xhosa independence is broken. Their land becomes part of the Cape Colony under British rule.",
  },
  {
    id: "ev-1948",
    year: 1948,
    slotLabel: "1948",
    label: "Apartheid becomes law",
    why: "South Africa's National Party formalizes apartheid: a state system of racial segregation that targets Xhosa, Zulu and other African groups. Resistance moves into a new phase.",
  },
  {
    id: "ev-1961",
    year: 1961,
    slotLabel: "1961",
    label: "Umkhonto we Sizwe founded",
    why: "After peaceful protest is crushed, the ANC forms its armed wing, Umkhonto we Sizwe (MK), in December 1961. Mandela helps lead it; armed struggle becomes part of the strategy.",
  },
  {
    id: "ev-1990",
    year: 1990,
    slotLabel: "1990",
    label: "Mandela is released",
    why: "On 11 February 1990, after 27 years (10,050 days) in prison, Nelson Mandela walks free and gives his first speech as a free man. Negotiations toward democracy begin.",
  },
  {
    id: "ev-1994",
    year: 1994,
    slotLabel: "1994",
    label: "First democratic election",
    why: "South Africa holds its first non-racial democratic election. Apartheid ends as law. Mandela becomes the country's first Black president.",
  },
];
