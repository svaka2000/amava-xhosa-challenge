import { describe, it, expect } from "vitest";
import { DISTORTION_TRIPLETS } from "../content/round2-distortions";
import { findDistortionId, isDistortionCard } from "./round2";

describe("round 2 — distortion correctness", () => {
  it("every triplet has exactly two truths and one distortion", () => {
    DISTORTION_TRIPLETS.forEach(t => {
      const truths = t.cards.filter(c => c.kind === "truth").length;
      const distortions = t.cards.filter(c => c.kind === "distortion").length;
      expect(truths, `triplet ${t.id} truths`).toBe(2);
      expect(distortions, `triplet ${t.id} distortions`).toBe(1);
    });
  });

  it("isDistortionCard returns true only for distortion cards", () => {
    DISTORTION_TRIPLETS.forEach(t => {
      t.cards.forEach(c => {
        expect(isDistortionCard(c)).toBe(c.kind === "distortion");
      });
    });
  });

  it("findDistortionId resolves the right card id", () => {
    DISTORTION_TRIPLETS.forEach(t => {
      const id = findDistortionId(t);
      const card = t.cards.find(c => c.id === id);
      expect(card?.kind).toBe("distortion");
    });
  });

  it("every distortion card has a biasType label", () => {
    DISTORTION_TRIPLETS.forEach(t => {
      const d = t.cards.find(c => c.kind === "distortion")!;
      expect(d.biasType, `triplet ${t.id} bias label`).toBeTruthy();
    });
  });
});
