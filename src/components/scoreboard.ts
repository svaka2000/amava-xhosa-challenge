import { el } from "./dom";
import type { Team } from "../state/game";
import { TEAM_PALETTE } from "../state/game";

/**
 * Renders the persistent scoreboard. Big, high-contrast, no per-screen
 * variants. Every round shows the same scoreboard so the class always
 * knows where they stand. With many teams (>5), the board switches to a
 * dense layout so all teams stay visible in one or two rows.
 */
export function renderScoreboard(teams: Team[], lastChange: { teamId: string; at: number } | null): HTMLElement {
  const dense = teams.length > 5;
  const board = el("section", {
    class: "scoreboard",
    "data-dense": dense ? "true" : "false",
    "aria-label": "Team scores",
  });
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
