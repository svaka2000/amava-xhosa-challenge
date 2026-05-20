import { el } from "./dom";
import type { GameStore } from "../state/game";

/**
 * Host control bar — always visible during play. Big buttons, keyboard
 * shortcuts mirrored to clicks. The host runs the room from here.
 */
export interface HostBarHandlers {
  onAdvance: () => void;
  onResetRound: () => void;
  onResetGame: () => void;
  onHelp: () => void;
}

export function renderHostBar(store: GameStore, h: HostBarHandlers): HTMLElement {
  const s = store.get();
  const bar = el("nav", { class: "hostbar", "aria-label": "Host controls" });

  // Round-flow group
  const flow = el("div", { class: "hostbar__group" });
  const advance = el("button", {
    class: "btn btn--primary",
    type: "button",
    "aria-keyshortcuts": "N",
    title: "Next round  (N)",
  }, ["Next round →"]);
  advance.addEventListener("click", h.onAdvance);
  const resetRound = el("button", {
    class: "btn btn--ghost",
    type: "button",
    title: "Reset this round  (R)",
  }, ["Reset round"]);
  resetRound.addEventListener("click", h.onResetRound);
  flow.append(advance, resetRound);

  // Score adjust per team — compact triplet (- chip +) per team.
  // With many teams this group wraps onto its own line (flex-wrap on .hostbar).
  // To keep widths predictable at 10 teams we drop the team name on hover-titles
  // and show only a colored chip + score-relative buttons; the full name is in
  // the title attribute and visible in the scoreboard above.
  const scoreAdjust = el("div", { class: "hostbar__group hostbar__group--scores", "aria-label": "Adjust scores" });
  const many = s.teams.length > 6;
  s.teams.forEach((t, i) => {
    const block = el("div", {
      style: "display:inline-flex;align-items:center;gap:3px;padding:2px 5px;border-radius: 999px;background: rgba(255,255,255,0.06);",
      title: t.name,
    });
    const minus = el("button", { class: "btn btn--icon btn--ghost", title: `–1 for ${t.name}`, type: "button", style: "padding: 0.25em 0.5em;font-size: var(--t-s);" }, ["−"]);
    const swatch = el("span", {
      style: `display:inline-block;width:12px;height:12px;border-radius:999px;border:2px solid #fff;background: var(--team-${i + 1});`,
      "aria-hidden": "true",
    });
    const label = el("span", {
      style: `font-weight:800;font-size: var(--t-s);min-width:${many ? "1.6em" : "3.5em"};text-align:center;`,
    }, [many ? String(i + 1) : t.name]);
    const plus = el("button", { class: "btn btn--icon btn--ghost", title: `+1 for ${t.name}`, type: "button", style: "padding: 0.25em 0.5em;font-size: var(--t-s);" }, ["+"]);
    minus.addEventListener("click", () => store.adjustScore(t.id, -1));
    plus.addEventListener("click", () => store.adjustScore(t.id, +1));
    block.append(minus, swatch, label, plus);
    scoreAdjust.appendChild(block);
  });

  // Right-side meta
  const meta = el("div", { class: "hostbar__group" });
  const audioBtn = el("button", { class: "btn btn--ghost", type: "button", title: "Toggle audio  (M)" }, [
    s.audioOn ? "🔊 Audio on" : "🔇 Audio off",
  ]);
  audioBtn.addEventListener("click", () => store.setAudio(!store.get().audioOn));
  const motionBtn = el("button", { class: "btn btn--ghost", type: "button", title: "Toggle reduced motion" }, [
    s.reducedMotion ? "Motion: reduced" : "Motion: full",
  ]);
  motionBtn.addEventListener("click", () => {
    store.setReducedMotion(!store.get().reducedMotion);
    document.documentElement.classList.toggle("reduce", store.get().reducedMotion);
  });
  const helpBtn = el("button", { class: "btn btn--ghost", type: "button", title: "Help  (?)" }, ["?"]);
  helpBtn.addEventListener("click", h.onHelp);
  const resetAll = el("button", { class: "btn btn--ghost", type: "button", title: "Reset whole game" }, ["End game"]);
  resetAll.addEventListener("click", () => {
    if (confirm("Reset the whole game and return to setup?")) h.onResetGame();
  });
  meta.append(audioBtn, motionBtn, helpBtn, resetAll);

  bar.append(flow, scoreAdjust, meta);
  return bar;
}
