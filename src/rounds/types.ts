import type { GameStore, Team } from "../state/game";

/**
 * RoundHost is the small surface each round talks to. It gives a round
 * access to the team list (to assign points) and a way to signal that
 * the round is complete + a place to show its reveal banner.
 */
export interface RoundHost {
  store: GameStore;
  /** All teams playing this game. Rounds award points to teams. */
  teams(): Team[];
  /** Award one point to the team the host attributes the correct call to.
   *  Most rounds let the host pick by clicking a team chip after a reveal. */
  awardPoint(teamId: string): void;
  /** Show a teaching reveal banner above the round. */
  reveal(html: string): void;
  /** Mark this round done; the router will advance on host action. */
  finish(): void;
}

export interface Round {
  /** The component DOM. */
  el: HTMLElement;
  /** Reset the round to a freshly-shuffled starting state. */
  reset(): void;
  /** Cleanup listeners. */
  destroy(): void;
}

export function shuffle<T>(arr: readonly T[], seed = Date.now()): T[] {
  // Tiny deterministic-ish shuffle so a re-render doesn't reshuffle every tick.
  const out = arr.slice();
  let s = seed >>> 0;
  for (let i = out.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = out[i]!;
    out[i] = out[j]!;
    out[j] = tmp;
  }
  return out;
}
