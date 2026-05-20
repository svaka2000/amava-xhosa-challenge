import { describe, it, expect, beforeEach } from "vitest";
import { createGameStore, makeInitialState, STORAGE_KEY } from "./game";

beforeEach(() => {
  window.localStorage.clear();
});

describe("game store", () => {
  it("starts in setup with 3 teams", () => {
    const s = createGameStore(makeInitialState());
    expect(s.get().phase).toBe("setup");
    expect(s.get().teams).toHaveLength(3);
  });

  it("clamps configureTeams to [2,10]", () => {
    const s = createGameStore(makeInitialState());
    s.configureTeams(1);
    expect(s.get().teams).toHaveLength(2);
    s.configureTeams(99);
    expect(s.get().teams).toHaveLength(10);
  });

  it("supports any team count in the 2-10 range", () => {
    for (let n = 2; n <= 10; n++) {
      const s = createGameStore(makeInitialState());
      s.configureTeams(n);
      expect(s.get().teams).toHaveLength(n);
    }
  });

  it("honors team names", () => {
    const s = createGameStore(makeInitialState());
    s.configureTeams(3, ["Lions", "Eagles", "Whales"]);
    expect(s.get().teams.map(t => t.name)).toEqual(["Lions", "Eagles", "Whales"]);
  });

  it("blank name falls back to default", () => {
    const s = createGameStore(makeInitialState());
    s.configureTeams(2, ["", "  "]);
    expect(s.get().teams.map(t => t.name)).toEqual(["Team 1", "Team 2"]);
  });

  it("start() moves to playing on the first enabled round", () => {
    const s = createGameStore(makeInitialState());
    s.toggleRound(1); // disable round 1
    s.start();
    expect(s.get().phase).toBe("playing");
    expect(s.get().currentRound).toBe(2);
  });

  it("toggleRound never empties the list", () => {
    const s = createGameStore(makeInitialState());
    [1, 2, 3, 4, 5].forEach(r => s.toggleRound(r as 1 | 2 | 3 | 4 | 5));
    // The last toggle should have been refused.
    expect(s.get().enabledRounds.length).toBeGreaterThan(0);
  });

  it("addScore is additive", () => {
    const s = createGameStore(makeInitialState());
    s.addScore("t1", 3);
    s.addScore("t1", 2);
    expect(s.get().teams[0]!.score).toBe(5);
  });

  it("adjustScore won't go below zero", () => {
    const s = createGameStore(makeInitialState());
    s.adjustScore("t1", -10);
    expect(s.get().teams[0]!.score).toBe(0);
  });

  it("completeRound advances and ends correctly", () => {
    const s = createGameStore(makeInitialState());
    s.start();
    expect(s.get().currentRound).toBe(1);
    s.completeRound(); // 1 → 2
    expect(s.get().currentRound).toBe(2);
    s.completeRound(); // 2 → 3
    s.completeRound(); // 3 → 4
    s.completeRound(); // 4 → 5
    s.completeRound(); // 5 → 6
    s.completeRound(); // 6 → final
    expect(s.get().phase).toBe("final");
    expect(s.get().completed).toEqual([1, 2, 3, 4, 5, 6]);
  });

  it("resetGame returns to setup but keeps preferences", () => {
    const s = createGameStore(makeInitialState());
    s.setAudio(true);
    s.setReducedMotion(true);
    s.start();
    s.addScore("t1", 5);
    s.resetGame();
    expect(s.get().phase).toBe("setup");
    expect(s.get().teams[0]!.score).toBe(0);
    expect(s.get().audioOn).toBe(true);
    expect(s.get().reducedMotion).toBe(true);
  });

  it("persists to localStorage", () => {
    const s = createGameStore(makeInitialState());
    s.start();
    s.addScore("t1", 7);
    const raw = window.localStorage.getItem(STORAGE_KEY);
    expect(raw).toBeTruthy();
    const persisted = JSON.parse(raw!);
    expect(persisted.teams[0].score).toBe(7);
  });

  it("loads from localStorage on construction", () => {
    const a = createGameStore(makeInitialState());
    a.configureTeams(4, ["A", "B", "C", "D"]);
    a.start();
    a.addScore("t3", 5);
    const b = createGameStore(); // pick up from storage
    expect(b.get().teams).toHaveLength(4);
    expect(b.get().teams[2]!.score).toBe(5);
  });

  it("subscribers are notified on change", () => {
    const s = createGameStore(makeInitialState());
    let calls = 0;
    const off = s.subscribe(() => calls++);
    s.addScore("t1", 1);
    s.addScore("t1", 1);
    off();
    s.addScore("t1", 1);
    expect(calls).toBe(2);
  });
});
