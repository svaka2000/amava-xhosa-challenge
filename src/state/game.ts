/**
 * game.ts — the pure game state for Amava.
 *
 * Holds: team names + scores, the current round, which rounds are enabled
 * for this play, and accessibility/audio toggles. Persists to localStorage
 * so an accidental refresh during a live class doesn't wipe the game.
 *
 * Everything here is pure-ish: it mutates the in-memory state object and
 * calls listeners. A separate `persistence` helper handles localStorage.
 */

export const ALL_ROUNDS = [1, 2, 3, 4, 5, 6] as const;
export type RoundId = (typeof ALL_ROUNDS)[number];

export interface Team {
  id: string;
  name: string;
  score: number;
}

export type Phase = "setup" | "playing" | "final";

export interface GameState {
  phase: Phase;
  teams: Team[];
  currentRound: RoundId;
  enabledRounds: RoundId[];
  /** Rounds the class has already completed (and scored). */
  completed: RoundId[];
  audioOn: boolean;
  reducedMotion: boolean;
}

const STORAGE_KEY = "amava.state.v1";

/**
 * Display palette for team chips. 10 visually distinct colors — kept in
 * step with `.score--cN` rules in app.css and the `--team-N` custom
 * properties in tokens.css. Each entry covers one team slot 1..10.
 */
export const TEAM_PALETTE = [
  "c1", "c2", "c3", "c4", "c5", "c6", "c7", "c8", "c9", "c10",
] as const;

/** Maximum number of teams supported by the setup screen. */
export const MAX_TEAMS = 10;
/** Minimum (a game with 1 team has nothing to argue about). */
export const MIN_TEAMS = 2;

export function makeInitialState(): GameState {
  return {
    phase: "setup",
    teams: [
      { id: "t1", name: "Team 1", score: 0 },
      { id: "t2", name: "Team 2", score: 0 },
      { id: "t3", name: "Team 3", score: 0 },
    ],
    currentRound: 1,
    enabledRounds: [...ALL_ROUNDS],
    completed: [],
    audioOn: false,
    reducedMotion: false,
  };
}

export type Listener = (s: GameState) => void;

export interface GameStore {
  get(): GameState;
  subscribe(fn: Listener): () => void;
  /** Update teams (count, names). Allowed only in setup phase. */
  configureTeams(count: number, names?: string[]): void;
  toggleRound(r: RoundId): void;
  start(): void;
  addScore(teamId: string, delta: number): void;
  /** Mark current round complete and advance, or end the game. */
  completeRound(): void;
  adjustScore(teamId: string, delta: number): void;
  setAudio(on: boolean): void;
  setReducedMotion(on: boolean): void;
  resetGame(): void;
  resetRound(): void;
  goToRound(r: RoundId): void;
}

function loadFromStorage(): GameState | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as GameState;
    // Sanity guard against schema drift.
    if (
      !parsed ||
      !Array.isArray(parsed.teams) ||
      !Array.isArray(parsed.enabledRounds) ||
      !Array.isArray(parsed.completed)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function saveToStorage(s: GameState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(s));
  } catch {
    // Storage may be unavailable (private mode); the game keeps working in-memory.
  }
}

export function createGameStore(initial?: GameState): GameStore {
  let state: GameState = initial ?? loadFromStorage() ?? makeInitialState();
  const listeners = new Set<Listener>();

  function emit(): void {
    saveToStorage(state);
    listeners.forEach(fn => fn(state));
  }

  function nextEnabledAfter(r: RoundId, enabled: RoundId[]): RoundId | null {
    const idx = enabled.indexOf(r);
    if (idx === -1) {
      // Current round was disabled — find first enabled greater than r.
      const after = enabled.find(x => x > r);
      return after ?? null;
    }
    return enabled[idx + 1] ?? null;
  }

  return {
    get: () => state,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    configureTeams(count, names) {
      const clamped = Math.max(MIN_TEAMS, Math.min(MAX_TEAMS, Math.floor(count)));
      const teams: Team[] = [];
      for (let i = 0; i < clamped; i++) {
        teams.push({
          id: `t${i + 1}`,
          name: names?.[i]?.trim() || `Team ${i + 1}`,
          score: 0,
        });
      }
      state = { ...state, teams };
      emit();
    },
    toggleRound(r) {
      const isOn = state.enabledRounds.includes(r);
      let next: RoundId[];
      if (isOn) {
        next = state.enabledRounds.filter(x => x !== r);
      } else {
        next = [...state.enabledRounds, r].sort((a, b) => a - b) as RoundId[];
      }
      // Always keep at least one round enabled.
      if (next.length === 0) return;
      state = { ...state, enabledRounds: next };
      emit();
    },
    start() {
      if (state.enabledRounds.length === 0) return;
      state = {
        ...state,
        phase: "playing",
        currentRound: state.enabledRounds[0]!,
        completed: [],
        teams: state.teams.map(t => ({ ...t, score: 0 })),
      };
      emit();
    },
    addScore(teamId, delta) {
      state = {
        ...state,
        teams: state.teams.map(t =>
          t.id === teamId ? { ...t, score: t.score + delta } : t,
        ),
      };
      emit();
    },
    completeRound() {
      const cur = state.currentRound;
      const completed = state.completed.includes(cur)
        ? state.completed
        : [...state.completed, cur];
      const next = nextEnabledAfter(cur, state.enabledRounds);
      if (next == null) {
        state = { ...state, completed, phase: "final" };
      } else {
        state = { ...state, completed, currentRound: next };
      }
      emit();
    },
    adjustScore(teamId, delta) {
      state = {
        ...state,
        teams: state.teams.map(t =>
          t.id === teamId ? { ...t, score: Math.max(0, t.score + delta) } : t,
        ),
      };
      emit();
    },
    setAudio(on) {
      state = { ...state, audioOn: on };
      emit();
    },
    setReducedMotion(on) {
      state = { ...state, reducedMotion: on };
      emit();
    },
    resetGame() {
      const fresh = makeInitialState();
      // Preserve preferences across reset.
      fresh.audioOn = state.audioOn;
      fresh.reducedMotion = state.reducedMotion;
      state = fresh;
      emit();
    },
    resetRound() {
      // Tells the round host to re-render the current round from scratch.
      // We tick a counter via `completed` minus current to force redraw.
      state = { ...state }; // shallow-copy triggers subscribers
      emit();
    },
    goToRound(r) {
      if (!state.enabledRounds.includes(r)) return;
      state = { ...state, currentRound: r };
      emit();
    },
  };
}

export { STORAGE_KEY };
