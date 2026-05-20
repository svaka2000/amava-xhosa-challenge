import { el } from "../components/dom";
import { makeCard } from "../components/card";
import { createDragBoard, markZone } from "../dragdrop/draggable";
import {
  DECODE_PIECE,
  DECODE_ZONES,
  MEANING_CARDS,
  IDENTITY_OPTIONS,
  IDENTITY_PROMPT,
  COLOR_LEGEND,
  SHAPE_LEGEND,
  type DecodeZone,
  type IdentityOption,
} from "../content/round5-beadwork";
import { renderBeadwork } from "../render/beadwork";
import { shuffle, type Round, type RoundHost } from "./types";

/**
 * Round 5 — Decode the Beads.
 *
 * Two phases:
 *   (a) Decode — the class drags meaning-word cards onto labeled zones of
 *       a single beadwork piece. Wrong drops bounce; correct drops lock.
 *       Once every zone is labeled, the round transitions to phase (b).
 *   (b) Identify — a person description, plus three beadwork pieces.
 *       The host clicks the correct one. Right answer scores the round;
 *       wrong gets a reveal explaining what each piece actually reads as.
 */

export function isDecodeComplete(zones: DecodeZone[], labels: Map<string, string>): boolean {
  return zones.every(z => labels.get(z.id) === z.correctMeaningId);
}

export function findCorrectIdentity(options: IdentityOption[]): IdentityOption | undefined {
  return options.find(o => o.isCorrect);
}

