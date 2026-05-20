import type { BeadColor, BeadNode, BeadShape, BeadPiece } from "../content/round5-beadwork";

/**
 * beadwork.ts — renders a beadwork piece onto a 2D canvas.
 *
 * Beads are laid out on a grid. Each bead is drawn as one of:
 *   - circle: a filled circle (the default bead)
 *   - diamond: a rotated square (the "stars" symbol)
 *   - triangle: an upward triangle (the "femininity" symbol)
 *   - zigzag: a horizontal zig-zag stroke (the "rivers" symbol)
 *
 * Color values come from CSS custom properties (--bead-*) so the canvas
 * uses the same palette as the rest of the app. Pattern alone is never
 * the only signal — every shape is geometrically distinguishable, not
 * just color-coded, so it works for color-blind students too.
 */

export interface RenderOptions {
  /** Pixel padding around the grid. */
  padding?: number;
  /** Force a specific cell size; otherwise scales to fit. */
  cellSize?: number;
  /** Highlight a specific row (used for hover/explanation). */
  highlightRow?: number;
}

const CSS_VAR: Record<BeadColor, string> = {
  white: "--bead-white",
  blue:  "--bead-blue",
  green: "--bead-green",
  red:   "--bead-red",
  black: "--bead-black",
};

function colorFor(c: BeadColor): string {
  if (typeof window === "undefined") return "#000";
  const value = getComputedStyle(document.documentElement).getPropertyValue(CSS_VAR[c]).trim();
  return value || "#000";
}

export function renderBeadwork(canvas: HTMLCanvasElement, piece: BeadPiece, opts: RenderOptions = {}): void {
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const rect = canvas.getBoundingClientRect();
  // If the canvas isn't laid out yet (zero size), defer drawing — the
  // ResizeObserver in the round will call us again once it has dimensions.
  if (rect.width < 4 || rect.height < 4) return;

  // Scale to device pixel ratio for crispness on projectors.
  const dpr = window.devicePixelRatio || 1;
  const width = rect.width;
  const height = rect.height;
  canvas.width = Math.floor(width * dpr);
  canvas.height = Math.floor(height * dpr);
  ctx.scale(dpr, dpr);

  ctx.clearRect(0, 0, width, height);

  const padding = Math.min(opts.padding ?? 18, Math.floor(Math.min(width, height) / 4));
  const usableW = Math.max(1, width - padding * 2);
  const usableH = Math.max(1, height - padding * 2);
  const cellSize = Math.max(2, opts.cellSize ?? Math.min(usableW / piece.cols, usableH / piece.rows));
  const gridW = cellSize * piece.cols;
  const gridH = cellSize * piece.rows;
  const offsetX = (width - gridW) / 2;
  const offsetY = (height - gridH) / 2;

  // Row highlight band.
  if (opts.highlightRow !== undefined) {
    ctx.fillStyle = "rgba(216, 161, 59, 0.18)";
    ctx.fillRect(
      offsetX,
      offsetY + opts.highlightRow * cellSize,
      gridW,
      cellSize,
    );
  }

  // Draw each bead.
  for (const bead of piece.beads) {
    const x = offsetX + bead.col * cellSize + cellSize / 2;
    const y = offsetY + bead.row * cellSize + cellSize / 2;
    drawBead(ctx, bead, x, y, cellSize * 0.86);
  }
}

function drawBead(ctx: CanvasRenderingContext2D, bead: BeadNode, cx: number, cy: number, size: number): void {
  const fill = colorFor(bead.color);
  ctx.fillStyle = fill;
  ctx.strokeStyle = "rgba(0,0,0,0.85)";
  ctx.lineWidth = Math.max(1, size * 0.06);

  drawShape(ctx, bead.shape, cx, cy, size);
  ctx.fill();
  ctx.stroke();

  // For black beads, add a thin white highlight so they read on dark
  // ground when neighbors are also dark.
  if (bead.color === "black") {
    ctx.save();
    ctx.fillStyle = "rgba(255,255,255,0.18)";
    ctx.beginPath();
    ctx.ellipse(cx - size * 0.18, cy - size * 0.18, size * 0.12, size * 0.07, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawShape(ctx: CanvasRenderingContext2D, shape: BeadShape, cx: number, cy: number, size: number): void {
  const r = size / 2;
  ctx.beginPath();
  switch (shape) {
    case "circle":
      ctx.arc(cx, cy, r * 0.78, 0, Math.PI * 2);
      break;
    case "diamond": {
      ctx.moveTo(cx, cy - r * 0.85);
      ctx.lineTo(cx + r * 0.85, cy);
      ctx.lineTo(cx, cy + r * 0.85);
      ctx.lineTo(cx - r * 0.85, cy);
      ctx.closePath();
      break;
    }
    case "triangle": {
      ctx.moveTo(cx, cy - r * 0.85);
      ctx.lineTo(cx + r * 0.78, cy + r * 0.7);
      ctx.lineTo(cx - r * 0.78, cy + r * 0.7);
      ctx.closePath();
      break;
    }
    case "zigzag": {
      // A small "M"-shaped zigzag, fattened so it reads as a bead unit.
      const step = r * 0.7;
      ctx.moveTo(cx - step, cy + step * 0.4);
      ctx.lineTo(cx - step / 2, cy - step * 0.4);
      ctx.lineTo(cx, cy + step * 0.4);
      ctx.lineTo(cx + step / 2, cy - step * 0.4);
      ctx.lineTo(cx + step, cy + step * 0.4);
      // Close back as a thick band so it has area.
      ctx.lineTo(cx + step, cy + step * 0.9);
      ctx.lineTo(cx - step, cy + step * 0.9);
      ctx.closePath();
      break;
    }
  }
}
