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

  // Score adjust per team — compact triplet (- name +) per team
  const scoreAdjust = el("div", { class: "hostbar__group", "aria-label": "Adjust scores" });
  s.teams.forEach((t, i) => {
    const block = el("div", {
      style: "display:inline-flex;align-items:center;gap:4px;padding:2px 6px;border-radius: 999px;background: rgba(255,255,255,0.05);"
    });
    const minus = el("button", { class: "btn btn--icon btn--ghost", title: `–1 for ${t.name}`, type: "button", style: "padding: 0.3em 0.6em;font-size: var(--t-s);" }, ["−"]);
    const swatch = el("span", { style: `display:inline-block;width:12px;height:12px;border-radius:999px;border:2px solid #fff;background: var(--bead-${["red","blue","green","gold"][i] ?? "gold"});`, "aria-hidden": "true" });
    const label = el("span", { style: "font-weight:800;font-size: var(--t-s);min-width:3.5em;text-align:center;" }, [t.name]);
    const plus = el("button", { class: "btn btn--icon btn--ghost", title: `+1 for ${t.name}`, type: "button", style: "padding: 0.3em 0.6em;font-size: var(--t-s);" }, ["+"]);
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
