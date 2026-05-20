import { el } from "../components/dom";
import { makeCard } from "../components/card";
import { createDragBoard, markZone } from "../dragdrop/draggable";
import { TIMELINE_EVENTS, type TimelineEvent } from "../content/round1-timeline";
import { shuffle, type Round, type RoundHost } from "./types";

/**
 * Round 1 — The Timeline.
 *
 * Cards (events) sit shuffled in a bank at the top. Slots — labeled with
 * years — sit on the timeline at the bottom in chronological order. The
 * class directs the host to drag each card to its correct slot. Wrong
 * placements bounce; correct placements lock in and reveal a one-line
 * "why this is here". When all slots are filled correctly, the round
 * scores and advances.
 */
export function correctSlotForEvent(ev: TimelineEvent): string {
  return slotId(ev.year);
}

function slotId(year: number): string {
  return `slot-${year}`;
}

export function isTimelineComplete(events: TimelineEvent[], filled: Set<string>): boolean {
  return events.every(e => filled.has(e.id));
}

export function createRound1(host: RoundHost): Round {
  const events = [...TIMELINE_EVENTS].sort((a, b) => a.year - b.year);
  const filled = new Set<string>(); // event ids placed correctly
  let teamPicker: HTMLElement | null = null;

  const root = el("section", { class: "round", "aria-labelledby": "r1-title" });

  // Head
  const head = el("div", { class: "round__head" }, [
    el("div", {}, [
      el("div", { class: "round__num" }, ["Round 1 of 6"]),
      el("h2", { id: "r1-title", class: "round__title" }, ["The Timeline"]),
    ]),
    el("p", { class: "round__prompt" }, [
      "Drag each event onto the year it happened. The class decides; the host commits.",
    ]),
  ]);
  root.appendChild(head);

  // Body
  const body = el("div", { class: "round__body" });
  const bank = el("div", { class: "timeline__bank", "aria-label": "Events to place" });
  const rail = el("div", { class: "timeline__rail", role: "list" });

  // Build the rail of slots in chronological order.
  events.forEach(ev => {
    const slot = el("div", { class: "timeline__slot", role: "listitem" });
    const year = el("div", { class: "timeline__year" }, [ev.slotLabel]);
    const drop = el("div", { class: "slot timeline__drop", "aria-label": `Slot for ${ev.slotLabel}` });
    markZone(drop, slotId(ev.year));
    slot.append(year, drop);
    rail.appendChild(slot);
  });

  // Shuffle the event cards into the bank.
  shuffle(events).forEach(ev => {
    bank.appendChild(makeCard({ id: ev.id, label: ev.label }));
  });

  body.append(bank, rail);
  root.appendChild(body);

  // Reveal area is appended to the body when needed.

  const board = createDragBoard({
    onDrop: ({ cardId, zoneId, cardEl, zoneEl }) => {
      const ev = events.find(e => e.id === cardId);
      if (!ev) return "return";
      if (zoneId === slotId(ev.year)) {
        // Don't allow two cards in one slot.
        if (zoneEl.querySelector(`[data-drag-card]`)) return "bounce";
        cardEl.setAttribute("data-locked", "true");
        zoneEl.setAttribute("data-locked", "true");
        filled.add(ev.id);
        host.reveal(`<strong>${ev.slotLabel}.</strong> ${ev.why}`);
        if (isTimelineComplete(events, filled)) {
          showTeamPicker();
        }
        return "accept";
      }
      return "bounce";
    },
  });
  board.attach(root);

  function showTeamPicker() {
    if (teamPicker) return;
    teamPicker = el("div", { class: "reveal", role: "status" });
    teamPicker.appendChild(el("strong", {}, ["Timeline locked. "]));
    teamPicker.appendChild(document.createTextNode("Which team led the reasoning? Click them to award 1 point: "));
    const teams = el("div", { style: "display:flex; gap:0.5rem; margin-top:0.6rem; flex-wrap: wrap;" });
    host.teams().forEach(t => {
      const b = el("button", { class: "btn", type: "button" }, [t.name, " +1"]);
      b.addEventListener("click", () => {
        host.awardPoint(t.id);
        b.textContent = `${t.name} ✓`;
        b.setAttribute("disabled", "true");
      });
      teams.appendChild(b);
    });
    teamPicker.appendChild(teams);
    const skipBtn = el("button", { class: "btn btn--ghost", type: "button", style: "margin-top:0.6rem;" }, ["Skip — no team this round"]);
    skipBtn.addEventListener("click", () => host.finish());
    teamPicker.appendChild(skipBtn);
    const goBtn = el("button", { class: "btn btn--primary", type: "button", style: "margin-top:0.6rem; margin-left:0.5rem;" }, ["Next round →"]);
    goBtn.addEventListener("click", () => host.finish());
    teamPicker.appendChild(goBtn);
    body.appendChild(teamPicker);
  }

  return {
    el: root,
    reset() {
      filled.clear();
      teamPicker?.remove();
      teamPicker = null;
      // Replace contents in place.
      while (bank.firstChild) bank.removeChild(bank.firstChild);
      rail.querySelectorAll<HTMLElement>(".timeline__drop").forEach(d => {
        while (d.firstChild) d.removeChild(d.firstChild);
        d.removeAttribute("data-locked");
      });
      shuffle(events, Date.now() + 7).forEach(ev => {
        bank.appendChild(makeCard({ id: ev.id, label: ev.label }));
      });
    },
    destroy() {
      board.detach();
    },
  };
}
