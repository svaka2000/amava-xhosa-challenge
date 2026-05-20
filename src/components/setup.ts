import { el } from "./dom";
import { ALL_ROUNDS, MAX_TEAMS, MIN_TEAMS, TEAM_PALETTE, type GameStore } from "../state/game";

/**
 * Setup screen — the first thing the host sees. Big controls: team count
 * (2–4), team names, which rounds to play, then a clear "Start" button.
 */
export function renderSetup(store: GameStore, onStart: () => void): HTMLElement {
  const s = store.get();

  const root = el("section", { class: "setup", "aria-labelledby": "setup-title" });
  const card = el("div", { class: "setup__card" });

  card.appendChild(
    el("h1", { id: "setup-title", class: "setup__title" }, [
      "Amava ", el("span", { style: `color: var(--bead-red);` }, ["·"]), " The Xhosa Challenge",
    ]),
  );
  card.appendChild(
    el("p", { class: "setup__subtitle" }, [
      "A class review game for the Xhosa unit — six rounds, played together at the front of the room.",
    ]),
  );

  // Candy prize banner. The host can swap out the prize by editing this line.
  card.appendChild(
    el("div", { class: "setup__prize" }, [
      el("span", { class: "setup__prize-emoji", "aria-hidden": "true" }, ["🍬"]),
      el("div", {}, [
        el("strong", {}, ["Top team wins candy at the end of the game."]),
        el("br"),
        el("span", { style: "font-weight: 500;" }, [
          "Round 6 (Pronounce It) also earns instant candy: get the Xhosa word right out loud, take a piece.",
        ]),
      ]),
    ]),
  );

  // Team count toggle (2 … MAX_TEAMS)
  const teamCountRow = el("div", { class: "setup__row" });
  teamCountRow.appendChild(el("span", { class: "setup__label" }, ["Teams"]));
  const group = el("div", { class: "toggle-group", role: "radiogroup", "aria-label": "Number of teams" });
  for (let n = MIN_TEAMS; n <= MAX_TEAMS; n++) {
    const b = el("button", {
      type: "button",
      role: "radio",
      "aria-pressed": s.teams.length === n ? "true" : "false",
    }, [String(n)]);
    b.addEventListener("click", () => {
      store.configureTeams(n, store.get().teams.map(t => t.name));
      rerender();
    });
    group.appendChild(b);
  }
  teamCountRow.appendChild(group);
  card.appendChild(teamCountRow);

  // Team name inputs
  const teamsGrid = el("div", { class: "setup__teams", "aria-label": "Team names" });
  s.teams.forEach((t, i) => {
    const row = el("label", { class: "team-input" });
    const chip = el("span", {
      class: "team-input__chip",
      "aria-hidden": "true",
      style: `background: var(--team-${i + 1});`,
    });
    const input = el("input", {
      type: "text", value: t.name, "aria-label": `Name for team ${i + 1}`,
      maxlength: "24",
    });
    input.addEventListener("input", () => {
      const names = Array.from(teamsGrid.querySelectorAll("input")).map(x => (x as HTMLInputElement).value);
      store.configureTeams(store.get().teams.length, names);
    });
    row.append(chip, input);
    teamsGrid.appendChild(row);
  });
  card.appendChild(teamsGrid);

  // Round picker
  const roundsRow = el("div", { class: "setup__row" });
  roundsRow.appendChild(el("span", { class: "setup__label" }, ["Play rounds"]));
  const roundButtons = el("div", { class: "setup__rounds" });
  ALL_ROUNDS.forEach(r => {
    const enabled = store.get().enabledRounds.includes(r);
    const b = el("button", {
      type: "button",
      class: "round-toggle",
      "aria-pressed": enabled ? "true" : "false",
    }, [`R${r}`, " ", roundName(r)]);
    b.addEventListener("click", () => {
      store.toggleRound(r);
      rerender();
    });
    roundButtons.appendChild(b);
  });
  roundsRow.appendChild(roundButtons);
  card.appendChild(roundsRow);

  // Start
  const start = el("button", {
    class: "btn btn--primary",
    type: "button",
    style: "font-size: var(--t-l); padding: 0.7em 1.4em; align-self: flex-start;",
  }, ["Start the game →"]);
  start.addEventListener("click", () => {
    store.start();
    onStart();
  });
  card.appendChild(start);

  card.appendChild(
    el("p", { style: "margin: 0; color: var(--ink-soft); font-size: var(--t-s);" }, [
      "Tip: press ", el("kbd", { class: "kbd" }, ["?"]), " any time for keyboard shortcuts.",
    ]),
  );

  root.appendChild(card);

  function rerender() {
    const fresh = renderSetup(store, onStart);
    root.replaceWith(fresh);
  }

  return root;
}

function roundName(r: number): string {
  switch (r) {
    case 1: return "Timeline";
    case 2: return "Distortion";
    case 3: return "Umzi";
    case 4: return "Resistance";
    case 5: return "Beadwork";
    case 6: return "Pronounce";
    default: return "";
  }
}

// swatchFor was removed — team chip colors now come from --team-N
// custom properties in tokens.css, indexed by team position.
void TEAM_PALETTE;
