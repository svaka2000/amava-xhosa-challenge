import { createRound1 } from "./round1";
import { createRound2 } from "./round2";
import { createRound3 } from "./round3";
import { createRound4 } from "./round4";
import { createRound5 } from "./round5";
import { createRound6 } from "./round6";
import type { Round, RoundHost } from "./types";
import type { RoundId } from "../state/game";

export const ROUND_TITLES: Record<RoundId, string> = {
  1: "The Timeline",
  2: "Two Truths and a Distortion",
  3: "Build the Umzi",
  4: "Resistance Match",
  5: "Decode the Beads",
  6: "Pronounce It",
};

export function createRound(id: RoundId, host: RoundHost): Round {
  switch (id) {
    case 1: return createRound1(host);
    case 2: return createRound2(host);
    case 3: return createRound3(host);
    case 4: return createRound4(host);
    case 5: return createRound5(host);
    case 6: return createRound6(host);
  }
}
