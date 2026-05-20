import { describe, it, expect } from "vitest";
import { isResistanceComplete } from "./round4";
import { ANCHORS, STRATEGY_CARDS, FIGURE_CARDS } from "../content/round4-resistance";

describe("round 4 — resistance match", () => {
  it("each anchor's correct ids resolve to existing cards", () => {
    const strats = new Set(STRATEGY_CARDS.map(c => c.id));
    const figs = new Set(FIGURE_CARDS.map(c => c.id));
    ANCHORS.forEach(a => {
      expect(strats.has(a.correctStrategyId), `strategy ${a.correctStrategyId}`).toBe(true);
      expect(figs.has(a.correctFigureId), `figure ${a.correctFigureId}`).toBe(true);
    });
  });

  it("complete only when every anchor has both correct matches", () => {
    const s = new Map<string, string>();
    const f = new Map<string, string>();
    expect(isResistanceComplete(ANCHORS, s, f)).toBe(false);

    ANCHORS.forEach(a => s.set(a.id, a.correctStrategyId));
    expect(isResistanceComplete(ANCHORS, s, f)).toBe(false);

    ANCHORS.forEach(a => f.set(a.id, a.correctFigureId));
    expect(isResistanceComplete(ANCHORS, s, f)).toBe(true);
  });

  it("wrong matches don't count as complete", () => {
    const s = new Map<string, string>();
    const f = new Map<string, string>();
    ANCHORS.forEach(a => {
      s.set(a.id, ANCHORS[0]!.correctStrategyId); // all wrong (assuming the array has more than one)
      f.set(a.id, ANCHORS[0]!.correctFigureId);
    });
    // If everything matches anchor #0's answers, only anchor #0 is right.
    expect(isResistanceComplete(ANCHORS, s, f)).toBe(false);
  });
});
