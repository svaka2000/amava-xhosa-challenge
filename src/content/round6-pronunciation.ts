/**
 * round6-pronunciation.ts — Words for Round 6 ("Pronounce It").
 *
 * Round 6 is a class-pronunciation game. The host shows a Xhosa word
 * full-screen. Students raise their hands and try saying it. The host
 * picks a student to attempt, then clicks "Reveal" to show the
 * anglicized pronunciation, the meaning, and (when relevant) a note on
 * the Xhosa click consonants involved. Whoever gets it right earns a
 * piece of candy in real life; the host may also award a team point.
 *
 * EDITING GUIDE:
 *   • Keep `word` exactly as written in the unit materials, including
 *     case (lowercase for noun-class prefixes like umzi, isi-, im-).
 *   • `pron` is an anglicized rough phonetic — what you'd write to help
 *     a 10th-grader from outside South Africa say it aloud. Capitalize
 *     the stressed syllable.
 *   • `meaning` is one short sentence, drawn from the unit.
 *   • `clickNote` is optional. Use it ONLY where the word contains an
 *     actual Xhosa click consonant — x (lateral click), q (alveolar
 *     click), c (dental click), or xh / qh / ch (aspirated variants).
 *   • Add or remove entries freely. The round adapts to the array
 *     length.
 */

export interface PronWord {
  id: string;
  /** The Xhosa word as written. */
  word: string;
  /** Anglicized phonetic spelling — read it aloud as plain English. */
  pron: string;
  /** Short meaning / context. */
  meaning: string;
  /** Optional note about Xhosa click consonants in this word. */
  clickNote?: string;
}

export const PRONUNCIATION_WORDS: PronWord[] = [
  {
    id: "p-amava",
    word: "Amava",
    pron: "a-MAH-vah",
    meaning: "\"Experience\" or accumulated knowledge — the name of this game.",
  },
  {
    id: "p-xhosa",
    word: "isiXhosa",
    pron: "ee-see-KOH-suh",
    meaning: "The Xhosa language itself — spoken by roughly 8 million people in South Africa.",
    clickNote: "In proper Xhosa the 'X' is a lateral click — the 'tsk' sound a rider makes to a horse. The unit's slide title shows it anglicized as [Koh-suh].",
  },
  {
    id: "p-ubuntu",
    word: "Ubuntu",
    pron: "oo-BOON-too",
    meaning: "\"I am because we are\" — the philosophy that a person is only human through the humanity of others.",
  },
  {
    id: "p-mk",
    word: "Umkhonto we Sizwe",
    pron: "oom-KAWN-toh weh SEE-zweh",
    meaning: "\"Spear of the Nation\" — the armed wing of the ANC, founded in 1961. Shortened to MK.",
  },
  {
    id: "p-maqoma",
    word: "Maqoma",
    pron: "ma-KOH-ma",
    meaning: "Xhosa chief who led resistance against the British during the Frontier Wars of the 1830s and 1850s.",
    clickNote: "The 'q' in Maqoma is an alveolar click — a sharp 'tock' made by snapping the tongue down from the roof of the mouth. English speakers commonly say it as a 'k'.",
  },
  {
    id: "p-imbongi",
    word: "imbongi",
    pron: "im-BOHN-gee",
    meaning: "A praise poet — a reciter who carries the history and praise of leaders in spoken verse.",
  },
  {
    id: "p-isibongo",
    word: "isibongo",
    pron: "ee-see-BOHN-goh",
    meaning: "A praise poem — the kind of verse an imbongi recites, often about lineage, heroes, or political leaders.",
  },
  {
    id: "p-intsomi",
    word: "intsomi",
    pron: "in-TSOH-mee",
    meaning: "A folktale — passed down orally, carrying history and moral lessons through the generations.",
  },
  {
    id: "p-umxhentco",
    word: "umxhentco",
    pron: "oom-KEN-tsoh",
    meaning: "A traditional Xhosa dance — one of the cultural arts shown in the unit's culture slides.",
    clickNote: "The 'xh' is an aspirated lateral click — like the click in isiXhosa, but followed by a small puff of breath.",
  },
  {
    id: "p-umzi",
    word: "umzi",
    pron: "OOM-zee",
    meaning: "A homestead — the family unit at the foundation of Xhosa social structure (see Round 3).",
  },
];
