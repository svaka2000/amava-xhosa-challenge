import { el } from "../components/dom";
import { makeCard } from "../components/card";
import { createDragBoard, markZone } from "../dragdrop/draggable";
import {
  ANCHORS,
  STRATEGY_CARDS,
  FIGURE_CARDS,
  type ResistanceAnchor,
} from "../content/round4-resistance";
import { shuffle, type Round, type RoundHost } from "./types";

/**
 * Round 4 — Resistance Match.
 *
 * Four rows, each anchored by a resistance moment. Two pools of cards
 * (strategies and figures) sit at the side. The class drags into the
 * row's two slots. Wrong drops bounce; correct ones lock and reveal the
 * contrast line.
 */
export function isResistanceComplete(
  anchors: ResistanceAnchor[],
  strategies: Map<string, string>,
  figures: Map<string, string>,
): boolean {
  return anchors.every(
    a => strategies.get(a.id) === a.correctStrategyId && figures.get(a.id) === a.correctFigureId,
  );
}

const STRATEGY_ZONE = (anchorId: string) => `strat-${anchorId}`;
const FIGURE_ZONE = (anchorId: string) => `fig-${anchorId}`;

export function createRound4(host: RoundHost): Round {
  const strategies = new Map<string, string>();
  const figures = new Map<string, string>();

  const root = el("section", { class: "round", "aria-labelledby": "r4-title" });
  root.appendChild(el("div", { class: "round__head" }, [
    el("div", {}, [
      el("div", { class: "round__num" }, ["Round 4 of 6"]),
      el("h2", { id: "r4-title", class: "round__title" }, ["Resistance Match"]),
    ]),
    el("p", { class: "round__prompt" }, [
      "Four moments of resistance. Match each to its strategy and its key figure. Argue the differences as you go.",
    ]),
  ]));

  const body = el("section", { class: "resist" });

  // Column 1: anchors with slots
  const anchorCol = el("div", { class: "resist__col" }, [
    el("h3", {}, ["Moment"]),
  ]);
  const anchorList = el("div", { class: "resist__list" });
  ANCHORS.forEach(a => {
    const block = el("div", { class: "resist__row" });
    const anchor = el("div", { class: "resist__anchor" }, [
      el("strong", {}, [a.label]),
      el("small", {}, [`${a.when} — ${a.detail}`]),
    ]);
    const stratSlot = el("div", { class: "slot", "aria-label": `Strategy for ${a.label}` });
    markZone(stratSlot, STRATEGY_ZONE(a.id));
    const figSlot = el("div", { class: "slot", "aria-label": `Figure for ${a.label}` });
    markZone(figSlot, FIGURE_ZONE(a.id));
    block.append(anchor, stratSlot, figSlot);
    anchorList.appendChild(block);
  });
  anchorCol.appendChild(anchorList);

  // Column 2: strategy bank
  const stratCol = el("div", { class: "resist__col" }, [
    el("h3", {}, ["Strategies"]),
  ]);
  const stratBank = el("div", { class: "resist__targets", "aria-label": "Strategy cards" });
  shuffle(STRATEGY_CARDS).forEach(c => {
    stratBank.appendChild(makeCard({ id: c.id, label: c.label, sub: c.hint }));
  });
  stratCol.appendChild(stratBank);

  // Column 3: figure bank
  const figCol = el("div", { class: "resist__col" }, [
    el("h3", {}, ["Key figures"]),
  ]);
  const figBank = el("div", { class: "resist__targets", "aria-label": "Figure cards" });
  shuffle(FIGURE_CARDS).forEach(c => {
    figBank.appendChild(makeCard({ id: c.id, label: c.label, sub: c.hint }));
  });
  figCol.appendChild(figBank);

  body.append(anchorCol, stratCol, figCol);
  root.appendChild(body);

  let completionBox: HTMLElement | null = null;

  const board = createDragBoard({
    onDrop: ({ cardId, zoneId, cardEl, zoneEl }) => {
      // Which anchor owns this zone?
      const matchStrategy = ANCHORS.find(a => zoneId === STRATEGY_ZONE(a.id));
      const matchFigure = ANCHORS.find(a => zoneId === FIGURE_ZONE(a.id));
      if (matchStrategy) {
        if (zoneEl.querySelector("[data-drag-card]")) return "bounce";
        if (matchStrategy.correctStrategyId === cardId) {
          cardEl.setAttribute("data-locked", "true");
          zoneEl.setAttribute("data-locked", "true");
          strategies.set(matchStrategy.id, cardId);
          revealRow(matchStrategy);
          maybeFinish();
          return "accept";
        }
        return "bounce";
      }
      if (matchFigure) {
        if (zoneEl.querySelector("[data-drag-card]")) return "bounce";
        if (matchFigure.correctFigureId === cardId) {
          cardEl.setAttribute("data-locked", "true");
          zoneEl.setAttribute("data-locked", "true");
          figures.set(matchFigure.id, cardId);
          revealRow(matchFigure);
          maybeFinish();
          return "accept";
        }
        return "bounce";
      }
      return "bounce";
    },
  });
  board.attach(root);

  function revealRow(a: ResistanceAnchor): void {
    if (strategies.get(a.id) === a.correctStrategyId && figures.get(a.id) === a.correctFigureId) {
      host.reveal(`<strong>${a.label}.</strong> ${a.contrast}`);
    }
  }

  function maybeFinish(): void {
    if (!isResistanceComplete(ANCHORS, strategies, figures)) return;
    if (completionBox) return;
    completionBox = el("div", { class: "reveal", role: "status", style: "grid-column: 1 / -1;" });
    completionBox.appendChild(el("p", { style: "margin: 0; font-weight: 800; font-size: var(--t-l);" }, ["Four very different routes — to overlapping ends."]));
    completionBox.appendChild(el("p", { style: "margin: 0.4rem 0;" }, [
      "Compare: anti-colonial wars vs. nonviolent disobedience vs. armed struggle vs. negotiated transition. Each is shaped by what the state of its day allowed. Strategy is not character — it's context.",
    ]));
    const teams = el("div", { style: "display:flex; gap:0.5rem; flex-wrap: wrap; align-items: center;" });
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
    completionBox.appendChild(teams);
    const next = el("button", { class: "btn btn--primary", type: "button", style: "margin-top:0.6rem;" }, ["Next round →"]);
    next.addEventListener("click", () => host.finish());
    completionBox.appendChild(next);
    body.appendChild(completionBox);
  }

  return {
    el: root,
    reset() {
      strategies.clear();
      figures.clear();
      completionBox?.remove();
      completionBox = null;
      anchorList.querySelectorAll<HTMLElement>(".slot").forEach(s => {
        while (s.firstChild) s.removeChild(s.firstChild);
        s.removeAttribute("data-locked");
      });
      [stratBank, figBank].forEach(b => {
        while (b.firstChild) b.removeChild(b.firstChild);
      });
      shuffle(STRATEGY_CARDS, Date.now() + 33).forEach(c => stratBank.appendChild(makeCard({ id: c.id, label: c.label, sub: c.hint })));
      shuffle(FIGURE_CARDS, Date.now() + 41).forEach(c => figBank.appendChild(makeCard({ id: c.id, label: c.label, sub: c.hint })));
    },
    destroy() {
      board.detach();
    },
  };
}
