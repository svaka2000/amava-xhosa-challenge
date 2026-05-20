import { el } from "../components/dom";
import { PRONUNCIATION_WORDS, type PronWord } from "../content/round6-pronunciation";
import type { Round, RoundHost } from "./types";

/**
 * Round 6 — Pronounce It.
 *
 * Sequential. One Xhosa word fills the screen. The class raises hands
 * and tries saying it. The host (often after picking a student to try
 * aloud) clicks "Reveal" — the phonetic spelling, meaning, and any
 * click-consonant note appear. The host may award a team point, then
 * advance to the next word.
 *
 * No drag-and-drop; no auto-correctness. The classroom human judges
 * who said it right — and hands out the candy.
 */

export function totalPronunciationWords(): number {
  return PRONUNCIATION_WORDS.length;
}

export function createRound6(host: RoundHost): Round {
  let index = 0;

  const root = el("section", { class: "round", "aria-labelledby": "r6-title" });
  root.appendChild(el("div", { class: "round__head" }, [
    el("div", {}, [
      el("div", { class: "round__num" }, ["Round 6 of 6"]),
      el("h2", { id: "r6-title", class: "round__title" }, ["Pronounce It"]),
    ]),
    el("p", { class: "round__prompt" }, [
      "Class — raise your hand if you can say the word aloud. Get it right, get candy. The host reveals the pronunciation when the class is ready.",
    ]),
  ]));

  const body = el("section", { class: "round__body pron" });
  root.appendChild(body);

  render();

  function render(): void {
    while (body.firstChild) body.removeChild(body.firstChild);
    const w = PRONUNCIATION_WORDS[index]!;

    body.appendChild(renderProgress());
    body.appendChild(renderWordStage(w));
  }

  function renderProgress(): HTMLElement {
    const wrap = el("div", { class: "pron__progress", "aria-label": `Word ${index + 1} of ${PRONUNCIATION_WORDS.length}` });
    PRONUNCIATION_WORDS.forEach((_w, i) => {
      const dot = el("div", { class: "pron__dot" });
      if (i < index) dot.setAttribute("data-state", "done");
      else if (i === index) dot.setAttribute("data-state", "current");
      wrap.appendChild(dot);
    });
    return wrap;
  }

  function renderWordStage(w: PronWord): HTMLElement {
    const stage = el("div", { class: "pron__stage" });
    stage.appendChild(el("div", { class: "pron__counter" }, [
      `Word ${index + 1} / ${PRONUNCIATION_WORDS.length}`,
    ]));
    stage.appendChild(el("div", { class: "pron__word" }, [w.word]));
    stage.appendChild(el("p", { class: "pron__hint" }, ["Class: who can say it?"]));

    const reveal = el("button", {
      class: "btn btn--primary pron__reveal-btn",
      type: "button",
      style: "font-size: var(--t-l); padding: 0.7em 1.4em;",
    }, ["Reveal pronunciation →"]);
    reveal.addEventListener("click", () => revealOn(stage, w));
    stage.appendChild(reveal);

    return stage;
  }

  function revealOn(stage: HTMLElement, w: PronWord): void {
    // Replace the Reveal button with the answer panel.
    const existingBtn = stage.querySelector(".pron__reveal-btn");
    existingBtn?.remove();

    const panel = el("div", { class: "pron__answer", role: "status" });
    panel.appendChild(el("div", { class: "pron__pron" }, [w.pron]));
    panel.appendChild(el("p", { class: "pron__meaning" }, [w.meaning]));
    if (w.clickNote) {
      panel.appendChild(el("p", { class: "pron__click" }, [
        el("strong", {}, ["Click note: "]),
        document.createTextNode(w.clickNote),
      ]));
    }

    const teams = el("div", { class: "pron__award" });
    teams.appendChild(el("span", { style: "font-weight:800;" }, ["Award team point (and hand out candy):"]));
    host.teams().forEach(t => {
      const b = el("button", { class: "btn", type: "button" }, [t.name, " +1"]);
      b.addEventListener("click", () => {
        host.awardPoint(t.id);
        b.setAttribute("disabled", "true");
        b.textContent = `${t.name} ✓`;
      });
      teams.appendChild(b);
    });
    panel.appendChild(teams);

    const next = el("button", {
      class: "btn btn--primary",
      type: "button",
      style: "margin-top: 0.6rem;",
    }, [index < PRONUNCIATION_WORDS.length - 1 ? "Next word →" : "Finish game →"]);
    next.addEventListener("click", () => {
      if (index < PRONUNCIATION_WORDS.length - 1) {
        index++;
        render();
      } else {
        host.finish();
      }
    });
    panel.appendChild(next);

    stage.appendChild(panel);
  }

  return {
    el: root,
    reset() {
      index = 0;
      render();
    },
    destroy() {
      // No global listeners.
    },
  };
}
