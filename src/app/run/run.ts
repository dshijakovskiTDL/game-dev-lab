export const INTRO_MS = 3000;
export const CUTOFF_HOLD_MS = 2000;
export const CIRCLE_ATTEMPTS = 5;

export type LevelNumber = 1 | 2 | 3;
export type MinigameId = 'snake' | 'flappy' | 'circle';
export type RunPhase =
  'start' | 'intro' | 'play' | 'pause' | 'loss' | 'complete' | 'passed' | 'cutoff';

export interface RunState {
  phase: RunPhase;
  level: LevelNumber;
  remainingMs: number;
  attempts: number;
  bestAccuracy: number;
  progress: number;
  lossLine: string;
  missLine: string;
  invalidLine: string;
}

export type RunEvent =
  | { type: 'start'; level?: LevelNumber }
  | { type: 'tick'; ms: number }
  | { type: 'pause' }
  | { type: 'continue' }
  | { type: 'restart' }
  | { type: 'startOver' }
  | { type: 'goal' }
  | { type: 'lost'; lossLine?: string }
  | { type: 'attempt'; accuracy: number; missLine?: string }
  | { type: 'invalidStroke'; invalidLine?: string }
  | { type: 'strokeStart' }
  | { type: 'layoutChange' }
  | { type: 'progress'; value: number };

export const LEVELS: Record<
  LevelNumber,
  { minigame: MinigameId; rank: 'Junior' | 'Intermediate' | 'Senior'; name: string }
> = {
  1: { minigame: 'snake', rank: 'Junior', name: 'Snake' },
  2: { minigame: 'flappy', rank: 'Intermediate', name: 'Flappy Potato' },
  3: { minigame: 'circle', rank: 'Senior', name: 'Circle Drawer' },
};

export function createRun(): RunState {
  return {
    phase: 'start',
    level: 1,
    remainingMs: 0,
    attempts: 0,
    bestAccuracy: 0,
    progress: 0,
    lossLine: '',
    missLine: '',
    invalidLine: '',
  };
}

function intro(level: LevelNumber): RunState {
  return { ...createRun(), phase: 'intro', level, remainingMs: INTRO_MS };
}

function clearCircleLines(state: RunState): RunState {
  return state.missLine || state.invalidLine ? { ...state, missLine: '', invalidLine: '' } : state;
}

function play(state: RunState): RunState {
  return { ...state, phase: 'play', remainingMs: 0 };
}

function afterComplete(state: RunState): RunState {
  if (state.level === 3) {
    return { ...state, phase: 'passed', remainingMs: 0 };
  }
  return intro((state.level + 1) as LevelNumber);
}

export function reduceRun(state: RunState, event: RunEvent): RunState {
  switch (event.type) {
    case 'start':
      if (state.phase === 'start') {
        return intro(event.level ?? 1);
      }
      if (state.phase === 'complete') {
        return clearCircleLines(afterComplete(state));
      }
      return clearCircleLines(state);
    case 'tick': {
      if (state.phase !== 'intro' && !(state.phase === 'play' && state.remainingMs > 0)) {
        return state;
      }
      const remainingMs = Math.max(0, state.remainingMs - event.ms);
      if (remainingMs > 0) {
        return { ...state, remainingMs };
      }
      if (state.phase === 'intro') {
        return play({ ...state, remainingMs: 0 });
      }
      return { ...state, phase: 'cutoff', remainingMs: 0 };
    }
    case 'pause':
      return state.phase === 'play' && state.remainingMs === 0
        ? { ...state, phase: 'pause' }
        : state;
    case 'continue':
      return state.phase === 'pause' ? { ...state, phase: 'play' } : state;
    case 'restart':
      if (state.phase === 'pause' || state.phase === 'loss') {
        return intro(state.level);
      }
      return clearCircleLines(state);
    case 'startOver':
      if (state.phase === 'pause' || state.phase === 'passed') {
        return createRun();
      }
      return clearCircleLines(state);
    case 'goal':
      if (state.phase !== 'play' || LEVELS[state.level].minigame === 'circle') {
        return state;
      }
      return { ...state, phase: 'complete', remainingMs: 0, progress: 1 };
    case 'lost':
      if (state.phase !== 'play' || LEVELS[state.level].minigame === 'circle') {
        return state;
      }
      return { ...state, phase: 'loss', remainingMs: 0, lossLine: event.lossLine ?? '' };
    case 'attempt': {
      if (
        state.phase !== 'play' ||
        LEVELS[state.level].minigame !== 'circle' ||
        state.remainingMs > 0
      ) {
        return state;
      }
      const attempts = state.attempts + 1;
      const bestAccuracy = Math.max(state.bestAccuracy, event.accuracy);
      if (event.accuracy >= 100) {
        return {
          ...state,
          phase: 'complete',
          remainingMs: 0,
          attempts,
          bestAccuracy: 100,
          progress: 1,
          missLine: '',
          invalidLine: '',
        };
      }
      const lines = {
        missLine: event.missLine ?? state.missLine,
        invalidLine: '',
      };
      if (attempts >= CIRCLE_ATTEMPTS) {
        return {
          ...state,
          ...lines,
          attempts,
          bestAccuracy,
          progress: bestAccuracy / 100,
          remainingMs: CUTOFF_HOLD_MS,
        };
      }
      return { ...state, ...lines, attempts, bestAccuracy, progress: bestAccuracy / 100 };
    }
    case 'invalidStroke':
      if (state.phase !== 'play' || !event.invalidLine) {
        return state;
      }
      return { ...state, invalidLine: event.invalidLine };
    case 'strokeStart':
      return clearCircleLines(state);
    case 'layoutChange':
      return state.phase === 'play' || state.phase === 'pause'
        ? intro(state.level)
        : clearCircleLines(state);
    case 'progress':
      return state.phase === 'play' ? { ...state, progress: event.value } : state;
    default:
      return state;
  }
}

export function introCount(remainingMs: number): number {
  return Math.max(1, Math.ceil(remainingMs / 1000));
}
