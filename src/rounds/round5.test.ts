import { describe, it, expect } from "vitest";
import { isDecodeComplete, findCorrectIdentity } from "./round5";
import { DECODE_ZONES, IDENTITY_OPTIONS, MEANING_CARDS } from "../content/round5-beadwork";

describe("round 5 — beadwork correctness", () => {
  it("each decode zone points at a real meaning card", () => {
    const ids = new Set(MEANING_CARDS.map(c => c.id));
    DECODE_ZONES.forEach(z => {
      expect(ids.has(z.correctMeaningId), `zone ${z.id} → ${z.correctMeaningId}`).toBe(true);
    });
  });

  it("isDecodeComplete is true only when every zone is correctly labeled", () => {
    const labels = new Map<string, string>();
    expect(isDecodeComplete(DECODE_ZONES, labels)).toBe(false);
    DECODE_ZONES.slice(0, -1).forEach(z => labels.set(z.id, z.correctMeaningId));
    expect(isDecodeComplete(DECODE_ZONES, labels)).toBe(false);
    DECODE_ZONES.forEach(z => labels.set(z.id, z.correctMeaningId));
    expect(isDecodeComplete(DECODE_ZONES, labels)).toBe(true);
  });

  it("wrong labels do not count as complete", () => {
    const labels = new Map<string, string>();
    DECODE_ZONES.forEach(z => labels.set(z.id, "mn-stars")); // all wrong
    expect(isDecodeComplete(DECODE_ZONES, labels)).toBe(false);
  });

  it("findCorrectIdentity returns exactly one correct option", () => {
    const c = findCorrectIdentity(IDENTITY_OPTIONS);
    expect(c).toBeDefined();
    const allCorrect = IDENTITY_OPTIONS.filter(o => o.isCorrect);
    expect(allCorrect.length).toBe(1);
  });
});
