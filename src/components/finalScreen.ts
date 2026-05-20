import { el } from "./dom";
import type { Team } from "../state/game";

/**
 * Final celebration screen — a ranked leaderboard plus a non-trivializing
 * line that names what the class actually did this period.
 */
export function renderFinal(teams: Team[], onPlayAgain: () => void): HTMLElement {
  const ranked = [...teams].sort((a, b) => b.score - a.score);

  const wrap = el("section", { class: "final", "aria-labelledby": "final-title" });
  const inner = el("div", { class: "final__inner" });

  inner.append(
    el("p", { style: "margin: 0; font-weight: 900; letter-spacing: 0.1em; color: var(--ink-soft);" }, ["AMAVA — END OF GAME"]),
    el("h1", { id: "final-title", class: "final__h" }, ["Well argued."]),
    el("p", { style: "margin:0; font-size: var(--t-l); max-width: 50ch;" }, [
      "Five rounds, real evidence, real reasoning. You argued your way to understanding the Xhosa unit — wars, sources, structure, resistance, and the language of beads. That's the work.",
    ]),
  );

  const board = el("div", { class: "final__leaderboard" });
  ranked.forEach((t, i) => {
    const top = i === 0;
    const row = el("div", { class: `final__row ${top ? "final__row--top" : ""}` }, [
      el("div", { class: "final__rank" }, [`#${i + 1}`]),
      el("div", { style: "font-weight: 800;" }, [t.name]),
      el("div", { class: "final__score" }, [String(t.score)]),
    ]);
    board.appendChild(row);
  });
  inner.appendChild(board);

  const again = el("button", { class: "btn btn--primary", type: "button", style: "font-size: var(--t-l);" }, ["Play again"]);
  again.addEventListener("click", onPlayAgain);
  inner.appendChild(again);

  wrap.appendChild(inner);
  return wrap;
}
