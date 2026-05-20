import { el } from "./dom";
import { markCard } from "../dragdrop/draggable";

/**
 * Draggable card primitive used by Rounds 1, 3, 4, and 5. The card
 * carries a stable id and arbitrary inner content.
 */
export function makeCard(opts: { id: string; label: string; sub?: string; accent?: boolean }): HTMLElement {
  const node = el("button", {
    type: "button",
    class: `card ${opts.accent ? "card--accent" : ""}`,
    "aria-label": opts.label,
  }, [
    el("span", { style: "display: flex; flex-direction: column; gap: 2px;" }, [
      el("span", { style: "font-weight: 800;" }, [opts.label]),
      opts.sub ? el("small", { style: "font-weight: 600; opacity: 0.75; font-size: 0.85em;" }, [opts.sub]) : null,
    ]),
  ]);
  markCard(node, opts.id);
  return node;
}
