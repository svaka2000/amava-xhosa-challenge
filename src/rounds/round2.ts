import { el } from "../components/dom";
import { DISTORTION_TRIPLETS, type DistortionCard, type DistortionTriplet } from "../content/round2-distortions";
import { shuffle, type Round, type RoundHost } from "./types";

/**
 * Round 2 — Two Truths and a Distortion.
 *
 * Sequential: one triplet at a time. The class debates; the host clicks
 * the card they believe is the distortion. The card flips to reveal the
 * answer. After the reveal, the host can award a point to the team that
 * argued for the right answer, then advance to the next triplet. When the
 * last triplet is done, the round completes.
 */
export function isDistortionCard(c: DistortionCard): boolean {
  return c.kind === "distortion";
}

export function findDistortionId(t: DistortionTriplet): string {
  const card = t.cards.find(c => c.kind === "distortion");
  if (!card) throw new Error(`Triplet "${t.id}" has no distortion card`);
  return card.id;
}

export function createRound2(host: RoundHost): Round {
  // Validate content at construction. If a triplet is malformed, fail loudly.
  DISTORTION_TRIPLETS.forEach(t => {
    const truths = t.cards.filter(c => c.kind === "truth").length;
    const distortions = t.cards.filter(c => c.kind === "distortion").length;
    if (truths !== 2 || distortions !== 1) {
      throw new Error(`Triplet "${t.id}" must have exactly 2 truths and 1 distortion (got ${truths}/${distortions}).`);
    }
  });

  let index = 0;

  const root = el("section", { class: "round", "aria-labelledby": "r2-title" });
  root.appendChild(el("div", { class: "round__head" }, [
    el("div", {}, [
      el("div", { class: "round__num" }, ["Round 2 of 5"]),
      el("h2", { id: "r2-title", class: "round__title" }, ["Two Truths and a Distortion"]),
    ]),
    el("p", { class: "round__prompt" }, [
      "One of these three statements is a distortion — the kind of biased claim a colonial-era source made. Class argues; host clicks.",
    ]),
  ]));

  const body = el("section", { class: "distort", "aria-live": "polite" });
  const topic = el("h3", { class: "distort__topic" });
  const grid = el("div", { class: "distort__grid" });
  const progress = el("div", { class: "distort__progress", "aria-label": "Triplet progress" });
  for (let i = 0; i < DISTORTION_TRIPLETS.length; i++) {
    progress.appendChild(el("div", { class: "distort__dot" }));
  }

  body.append(progress, topic, grid);
  root.appendChild(body);

  const revealBox = el("div", { style: "display:none;" });
  root.appendChild(revealBox);

  function renderTriplet(): void {
    const t = DISTORTION_TRIPLETS[index]!;
    topic.textContent = t.topic;
    while (grid.firstChild) grid.removeChild(grid.firstChild);

    const shuffled = shuffle(t.cards, Date.now() + index * 13);
    shuffled.forEach(c => {
      const btn = el("button", {
        type: "button",
        class: "distort__card",
        "data-state": "unset",
        "aria-label": c.text,
      });
      btn.appendChild(el("span", { class: "distort__tag" }, ["Statement"]));
      btn.appendChild(el("p", { style: "margin: 0;" }, [c.text]));
      btn.addEventListener("click", () => onPick(c, btn));
      grid.appendChild(btn);
    });

    // Update progress dots.
    progress.querySelectorAll(".distort__dot").forEach((d, i) => {
      (d as HTMLElement).setAttribute("data-done", String(i < index));
    });
  }

  function onPick(card: DistortionCard, btn: HTMLElement): void {
    // Don't allow re-picks after a reveal in this triplet.
    if (revealBox.style.display !== "none") return;

    // Reveal every card's truth/distortion state.
    const t = DISTORTION_TRIPLETS[index]!;
    Array.from(grid.children).forEach((child, i) => {
      const c = (child as HTMLElement);
      // Find the corresponding card text by index isn't safe because we shuffled.
      // Read the aria-label we set instead.
      const text = c.getAttribute("aria-label");
      const matching = t.cards.find(cc => cc.text === text);
      if (!matching) return;
      c.setAttribute("data-state", matching.kind);
      // Append a short tag line.
      const tagText = matching.kind === "distortion"
        ? `Distortion — ${matching.biasType ?? "biased claim"}`
        : `Truth — ${matching.evidence ?? "well-sourced"}`;
      const tag = c.querySelector(".distort__tag")!;
      tag.textContent = tagText;
      void i;
    });

    const correct = card.kind === "distortion";
    btn.style.outline = "6px solid var(--bead-gold)";
    btn.style.outlineOffset = "3px";

    revealBox.style.display = "block";
    revealBox.className = "reveal";
    revealBox.innerHTML = "";
    revealBox.appendChild(el("p", { style: "margin: 0; font-weight: 700; font-size: var(--t-l);" }, [
      correct ? "Right — that was the distortion." : "Not quite — that was a sourced fact.",
    ]));
    revealBox.appendChild(el("p", { style: "margin: 0.4rem 0 0;" }, [t.why]));

    // Team award row.
    const teams = el("div", { style: "display:flex; gap:0.5rem; margin-top:0.8rem; flex-wrap: wrap; align-items: center;" });
    teams.appendChild(el("span", { style: "font-weight:800;" }, ["Award point:"]));
    host.teams().forEach(team => {
      const b = el("button", { class: "btn", type: "button" }, [team.name, " +1"]);
      b.addEventListener("click", () => {
        host.awardPoint(team.id);
        b.setAttribute("disabled", "true");
        b.textContent = `${team.name} ✓`;
      });
      teams.appendChild(b);
    });
    revealBox.appendChild(teams);

    // Continue control.
    const next = el("button", { class: "btn btn--primary", type: "button", style: "margin-top:0.6rem;" }, [
      index < DISTORTION_TRIPLETS.length - 1 ? "Next statement →" : "Finish round →",
    ]);
    next.addEventListener("click", () => {
      if (index < DISTORTION_TRIPLETS.length - 1) {
        index++;
        revealBox.style.display = "none";
        renderTriplet();
      } else {
        host.finish();
      }
    });
    revealBox.appendChild(next);
  }

  renderTriplet();

  return {
    el: root,
    reset() {
      index = 0;
      revealBox.style.display = "none";
      renderTriplet();
    },
    destroy() {
      // Nothing to detach — no global listeners.
    },
  };
}
