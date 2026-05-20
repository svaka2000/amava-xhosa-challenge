import { el } from "../components/dom";
import { makeCard } from "../components/card";
import { createDragBoard, markZone } from "../dragdrop/draggable";
import { TIERS, STRUCTURE_TILES, STRUCTURE_UBUNTU_NOTE, type StructureTile } from "../content/round3-structure";
import { shuffle, type Round, type RoundHost } from "./types";

/**
 * Round 3 — Build the Umzi.
 *
 * Tiles representing pieces of Xhosa social organization start jumbled in
 * a bank. The class places each tile into the right tier (Chiefdom →
 * Clans → Umzi). Wrong-tier drops bounce; correct ones snap into a row
 * and glow. When every tile is placed, the round completes with a final
 * Ubuntu note that ties the three layers together.
 */
export function isUmziComplete(tiles: StructureTile[], placed: Map<string, string>): boolean {
  return tiles.every(t => placed.get(t.id) === t.correctTier);
}

export function createRound3(host: RoundHost): Round {
  const placed = new Map<string, string>(); // tileId → tierId actually placed

  const root = el("section", { class: "round", "aria-labelledby": "r3-title" });
  root.appendChild(el("div", { class: "round__head" }, [
    el("div", {}, [
      el("div", { class: "round__num" }, ["Round 3 of 5"]),
      el("h2", { id: "r3-title", class: "round__title" }, ["Build the Umzi"]),
    ]),
    el("p", { class: "round__prompt" }, [
      "Drag each piece of Xhosa social life into the right tier. The hierarchy is not a ladder — it's a web of belonging.",
    ]),
  ]));

  const body = el("section", { class: "umzi" });

  // Bank
  const bank = el("div", { class: "umzi__bank", "aria-label": "Tiles to place" });
  shuffle(STRUCTURE_TILES).forEach(t => {
    bank.appendChild(makeCard({ id: t.id, label: t.label }));
  });

  // Hierarchy
  const hierarchy = el("div", { class: "umzi__hierarchy" });
  TIERS.forEach(tier => {
    const tierBlock = el("div", { class: "umzi__tier" });
    tierBlock.appendChild(el("div", { class: "umzi__tierLabel" }, [tier.label]));
    const row = el("div", { class: "umzi__row", "aria-label": `${tier.label} drop zone` });
    markZone(row, tier.id);
    tierBlock.appendChild(row);
    hierarchy.appendChild(tierBlock);
  });

  body.append(bank, hierarchy);
  root.appendChild(body);

  let teamPicker: HTMLElement | null = null;

  const board = createDragBoard({
    onDrop: ({ cardId, zoneId, cardEl, zoneEl }) => {
      const tile = STRUCTURE_TILES.find(t => t.id === cardId);
      if (!tile) return "return";
      if (zoneId === tile.correctTier) {
        cardEl.setAttribute("data-locked", "true");
        zoneEl.setAttribute("data-locked", "true");
        placed.set(tile.id, zoneId);
        const tier = TIERS.find(t => t.id === zoneId)!;
        host.reveal(`<strong>${tile.label}.</strong> ${tile.why} <em>${tier.why}</em>`);
        if (isUmziComplete(STRUCTURE_TILES, placed)) {
          showCompletion();
        }
        return "accept";
      }
      return "bounce";
    },
  });
  board.attach(root);

  function showCompletion(): void {
    if (teamPicker) return;
    teamPicker = el("div", { class: "reveal", role: "status" });
    teamPicker.appendChild(el("p", { style: "margin: 0; font-weight: 800; font-size: var(--t-l);" }, ["The web of belonging."]));
    teamPicker.appendChild(el("p", { style: "margin: 0.4rem 0;" }, [STRUCTURE_UBUNTU_NOTE]));
    const teams = el("div", { style: "display:flex; gap:0.5rem; margin-top:0.6rem; flex-wrap: wrap; align-items: center;" });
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
    teamPicker.appendChild(teams);
    const next = el("button", { class: "btn btn--primary", type: "button", style: "margin-top:0.6rem;" }, ["Next round →"]);
    next.addEventListener("click", () => host.finish());
    teamPicker.appendChild(next);
    body.appendChild(teamPicker);
  }

  return {
    el: root,
    reset() {
      placed.clear();
      teamPicker?.remove();
      teamPicker = null;
      while (bank.firstChild) bank.removeChild(bank.firstChild);
      hierarchy.querySelectorAll<HTMLElement>(".umzi__row").forEach(r => {
        while (r.firstChild) r.removeChild(r.firstChild);
        r.removeAttribute("data-locked");
      });
      shuffle(STRUCTURE_TILES, Date.now() + 21).forEach(t => {
        bank.appendChild(makeCard({ id: t.id, label: t.label }));
      });
    },
    destroy() {
      board.detach();
    },
  };
}
