import { describe, it, expect } from "vitest";
import { PRONUNCIATION_WORDS } from "../content/round6-pronunciation";
import { totalPronunciationWords } from "./round6";

describe("round 6 — pronunciation content", () => {
  it("has at least 8 words", () => {
    expect(PRONUNCIATION_WORDS.length).toBeGreaterThanOrEqual(8);
  });

  it("every word has a non-empty word, pron, and meaning", () => {
    PRONUNCIATION_WORDS.forEach(w => {
      expect(w.word.trim(), `word ${w.id} word`).not.toBe("");
      expect(w.pron.trim(), `word ${w.id} pron`).not.toBe("");
      expect(w.meaning.trim(), `word ${w.id} meaning`).not.toBe("");
    });
  });

  it("every word has a unique id", () => {
    const ids = new Set(PRONUNCIATION_WORDS.map(w => w.id));
    expect(ids.size).toBe(PRONUNCIATION_WORDS.length);
  });

  it("phonetics use anglicized notation (no IPA characters)", () => {
    // Trip-wire: keep the phonetics readable for a non-linguist host.
    const ipaCharacters = /[ɪɛəɔʊʌθðŋʃʒʔɲʎɟʝçɣχ]/;
    PRONUNCIATION_WORDS.forEach(w => {
      expect(ipaCharacters.test(w.pron), `word ${w.id} uses IPA char`).toBe(false);
    });
  });

  it("totalPronunciationWords matches the array length", () => {
    expect(totalPronunciationWords()).toBe(PRONUNCIATION_WORDS.length);
  });
});