export function createRound5(host: RoundHost): Round {
  const labels = new Map<string, string>(); // zoneId → meaningId
  let lastResizeObs: ResizeObserver | null = null;

  const root = el("section", { class: "round", "aria-labelledby": "r5-title" });
  root.appendChild(el("div", { class: "round__head" }, [
    el("div", {}, [
      el("div", { class: "round__num" }, ["Round 5 of 5"]),
      el("h2", { id: "r5-title", class: "round__title" }, ["Decode the Beads"]),
    ]),
    el("p", { class: "round__prompt" }, [
      "Beadwork is a language. Read the piece together — then match a person to their pattern.",
    ]),
  ]));

  const body = el("section", { class: "round__body" });
  root.appendChild(body);

  // Reuse a single drag board across phase a → phase b.
  const board = createDragBoard({
    onDrop: ({ cardId, zoneId, cardEl, zoneEl }) => {
      const z = DECODE_ZONES.find(z => z.id === zoneId);
      if (!z) return "bounce";
      if (zoneEl.querySelector("[data-drag-card]")) return "bounce";
      if (z.correctMeaningId === cardId) {
        cardEl.setAttribute("data-locked", "true");
        zoneEl.setAttribute("data-locked", "true");
        labels.set(z.id, cardId);
        host.reveal(`<strong>${z.label}.</strong> ${z.why}`);
        if (isDecodeComplete(DECODE_ZONES, labels)) {
          window.setTimeout(() => transitionToIdentify(), 350);
        }
        return "accept";
      }
      return "bounce";
    },
  });
  board.attach(root);

  renderDecodePhase();

  function renderDecodePhase(): void {
    while (body.firstChild) body.removeChild(body.firstChild);

    const layout = el("section", { class: "beadwork" });

    // Stage: title + context + canvas + legend.
    const stage = el("div", { class: "beadwork__stage" });
    stage.appendChild(el("strong", { style: "font-size: var(--t-l);" }, [DECODE_PIECE.title]));
    stage.appendChild(el("p", { style: "margin: 0;" }, [DECODE_PIECE.context]));

    const canvas = el("canvas", { class: "beadwork__canvas", "aria-label": DECODE_PIECE.title });
    stage.appendChild(canvas);

    // Legend
    const legend = el("div", { class: "beadwork__legend" });
    COLOR_LEGEND.forEach(c => {
      const row = el("div", { class: "legend-row" });
      const sw = el("span", { class: "legend-swatch" });
      sw.style.background = `var(--bead-${c.key})`;
      row.append(sw, el("strong", {}, [c.title, ":"]), document.createTextNode(" " + c.meaning));
      legend.appendChild(row);
    });
    SHAPE_LEGEND.forEach(s => {
      const row = el("div", { class: "legend-row" });
      const sh = el("span", { class: "legend-shape" });
      sh.style.clipPath = clipForShape(s.key);
      sh.style.background = "var(--ink)";
      row.append(sh, el("strong", {}, [s.title, ":"]), document.createTextNode(" " + s.meaning));
      legend.appendChild(row);
    });
    stage.appendChild(legend);

    // Side: zones + bank.
    const side = el("div", { class: "beadwork__side" });
    side.appendChild(el("strong", { style: "font-size: var(--t-l);" }, ["Label the piece"]));
    const targets = el("div", { class: "beadwork__targets" });
    DECODE_ZONES.forEach(z => {
      const t = el("div", { class: "beadwork__target" });
      t.appendChild(el("span", {}, [z.label]));
      const slot = el("div", { class: "slot", "aria-label": `Meaning for ${z.label}` });
      markZone(slot, z.id);
      t.appendChild(slot);
      targets.appendChild(t);
    });
    side.appendChild(targets);

    const bank = el("div", { class: "beadwork__bank", "aria-label": "Meaning words" });
    shuffle(MEANING_CARDS).forEach(m => {
      bank.appendChild(makeCard({ id: m.id, label: m.label }));
    });
    side.appendChild(bank);

    layout.append(stage, side);
    body.appendChild(layout);

    // Draw canvas + redraw on resize.
    const draw = () => renderBeadwork(canvas, DECODE_PIECE);
    draw();
    if (lastResizeObs) lastResizeObs.disconnect();
    lastResizeObs = new ResizeObserver(draw);
    lastResizeObs.observe(canvas);
  }

  function transitionToIdentify(): void {
    if (lastResizeObs) lastResizeObs.disconnect();
    while (body.firstChild) body.removeChild(body.firstChild);

    const intro = el("div", { class: "reveal", role: "status" });
    intro.appendChild(el("p", { style: "margin: 0; font-weight: 800; font-size: var(--t-l);" }, ["You can read the language now."]));
    intro.appendChild(el("p", { style: "margin: 0.4rem 0;" }, [IDENTITY_PROMPT]));
    body.appendChild(intro);

    const grid = el("div", { class: "beadwork__finalpick" });
    const canvases: HTMLCanvasElement[] = [];
    IDENTITY_OPTIONS.forEach(opt => {
      const card = el("button", {
        type: "button",
        class: "beadwork__pickcard",
        "aria-label": opt.piece.title,
        "data-state": "unset",
      });
      card.appendChild(el("strong", {}, [opt.piece.title]));
      const c = el("canvas", { style: "width:100%; height: 180px;" });
      card.appendChild(c);
      card.addEventListener("click", () => onPickIdentity(opt, card));
      grid.appendChild(card);
      canvases.push(c);
      // Draw after attached so it has measurable dimensions.
      window.setTimeout(() => renderBeadwork(c, opt.piece), 0);
    });
    body.appendChild(grid);

    // Re-draw the pick cards on resize.
    const ro = new ResizeObserver(() => {
      IDENTITY_OPTIONS.forEach((o, i) => renderBeadwork(canvases[i]!, o.piece));
    });
    canvases.forEach(c => ro.observe(c));
    lastResizeObs = ro;
  }

  function onPickIdentity(opt: IdentityOption, card: HTMLElement): void {
    // Lock all picks after the first.
    if (root.querySelector(`.beadwork__pickcard[data-state="correct"]`)) return;
    if (root.querySelector(`.beadwork__pickcard[data-state="wrong"]`) && !opt.isCorrect) return;

    card.setAttribute("data-state", opt.isCorrect ? "correct" : "wrong");

    if (opt.isCorrect) {
      const finish = el("div", { class: "reveal" });
      finish.appendChild(el("p", { style: "margin:0; font-weight:800; font-size: var(--t-l);" }, ["Read correctly."]));
      finish.appendChild(el("p", { style: "margin: 0.4rem 0;" }, [opt.reads]));
      // Also describe the others.
      const others = IDENTITY_OPTIONS.filter(o => o.id !== opt.id);
      const ul = el("ul", { style: "margin: 0.4rem 0; padding-left: 1.2rem;" });
      others.forEach(o => ul.appendChild(el("li", {}, [el("strong", {}, [o.piece.title, ": "]), o.reads])));
      finish.appendChild(ul);

      const teams = el("div", { style: "display:flex; gap:0.5rem; flex-wrap: wrap; align-items: center; margin-top: 0.6rem;" });
      teams.appendChild(el("span", { style: "font-weight:800;" }, ["Award:"]));
      host.teams().forEach(team => {
        const b = el("button", { class: "btn", type: "button" }, [team.name, " +1"]);
        b.addEventListener("click", () => {
          host.awardPoint(team.id);
          b.setAttribute("disabled", "true");
          b.textContent = `${team.name} ✓`;
        });
        teams.appendChild(b);
      });
      finish.appendChild(teams);

      const done = el("button", { class: "btn btn--primary", type: "button", style: "margin-top: 0.6rem;" }, ["Finish game →"]);
      done.addEventListener("click", () => host.finish());
      finish.appendChild(done);
      body.appendChild(finish);
    } else {
      const note = el("div", { class: "reveal" });
      note.appendChild(el("p", { style: "margin: 0;" }, [
        "Read it again. ", el("em", {}, [opt.reads]), " The class can try another piece.",
      ]));
      body.appendChild(note);
      // Allow another pick — don't lock the others.
    }
  }

  return {
    el: root,
    reset() {
      labels.clear();
      if (lastResizeObs) lastResizeObs.disconnect();
      renderDecodePhase();
    },
    destroy() {
      board.detach();
      if (lastResizeObs) lastResizeObs.disconnect();
    },
  };

  function clipForShape(s: "circle" | "diamond" | "zigzag" | "triangle"): string {
    switch (s) {
      case "circle":   return "circle(50% at 50% 50%)";
      case "diamond":  return "polygon(50% 0, 100% 50%, 50% 100%, 0 50%)";
      case "triangle": return "polygon(50% 0, 100% 100%, 0 100%)";
      case "zigzag":   return "polygon(0 60%, 25% 30%, 50% 60%, 75% 30%, 100% 60%, 100% 100%, 0 100%)";
    }
  }
}
