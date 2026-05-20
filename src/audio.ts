/**
 * audio.ts — tiny optional sound system. WebAudio-only (no asset files
 * shipped), so the whole game stays static. Off by default; enabled via
 * the host control bar. Tones are intentionally short and gentle — there
 * is no "wrong answer" buzz of shame.
 */

let ctx: AudioContext | null = null;
let enabled = false;

function ensure(): AudioContext | null {
  if (!enabled) return null;
  if (!ctx) {
    try {
      ctx = new (window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext)();
    } catch {
      ctx = null;
    }
  }
  return ctx;
}

export function setAudioEnabled(on: boolean): void {
  enabled = on;
  if (!on && ctx) {
    ctx.close().catch(() => {});
    ctx = null;
  }
}

function tone(freq: number, dur: number, gainPeak = 0.18, type: OscillatorType = "sine"): void {
  const c = ensure();
  if (!c) return;
  const osc = c.createOscillator();
  const g = c.createGain();
  osc.frequency.value = freq;
  osc.type = type;
  g.gain.value = 0;
  osc.connect(g).connect(c.destination);
  const now = c.currentTime;
  g.gain.linearRampToValueAtTime(gainPeak, now + 0.01);
  g.gain.exponentialRampToValueAtTime(0.001, now + dur);
  osc.start(now);
  osc.stop(now + dur + 0.02);
}

/** Soft tick on pickup or hover. */
export function tickSound(): void { tone(880, 0.06, 0.06, "triangle"); }

/** Warm chime on a correct lock. */
export function correctSound(): void { tone(660, 0.18, 0.12, "sine"); tone(990, 0.22, 0.08, "sine"); }

/** Gentle bounce — *never* harsh. */
export function bounceSound(): void { tone(220, 0.16, 0.07, "sine"); }

/** Light flourish on round complete. */
export function flourishSound(): void {
  const c = ensure();
  if (!c) return;
  const notes = [523, 659, 784, 988];
  notes.forEach((f, i) => window.setTimeout(() => tone(f, 0.16, 0.12, "triangle"), i * 70));
}
