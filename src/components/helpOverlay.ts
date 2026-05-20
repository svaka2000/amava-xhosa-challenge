import { el } from "./dom";

/**
 * Help overlay — shown when the host presses `?`. Documents every
 * keyboard shortcut and the basic interaction model.
 */
export function renderHelp(onClose: () => void): HTMLElement {
  const overlay = el("div", { class: "help", role: "dialog", "aria-modal": "true", "aria-labelledby": "help-title" });

  const closeBtn = el("button", { type: "button", class: "btn", style: "align-self: flex-end;" }, ["Close"]);
  closeBtn.addEventListener("click", onClose);

  const panel = el("div", { class: "help__panel" }, [
    el("h2", { id: "help-title", style: "margin:0; font-size: var(--t-xl);" }, ["How to host Amava"]),
    el("p", { style: "margin:0; font-size: var(--t-m);" }, [
      "One person drives. The class argues, decides, then the host commits.",
    ]),
    el("hr"),
    el("h3", { style: "margin:0;" }, ["Keyboard"]),
    list([
      [["?"], "Show / hide this help"],
      [["N", "→"], "Next round (locks the current round)"],
      [["R"], "Reset the current round"],
      [["M"], "Toggle audio"],
      [["Esc"], "Cancel a picked-up card (keyboard drag)"],
      [["Tab"], "Move between cards and slots"],
      [["Enter", "Space"], "Pick up a card, or drop on the focused slot"],
    ]),
    el("h3", { style: "margin:0;" }, ["Drag & drop"]),
    el("p", { style: "margin:0;" }, [
      "Mouse or touch: grab a card and drop it on a slot. Wrong placements bounce back with a reason. Right placements lock in and reveal a one-line ", el("em", {}, ["why"]), "."]),
    closeBtn,
  ]);

  overlay.appendChild(panel);

  // Click outside to close.
  overlay.addEventListener("click", e => {
    if (e.target === overlay) onClose();
  });

  return overlay;
}

function list(rows: [string[], string][]): HTMLElement {
  const ul = el("ul", { style: "list-style:none; padding:0; margin:0; display:grid; gap:0.5rem;" });
  for (const [keys, desc] of rows) {
    const li = el("li", { style: "display:flex; gap:0.5rem; align-items:center;" });
    keys.forEach(k => li.appendChild(el("span", { class: "kbd" }, [k])));
    li.appendChild(el("span", {}, [desc]));
    ul.appendChild(li);
  }
  return ul;
}
