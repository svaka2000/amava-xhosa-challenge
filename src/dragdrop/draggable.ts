/**
 * draggable.ts — one robust drag-and-drop utility for mouse, touch, and
 * keyboard. Every round depends on it.
 *
 * The model is deliberately small:
 *   - A "draggable" is a DOM element that represents a piece (a card).
 *   - A "drop zone" is a DOM element that can receive a piece.
 *   - On drop, the host calls a validator. The validator decides whether to
 *     accept (lock the piece into the zone), bounce (animate it back), or
 *     return it to its origin silently.
 *
 * The util doesn't move DOM children itself — it tells the caller, via the
 * onDrop callback, what was dropped where. The caller (a round) chooses
 * what to do.
 *
 * Keyboard model:
 *   - Tab focuses cards and zones in document order.
 *   - On a focused card: Enter/Space "picks up" → card is in "carry" mode.
 *   - Then arrow keys move focus to a zone; Enter/Space drops there.
 *   - Escape cancels carry.
 */

export type DropResult = "accept" | "bounce" | "return";

export interface DropContext {
  cardId: string;
  zoneId: string;
  cardEl: HTMLElement;
  zoneEl: HTMLElement;
}

export interface DraggableBoardOptions {
  /** Decide what happens when `cardId` is dropped on `zoneId`. */
  onDrop: (ctx: DropContext) => DropResult;
  /** Optional hook called when the user picks up a card. */
  onPickUp?: (cardId: string, cardEl: HTMLElement) => void;
  /** Optional hook for "carry" reasoning UI. */
  onCarryStart?: (cardId: string) => void;
  onCarryEnd?: () => void;
}

interface PointerState {
  cardId: string;
  cardEl: HTMLElement;
  pointerId: number;
  // The element the card sat in when the gesture began, so we can return.
  originParent: HTMLElement;
  originNextSibling: ChildNode | null;
  // Offset from the pointer to the card's top-left, used for ghosting.
  dx: number;
  dy: number;
  // Last hovered zone, for hot styling.
  lastZone: HTMLElement | null;
}

const ATTR_CARD = "data-drag-card";
const ATTR_ZONE = "data-drag-zone";

/**
 * Mark a DOM element as a draggable card. The card carries a stable id;
 * the round uses it to look up content/correctness.
 */
export function markCard(el: HTMLElement, id: string): void {
  el.setAttribute(ATTR_CARD, id);
  el.setAttribute("tabindex", "0");
  el.setAttribute("role", "button");
  el.setAttribute("aria-grabbed", "false");
}

/** Mark a DOM element as a drop zone. */
export function markZone(el: HTMLElement, id: string): void {
  el.setAttribute(ATTR_ZONE, id);
  el.setAttribute("tabindex", "0");
  el.setAttribute("role", "region");
}

export function isCard(el: Element | null): el is HTMLElement {
  return !!el && el instanceof HTMLElement && el.hasAttribute(ATTR_CARD);
}

export function isZone(el: Element | null): el is HTMLElement {
  return !!el && el instanceof HTMLElement && el.hasAttribute(ATTR_ZONE);
}

function findCard(el: EventTarget | null): HTMLElement | null {
  if (!(el instanceof Element)) return null;
  return el.closest<HTMLElement>(`[${ATTR_CARD}]`);
}

function findZone(el: EventTarget | null): HTMLElement | null {
  if (!(el instanceof Element)) return null;
  return el.closest<HTMLElement>(`[${ATTR_ZONE}]`);
}

/**
 * Visually bounce a card to signal a wrong placement. This pairs with the
 * .card[data-bounce="true"] CSS animation.
 */
export function bounce(el: HTMLElement): void {
  el.setAttribute("data-bounce", "true");
  // Reset so the animation can replay on the next wrong drop.
  window.setTimeout(() => el.removeAttribute("data-bounce"), 400);
}

