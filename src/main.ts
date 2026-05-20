/**
 * main.ts — entry point. Mounts the app, owns the screen router
 * (setup → playing → final), and wires global keyboard shortcuts.
 */

import { createGameStore, type RoundId } from "./state/game";
import { renderSetup } from "./components/setup";
import { renderScoreboard } from "./components/scoreboard";
import { renderHostBar } from "./components/hostBar";
import { renderHelp } from "./components/helpOverlay";
import { renderFinal } from "./components/finalScreen";
import { createRound, ROUND_TITLES } from "./rounds/index";
import type { Round, RoundHost } from "./rounds/types";
import { el, mount } from "./components/dom";
import { setAudioEnabled, correctSound, bounceSound, flourishSound } from "./audio";

const app = document.getElementById("app");
if (!app) throw new Error("Missing #app mount node");

const store = createGameStore();
setAudioEnabled(store.get().audioOn);
document.documentElement.classList.toggle("reduce", store.get().reducedMotion);

let currentRound: Round | null = null;
let lastScoreChange: { teamId: string; at: number } | null = null;
let helpOpen = false;

function render(): void {
  const s = store.get();
  const root = el("div", { class: "shell" });

  // Title bar — quiet when in setup, structural during play.
  const titleBar = el("header", { class: "shell__title", "aria-label": "Amava" });
  titleBar.append(
    el("h1", {}, [
      "Amava ",
      el("span", { style: "opacity: 0.6;" }, ["·"]),
      " ",
      el("span", { style: "color: var(--bead-gold);" }, ["The Xhosa Challenge"]),
    ]),
    el("small", {}, [
      s.phase === "playing" ? `Round ${s.currentRound}: ${ROUND_TITLES[s.currentRound]}` : "Class review game",
    ]),
  );
  root.appendChild(titleBar);

  // Bead band — geometric accent. No sacred imagery.
  root.appendChild(el("div", { class: "bead-band", "aria-hidden": "true" }));

  const stage = el("main", { class: "shell__stage" });
  root.appendChild(stage);

  if (s.phase === "setup") {
    stage.appendChild(renderSetup(store, () => render()));
  } else if (s.phase === "playing") {
    stage.appendChild(renderScoreboard(s.teams, lastScoreChange));
    mountRound(stage, s.currentRound);
    root.appendChild(renderHostBar(store, {
      onAdvance: advance,
      onResetRound: resetRound,
      onResetGame: resetGame,
      onHelp: openHelp,
    }));
  } else if (s.phase === "final") {
    stage.appendChild(renderFinal(s.teams, () => {
      store.resetGame();
      render();
    }));
    // No host bar on final — it's a celebration screen.
  }

  mount(app!, root);
  if (helpOpen) document.body.appendChild(renderHelp(closeHelp));
}

function mountRound(stage: HTMLElement, id: RoundId): void {
  // Tear down previous.
  if (currentRound) {
    currentRound.destroy();
    currentRound = null;
  }
  const host: RoundHost = {
    store,
    teams: () => store.get().teams,
    awardPoint: (teamId: string) => {
      store.addScore(teamId, 1);
      lastScoreChange = { teamId, at: Date.now() };
      correctSound();
      // Tick animation only — don't full-re-render the round.
      const sb = document.querySelector(".scoreboard");
      if (sb) sb.replaceWith(renderScoreboard(store.get().teams, lastScoreChange));
    },
    reveal: (html: string) => {
      const banner = document.createElement("div");
      banner.className = "reveal";
      banner.setAttribute("role", "status");
      banner.innerHTML = html;
      // Append after the current round element.
      const roundEl = stage.querySelector(".round");
      if (roundEl) roundEl.appendChild(banner);
      correctSound();
    },
    finish: () => {
      flourishSound();
      store.completeRound();
      render();
    },
  };
  currentRound = createRound(id, host);
  stage.appendChild(currentRound.el);
}

function advance(): void {
  flourishSound();
  store.completeRound();
  render();
}

function resetRound(): void {
  if (currentRound) currentRound.reset();
}

function resetGame(): void {
  store.resetGame();
  render();
}

function openHelp(): void {
  helpOpen = true;
  document.body.appendChild(renderHelp(closeHelp));
}

function closeHelp(): void {
  helpOpen = false;
  document.querySelectorAll(".help").forEach(n => n.remove());
}

// ── Global keyboard shortcuts ─────────────────────────────────────────
document.addEventListener("keydown", e => {
  // Ignore when typing into inputs.
  const t = e.target;
  if (t instanceof HTMLInputElement || t instanceof HTMLTextAreaElement) return;

  if (e.key === "?") {
    e.preventDefault();
    helpOpen ? closeHelp() : openHelp();
    return;
  }
  if (helpOpen && e.key === "Escape") {
    closeHelp();
    return;
  }
  if (store.get().phase !== "playing") return;

  if (e.key === "n" || e.key === "N" || e.key === "ArrowRight") {
    e.preventDefault();
    advance();
  } else if (e.key === "r" || e.key === "R") {
    e.preventDefault();
    resetRound();
  } else if (e.key === "m" || e.key === "M") {
    e.preventDefault();
    store.setAudio(!store.get().audioOn);
    setAudioEnabled(store.get().audioOn);
    render();
  }
});

// Re-render when state changes from outside the render path
// (e.g. host-bar +/- buttons hitting adjustScore).
store.subscribe(s => {
  // Don't re-render on every score change while playing — the scoreboard
  // is updated in-place by awardPoint. But for phase changes and reset,
  // re-render from scratch.
  if (s.phase === "setup" || s.phase === "final") {
    render();
  } else {
    // Just refresh the scoreboard and host bar.
    const sb = document.querySelector(".scoreboard");
    if (sb) sb.replaceWith(renderScoreboard(s.teams, lastScoreChange));
    const hb = document.querySelector(".hostbar");
    if (hb) {
      hb.replaceWith(renderHostBar(store, {
        onAdvance: advance,
        onResetRound: resetRound,
        onResetGame: resetGame,
        onHelp: openHelp,
      }));
    }
    setAudioEnabled(s.audioOn);
    document.documentElement.classList.toggle("reduce", s.reducedMotion);
  }
});

// Initial render
render();

// Avoid the page surfacing the "set theme-color" iOS bar in a jarring way.
const themeMeta = document.createElement("meta");
themeMeta.setAttribute("name", "theme-color");
themeMeta.setAttribute("content", "#20201f");
document.head.appendChild(themeMeta);

// Silence the unused-import warning that some bundlers raise on side-effect-only imports.
void bounceSound;
