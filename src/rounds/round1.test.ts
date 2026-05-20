import { describe, it, expect } from "vitest";
import { isTimelineComplete } from "./round1";
import { TIMELINE_EVENTS } from "../content/round1-timeline";

describe("round 1 — timeline correctness", () => {
  it("isTimelineComplete is false until every event is placed", () => {
    const filled = new Set<string>();
    expect(isTimelineComplete(TIMELINE_EVENTS, filled)).toBe(false);
    TIMELINE_EVENTS.slice(0, -1).forEach(e => filled.add(e.id));
    expect(isTimelineComplete(TIMELINE_EVENTS, filled)).toBe(false);
    TIMELINE_EVENTS.forEach(e => filled.add(e.id));
    expect(isTimelineComplete(TIMELINE_EVENTS, filled)).toBe(true);
  });

  it("timeline events are unique by id and year", () => {
    const ids = new Set(TIMELINE_EVENTS.map(e => e.id));
    const years = new Set(TIMELINE_EVENTS.map(e => e.year));
    expect(ids.size).toBe(TIMELINE_EVENTS.length);
    expect(years.size).toBe(TIMELINE_EVENTS.length);
  });

  it("timeline events are in chronological order when sorted", () => {
    const sorted = [...TIMELINE_EVENTS].sort((a, b) => a.year - b.year);
    for (let i = 1; i < sorted.length; i++) {
      expect(sorted[i]!.year).toBeGreaterThan(sorted[i - 1]!.year);
    }
  });
});
