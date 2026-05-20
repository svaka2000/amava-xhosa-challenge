/**
 * round2-distortions.ts — Triplets for Round 2 (Two Truths and a Distortion).
 *
 * Each triplet is one screen of three cards about one Xhosa topic. Two
 * cards are historically accurate; one is the distortion — a biased,
 * stereotyped, or dehumanizing claim modeled on real colonial-era framing.
 *
 * EDITING GUIDE (for the student team):
 *   • Keep distortions historically plausible — students should have to
 *     reason, not guess from clearly silly language.
 *   • Always identify the *type* of bias in `biasType` and explain in
 *     `why`. The reveal teaches what category of distortion this is.
 *   • Two of the three cards in each triplet must be `kind: "truth"` and
 *     exactly one must be `kind: "distortion"`. The correctness check
 *     enforces this at load time.
 *   • Keep card text under ~25 words so it reads at the back of the room.
 */

export type CardKind = "truth" | "distortion";

export interface DistortionCard {
  id: string;
  kind: CardKind;
  text: string;
  /** For a distortion: short label naming the bias type (e.g. "Dehumanizing language"). */
  biasType?: string;
  /** For a truth: short note on why the claim is well-supported. */
  evidence?: string;
}

export interface DistortionTriplet {
  id: string;
  topic: string;
  /** Reveal: what students learn after the card is flipped. */
  why: string;
  cards: [DistortionCard, DistortionCard, DistortionCard];
}

export const DISTORTION_TRIPLETS: DistortionTriplet[] = [
  {
    id: "tx-wars",
    topic: "The Xhosa Wars (1779–1879)",
    why: "The 1851 Cape Town Mail framed the Xhosa as 'uncivilized' to justify a century of colonial wars. The reality: nine sustained wars over 100 years show organized political and military resistance to dispossession.",
    cards: [
      {
        id: "tx-wars-a",
        kind: "truth",
        text: "Nine separate Frontier Wars were fought between the Xhosa and European colonists between 1779 and 1879.",
        evidence: "South African History Online; the period is called the 'Eastern Cape Wars of Dispossession'.",
      },
      {
        id: "tx-wars-b",
        kind: "distortion",
        text: "The Xhosa were a primitive, scattered people unable to organize real resistance to civilized British forces.",
        biasType: "Dehumanizing language; erases agency",
      },
      {
        id: "tx-wars-c",
        kind: "truth",
        text: "British colonial expansion onto Xhosa land was the main cause of the wars.",
        evidence: "The wars are titled 'wars of dispossession' precisely because they were about land being taken.",
      },
    ],
  },
  {
    id: "tx-society",
    topic: "Xhosa society and political life",
    why: "Colonial sources often described African societies as 'ungoverned' to justify imposing British rule. In fact, Xhosa society was organized — chiefdoms, clans, and homesteads (umzi) — with a clear political structure and a rich oral tradition.",
    cards: [
      {
        id: "tx-society-a",
        kind: "truth",
        text: "Xhosa political life was organized into a chiefdom that contained multiple clans, which in turn contained family homesteads called umzi.",
        evidence: "Britannica; SA History Online.",
      },
      {
        id: "tx-society-b",
        kind: "truth",
        text: "Xhosa oral tradition includes isibongo (praise poems) recited by imbongi, and intsomi (folktales) carrying history and values.",
        evidence: "Unit slide 6; SciELO on isiXhosa orality.",
      },
      {
        id: "tx-society-c",
        kind: "distortion",
        text: "Before the British arrived, Xhosa people lived in scattered, leaderless bands with no real government.",
        biasType: "'No history before us' framing; erases political structure",
      },
    ],
  },
  {
    id: "tx-mandela",
    topic: "Mandela, the ANC, and resistance",
    why: "Apartheid-era media described Mandela as a violent agitator to discredit the anti-apartheid movement. The historical record is that he led both an armed wing (MK) and, after release, a negotiated transition — both responses to a state that had outlawed peaceful protest.",
    cards: [
      {
        id: "tx-mandela-a",
        kind: "truth",
        text: "Nelson Mandela was imprisoned for 27 years for his role in the fight against apartheid.",
        evidence: "Mandela's first speech as a free man on 11 Feb 1990 references 10,050 days in prison.",
      },
      {
        id: "tx-mandela-b",
        kind: "distortion",
        text: "Mandela's imprisonment kept the country peaceful; he was an unrepentant terrorist with no plan for governing.",
        biasType: "Apartheid-state framing; ignores the negotiated transition he led after 1990",
      },
      {
        id: "tx-mandela-c",
        kind: "truth",
        text: "Umkhonto we Sizwe (MK), founded in 1961, was the armed wing of the African National Congress.",
        evidence: "The MK rally at Langa Stadium on 16 Dec 1991 marked its 30th anniversary.",
      },
    ],
  },
  {
    id: "tx-beadwork",
    topic: "Xhosa beadwork",
    why: "Tourist-trade framing strips beadwork of meaning by calling it 'just jewelry'. In fact, beadwork is a language: specific colors and shapes encode purity, spirituality, growth, ancestry, life stage, and identity.",
    cards: [
      {
        id: "tx-bw-a",
        kind: "truth",
        text: "Xhosa beadwork uses specific colors and shapes as symbols — for example, white for purity, red for ancestors.",
        evidence: "Unit slide 22; Khan Academy on the Ingqosha beaded collar.",
      },
      {
        id: "tx-bw-b",
        kind: "distortion",
        text: "Xhosa beadwork is decorative jewelry with no real meaning; designs are picked for color, not significance.",
        biasType: "Commodifying framing; strips symbolic meaning",
      },
      {
        id: "tx-bw-c",
        kind: "truth",
        text: "Beadwork is largely made by Xhosa women and can show what stage of life the wearer is in.",
        evidence: "Unit slide 21; Wataka Africa on Xhosa design.",
      },
    ],
  },
  {
    id: "tx-ubuntu",
    topic: "Ubuntu",
    why: "A common colonial framing called African collective philosophies 'primitive' to argue they held the continent back. Ubuntu — 'we are human only through the humanity of others' — is in fact a sophisticated ethical idea Mandela invoked to ground the post-apartheid transition.",
    cards: [
      {
        id: "tx-ub-a",
        kind: "truth",
        text: "Ubuntu is the idea that we are only fully human through our relationships with other people.",
        evidence: "Nelson Mandela, quoted on unit slide 14.",
      },
      {
        id: "tx-ub-b",
        kind: "truth",
        text: "Mandela invoked Ubuntu to describe how any individual achievement also belongs to the community.",
        evidence: "Direct Mandela quote on slide 14.",
      },
      {
        id: "tx-ub-c",
        kind: "distortion",
        text: "Ubuntu is a primitive superstition that prevented African societies from developing modern institutions.",
        biasType: "Civilizational hierarchy; denigrates African philosophy",
      },
    ],
  },
];