export interface DragBoardHandle {
  attach(root: HTMLElement): void;
  detach(): void;
  /** Programmatically pick up a card by id (used by keyboard handlers). */
  carry(cardId: string): void;
  /** Programmatically drop the carried card on a zone by id. */
  dropOn(zoneId: string): DropResult | null;
  /** Cancel any in-flight carry. */
  cancel(): void;
}

/**
 * Build a drag-and-drop controller bound to one `onDrop` handler. The
 * controller can be attached to any container and re-used across rounds
 * (each round creates its own).
 */
export function createDragBoard(opts: DraggableBoardOptions): DragBoardHandle {
  let root: HTMLElement | null = null;
  let pointer: PointerState | null = null;
  // Keyboard "carry" — independent of pointer drag; only one can be active.
  let carriedId: string | null = null;

  function clearHot(): void {
    if (!root) return;
    root.querySelectorAll<HTMLElement>(`[${ATTR_ZONE}][data-hot="true"]`).forEach(z => {
      z.removeAttribute("data-hot");
    });
  }

  function setHot(zoneEl: HTMLElement | null): void {
    clearHot();
    if (zoneEl) zoneEl.setAttribute("data-hot", "true");
  }

  function performDrop(cardId: string, cardEl: HTMLElement, zoneEl: HTMLElement): DropResult {
    const zoneId = zoneEl.getAttribute(ATTR_ZONE) || "";
    const result = opts.onDrop({ cardId, zoneId, cardEl, zoneEl });
    if (result === "accept") {
      cardEl.setAttribute("aria-grabbed", "false");
    } else if (result === "bounce") {
      bounce(cardEl);
    }
    return result;
  }

  // ─── Pointer handlers ───────────────────────────────────────────────
  function onPointerDown(e: PointerEvent): void {
    const cardEl = findCard(e.target);
    if (!cardEl) return;
    const cardId = cardEl.getAttribute(ATTR_CARD);
    if (!cardId) return;
    // Ignore secondary buttons.
    if (e.button !== 0 && e.pointerType === "mouse") return;
    e.preventDefault();
    cardEl.setPointerCapture(e.pointerId);

    const rect = cardEl.getBoundingClientRect();
    pointer = {
      cardId,
      cardEl,
      pointerId: e.pointerId,
      originParent: cardEl.parentElement!,
      originNextSibling: cardEl.nextSibling,
      dx: e.clientX - rect.left,
      dy: e.clientY - rect.top,
      lastZone: null,
    };
    cardEl.setAttribute("data-grabbed", "true");
    cardEl.setAttribute("aria-grabbed", "true");
    opts.onPickUp?.(cardId, cardEl);
  }

  function onPointerMove(e: PointerEvent): void {
    if (!pointer || e.pointerId !== pointer.pointerId) return;
    e.preventDefault();
    // Translate the card to follow the pointer. We use translate so we
    // don't disturb document flow.
    const x = e.clientX - pointer.dx;
    const y = e.clientY - pointer.dy;
    pointer.cardEl.style.position = "fixed";
    pointer.cardEl.style.left = `${x}px`;
    pointer.cardEl.style.top = `${y}px`;
    pointer.cardEl.style.pointerEvents = "none";

    const under = document.elementFromPoint(e.clientX, e.clientY);
    const zoneEl = findZone(under);
    if (zoneEl !== pointer.lastZone) {
      setHot(zoneEl);
      pointer.lastZone = zoneEl;
    }
  }

  function resetCardStyle(el: HTMLElement): void {
    el.style.position = "";
    el.style.left = "";
    el.style.top = "";
    el.style.pointerEvents = "";
    el.removeAttribute("data-grabbed");
  }

  function returnToOrigin(p: PointerState): void {
    // Re-insert in original position so the bank fills up cleanly again.
    if (p.originNextSibling) {
      p.originParent.insertBefore(p.cardEl, p.originNextSibling);
    } else {
      p.originParent.appendChild(p.cardEl);
    }
  }

  function onPointerUp(e: PointerEvent): void {
    if (!pointer || e.pointerId !== pointer.pointerId) return;
    const p = pointer;
    pointer = null;
    p.cardEl.releasePointerCapture(e.pointerId);

    resetCardStyle(p.cardEl);
    clearHot();

    if (p.lastZone) {
      const result = performDrop(p.cardId, p.cardEl, p.lastZone);
      if (result === "accept") {
        // Move the card into the zone.
        p.lastZone.appendChild(p.cardEl);
      } else {
        returnToOrigin(p);
      }
    } else {
      returnToOrigin(p);
    }
  }

  function onPointerCancel(e: PointerEvent): void {
    if (!pointer || e.pointerId !== pointer.pointerId) return;
    const p = pointer;
    pointer = null;
    resetCardStyle(p.cardEl);
    clearHot();
    returnToOrigin(p);
  }

  // ─── Keyboard handlers ──────────────────────────────────────────────
  function onKeyDown(e: KeyboardEvent): void {
    if (!root) return;
    const active = document.activeElement;
    if (!(active instanceof HTMLElement)) return;

    if (e.key === "Escape" && carriedId) {
      cancelCarry();
      e.preventDefault();
      return;
    }

    if (e.key === "Enter" || e.key === " ") {
      if (carriedId) {
        const zone = findZone(active);
        if (zone) {
          const cardEl = root.querySelector<HTMLElement>(`[${ATTR_CARD}="${carriedId}"]`);
          if (cardEl) {
            const result = performDrop(carriedId, cardEl, zone);
            if (result === "accept") {
              zone.appendChild(cardEl);
            }
          }
          cancelCarry();
          e.preventDefault();
        }
      } else {
        const card = findCard(active);
        if (card) {
          const id = card.getAttribute(ATTR_CARD);
          if (id) {
            carriedId = id;
            card.setAttribute("aria-grabbed", "true");
            card.setAttribute("data-grabbed", "true");
            opts.onCarryStart?.(id);
          }
          e.preventDefault();
        }
      }
    }
  }

  function cancelCarry(): void {
    if (!carriedId || !root) return;
    const card = root.querySelector<HTMLElement>(`[${ATTR_CARD}="${carriedId}"]`);
    if (card) {
      card.removeAttribute("data-grabbed");
      card.setAttribute("aria-grabbed", "false");
    }
    carriedId = null;
    opts.onCarryEnd?.();
  }

  // ─── Lifecycle ──────────────────────────────────────────────────────
  function attach(el: HTMLElement): void {
    if (root) detach();
    root = el;
    el.addEventListener("pointerdown", onPointerDown);
    el.addEventListener("pointermove", onPointerMove);
    el.addEventListener("pointerup", onPointerUp);
    el.addEventListener("pointercancel", onPointerCancel);
    el.addEventListener("keydown", onKeyDown);
  }

  function detach(): void {
    if (!root) return;
    root.removeEventListener("pointerdown", onPointerDown);
    root.removeEventListener("pointermove", onPointerMove);
    root.removeEventListener("pointerup", onPointerUp);
    root.removeEventListener("pointercancel", onPointerCancel);
    root.removeEventListener("keydown", onKeyDown);
    cancelCarry();
    root = null;
  }

  function carry(cardId: string): void {
    if (!root) return;
    const card = root.querySelector<HTMLElement>(`[${ATTR_CARD}="${cardId}"]`);
    if (!card) return;
    carriedId = cardId;
    card.setAttribute("aria-grabbed", "true");
    card.setAttribute("data-grabbed", "true");
    opts.onCarryStart?.(cardId);
  }

  function dropOn(zoneId: string): DropResult | null {
    if (!root || !carriedId) return null;
    const zone = root.querySelector<HTMLElement>(`[${ATTR_ZONE}="${zoneId}"]`);
    const card = root.querySelector<HTMLElement>(`[${ATTR_CARD}="${carriedId}"]`);
    if (!zone || !card) return null;
    const result = performDrop(carriedId, card, zone);
    if (result === "accept") zone.appendChild(card);
    cancelCarry();
    return result;
  }

  return { attach, detach, carry, dropOn, cancel: cancelCarry };
}
