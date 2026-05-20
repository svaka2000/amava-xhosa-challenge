import { describe, it, expect } from "vitest";
import { isUmziComplete } from "./round3";
import { STRUCTURE_TILES, TIERS } from "../content/round3-structure";

describe("round 3 — umzi structure", () => {
  it("every tile names a valid tier", () => {
    const valid = new Set(TIERS.map(t => t.id));
    STRUCTURE_TILES.forEach(t => {
      expect(valid.has(t.correctTier), `tile ${t.id} → ${t.correctTier}`).toBe(true);
    });
  });

  it("isUmziComplete is true only when every tile is in its correct tier", () => {
    const placed = new Map<string, string>();
    expect(isUmziComplete(STRUCTURE_TILES, placed)).toBe(false);
    STRUCTURE_TILES.slice(0, -1).forEach(t => placed.set(t.id, t.correctTier));
    expect(isUmziComplete(STRUCTURE_TILES, placed)).toBe(false);
    STRUCTURE_TILES.forEach(t => placed.set(t.id, t.correctTier));
    expect(isUmziComplete(STRUCTURE_TILES, placed)).toBe(true);
  });

  it("wrong-tier placements are not counted complete", () => {
    const placed = new Map<string, string>();
    STRUCTURE_TILES.forEach(t => placed.set(t.id, "tier-1")); // dump everything in tier 1
    expect(isUmziComplete(STRUCTURE_TILES, placed)).toBe(false);
  });

  it("each tier has at least one tile assigned", () => {
    const tilesByTier = new Map<string, number>();
    STRUCTURE_TILES.forEach(t => {
      tilesByTier.set(t.correctTier, (tilesByTier.get(t.correctTier) ?? 0) + 1);
    });
    TIERS.forEach(t => {
      expect(tilesByTier.get(t.id) ?? 0, `tier ${t.id} has tiles`).toBeGreaterThan(0);
    });
  });
});
