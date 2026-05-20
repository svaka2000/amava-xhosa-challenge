import { describe, expect, it, beforeEach } from "vitest";
import { createDragBoard, markCard, markZone } from "./draggable";

function setup() {
  document.body.innerHTML = "";
  const root = document.createElement("div");
  document.body.appendChild(root);

  const bank = document.createElement("div");
  const zoneA = document.createElement("div");
  const zoneB = document.createElement("div");
  const cardX = document.createElement("button");
  cardX.textContent = "X";
  bank.appendChild(cardX);
  root.appendChild(bank);
  root.appendChild(zoneA);
  root.appendChild(zoneB);

  markCard(cardX, "x");
  markZone(zoneA, "A");
  markZone(zoneB, "B");

  return { root, bank, zoneA, zoneB, cardX };
}

describe("draggable keyboard flow", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  it("accepts a correct drop and moves the card", () => {
    const { root, zoneA, cardX } = setup();
    const board = createDragBoard({
      onDrop: ({ zoneId }) => (zoneId === "A" ? "accept" : "bounce"),
    });
    board.attach(root);

    board.carry("x");
    const result = board.dropOn("A");

    expect(result).toBe("accept");
    expect(zoneA.contains(cardX)).toBe(true);
  });

  it("bounces a card on the wrong zone and leaves it in its origin", () => {
    const { root, bank, zoneB, cardX } = setup();
    const board = createDragBoard({
      onDrop: ({ zoneId }) => (zoneId === "A" ? "accept" : "bounce"),
    });
    board.attach(root);

    board.carry("x");
    const result = board.dropOn("B");

    expect(result).toBe("bounce");
    expect(bank.contains(cardX)).toBe(true);
    expect(zoneB.contains(cardX)).toBe(false);
  });

  it("Escape cancels a carry", () => {
    const { root, cardX } = setup();
    const board = createDragBoard({ onDrop: () => "accept" });
    board.attach(root);

    cardX.focus();
    board.carry("x");
    expect(cardX.getAttribute("aria-grabbed")).toBe("true");

    board.cancel();
    expect(cardX.getAttribute("aria-grabbed")).toBe("false");
  });

  it("does nothing on dropOn when no card is carried", () => {
    const { root } = setup();
    const board = createDragBoard({ onDrop: () => "accept" });
    board.attach(root);

    expect(board.dropOn("A")).toBeNull();
  });

  it("detach cancels any active carry", () => {
    const { root, cardX } = setup();
    const board = createDragBoard({ onDrop: () => "accept" });
    board.attach(root);
    board.carry("x");
    board.detach();
    expect(cardX.getAttribute("aria-grabbed")).toBe("false");
  });
});
