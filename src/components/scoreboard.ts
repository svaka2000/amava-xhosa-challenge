import { el } from "./dom";
import type { Team } from "../state/game";
import { TEAM_PALETTE } from "../state/game";

/**
 * Renders the persistent scoreboard. Big, high-contrast, no per-screen
 * variants. Every round shows the same scoreboard so the class always
 * knows where they stand.
 */
export function renderScoreboard(teams: Team[], lastChange: { teamId: string; at: number } | null): HTMLElement {
  const board = el("section", { class: "scoreboard", "aria-label": "Team scores" });
  teams.forEach((t, i) => {
    const colorClass = `score--${TEAM_PALETTE[i % TEAM_PALETTE.length]}`;
    const row = el("div", { class: `score ${colorClass}` }, [
      el("div", { class: "score__chip", "aria-hidden": "true" }),
      el("div", { class: "score__name" }, [t.name]),
      el("div", { class: "score__value", "aria-live": "polite" }, [String(t.score)]),
    ]);
    // Tick animation for the team that just scored (within 1.2s).
    if (lastChange && lastChange.teamId === t.id && Date.now() - lastChange.at < 1200) {
      row.appendChild(el("div", { class: "score__tick", "aria-hidden": "true" }));
    }
    board.appendChild(row);
  });
  return board;
}
