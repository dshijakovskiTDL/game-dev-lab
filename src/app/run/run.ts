import { promptLine } from '../copy/copy';
import type { LayoutKind } from '../layout/layout';

export const INTRO_MS = 3000;
export const CUTOFF_HOLD_MS = 2000;
export const CIRCLE_ATTEMPTS = 5;

export type LevelNumber = 1 | 2 | 3;
export type MinigameId = 'snake' | 'flappy' | 'circle';
export type RunPhase =
  'start' | 'intro' | 'play' | 'pause' | 'loss' | 'complete' | 'cutoffHold' | 'passed' | 'cutoff';

export interface CircleProgress {
  readonly attempts: number;
  readonly lastAccuracy: number | null;
  readonly bestAccuracy: number;
  readonly missLine: string;
  readonly invalidLine: string;
}

export type RunState =
  | { readonly phase: 'start' }
  | { readonly phase: 'intro'; readonly level: LevelNumber; readonly remainingMs: number }
  | {
      readonly phase: 'play';
      readonly level: LevelNumber;
      readonly progress: number;
      readonly circle?: CircleProgress;
    }
  | {
      readonly phase: 'pause';
      readonly level: LevelNumber;
      readonly progress: number;
      readonly circle?: CircleProgress;
    }
  | { readonly phase: 'loss'; readonly level: LevelNumber; readonly lossLine: string }
  | { readonly phase: 'complete'; readonly level: LevelNumber }
  | {
      readonly phase: 'cutoffHold';
      readonly level: 3;
      readonly remainingMs: number;
      readonly progress: number;
      readonly circle: CircleProgress;
    }
  | { readonly phase: 'passed' }
  | { readonly phase: 'cutoff' };

export type RunEvent =
  | { type: 'confirm'; level?: LevelNumber }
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

export interface RunScreen {
  readonly title: string;
  readonly prompt: string;
  readonly showChrome: boolean;
  readonly showPlay: boolean;
}

export const LEVELS: Record<
  LevelNumber,
  { minigame: MinigameId; rank: 'Junior' | 'Intermediate' | 'Senior'; name: string }
> = {
  1: { minigame: 'snake', rank: 'Junior', name: 'Snake' },
  2: { minigame: 'flappy', rank: 'Intermediate', name: 'Flappy Potato' },
  3: { minigame: 'circle', rank: 'Senior', name: 'Circle Drawer' },
};

const INITIAL_CIRCLE: CircleProgress = {
  attempts: 0,
  lastAccuracy: null,
  bestAccuracy: 0,
  missLine: '',
  invalidLine: '',
};

export function createRun(): RunState {
  return { phase: 'start' };
}

function intro(level: LevelNumber): RunState {
  return { phase: 'intro', level, remainingMs: INTRO_MS };
}

function play(level: LevelNumber): RunState {
  return level === 3
    ? { phase: 'play', level, progress: 0, circle: INITIAL_CIRCLE }
    : { phase: 'play', level, progress: 0 };
}

function afterComplete(level: LevelNumber): RunState {
  if (level === 3) {
    return { phase: 'passed' };
  }
  return intro((level + 1) as LevelNumber);
}

export function runLevel(state: RunState): LevelNumber {
  switch (state.phase) {
    case 'start':
      return 1;
    case 'passed':
    case 'cutoff':
      return 3;
    default:
      return state.level;
  }
}

export function runProgress(state: RunState): number {
  switch (state.phase) {
    case 'play':
    case 'pause':
    case 'cutoffHold':
      return state.progress;
    case 'complete':
    case 'passed':
      return 1;
    default:
      return 0;
  }
}

export function runCircle(state: RunState): CircleProgress | null {
  if (state.phase === 'play' || state.phase === 'pause') {
    return state.circle ?? null;
  }
  if (state.phase === 'cutoffHold') {
    return state.circle;
  }
  return null;
}

export function runScreen(state: RunState, layout: LayoutKind): RunScreen {
  const { phase } = state;
  const title =
    phase === 'start' || phase === 'passed' || phase === 'cutoff'
      ? 'GameDevLab'
      : `${LEVELS[runLevel(state)].name} | GameDevLab`;
  const prompt =
    phase === 'start' || phase === 'complete' || phase === 'loss' || phase === 'passed'
      ? promptLine(phase, layout)
      : '';
  return {
    title,
    prompt,
    showChrome: phase !== 'start',
    showPlay: phase === 'play' || phase === 'pause' || phase === 'cutoffHold',
  };
}

export function reduceRun(state: RunState, event: RunEvent): RunState {
  switch (event.type) {
    case 'confirm':
      switch (state.phase) {
        case 'start':
          return intro(event.level ?? 1);
        case 'complete':
          return afterComplete(state.level);
        case 'loss':
          return intro(state.level);
        case 'passed':
          return createRun();
        default:
          return state;
      }
    case 'tick': {
      if (state.phase !== 'intro' && state.phase !== 'cutoffHold') {
        return state;
      }
      const remainingMs = Math.max(0, state.remainingMs - event.ms);
      if (remainingMs > 0) {
        return { ...state, remainingMs };
      }
      return state.phase === 'intro' ? play(state.level) : { phase: 'cutoff' };
    }
    case 'pause':
      return state.phase === 'play' ? { ...state, phase: 'pause' } : state;
    case 'continue':
      return state.phase === 'pause' ? { ...state, phase: 'play' } : state;
    case 'restart':
      return state.phase === 'pause' || state.phase === 'loss' ? intro(state.level) : state;
    case 'startOver':
      return state.phase === 'pause' || state.phase === 'passed' ? createRun() : state;
    case 'goal':
      if (state.phase !== 'play' || LEVELS[state.level].minigame === 'circle') {
        return state;
      }
      return { phase: 'complete', level: state.level };
    case 'lost':
      if (state.phase !== 'play' || LEVELS[state.level].minigame === 'circle') {
        return state;
      }
      return { phase: 'loss', level: state.level, lossLine: event.lossLine ?? '' };
    case 'attempt': {
      if (state.phase !== 'play' || !state.circle) {
        return state;
      }
      const attempts = state.circle.attempts + 1;
      const bestAccuracy = Math.max(state.circle.bestAccuracy, event.accuracy);
      if (event.accuracy >= 100) {
        return { phase: 'complete', level: state.level };
      }
      const circle: CircleProgress = {
        attempts,
        lastAccuracy: event.accuracy,
        bestAccuracy,
        missLine: event.missLine ?? state.circle.missLine,
        invalidLine: '',
      };
      const progress = bestAccuracy / 100;
      if (attempts >= CIRCLE_ATTEMPTS) {
        return {
          phase: 'cutoffHold',
          level: 3,
          remainingMs: CUTOFF_HOLD_MS,
          progress,
          circle,
        };
      }
      return { ...state, progress, circle };
    }
    case 'invalidStroke':
      if (state.phase !== 'play' || !state.circle || !event.invalidLine) {
        return state;
      }
      return { ...state, circle: { ...state.circle, invalidLine: event.invalidLine } };
    case 'strokeStart':
      if (
        state.phase !== 'play' ||
        !state.circle ||
        (!state.circle.missLine && !state.circle.invalidLine)
      ) {
        return state;
      }
      return { ...state, circle: { ...state.circle, missLine: '', invalidLine: '' } };
    case 'layoutChange':
      return state.phase === 'play' || state.phase === 'pause' ? intro(state.level) : state;
    case 'progress':
      return state.phase === 'play' ? { ...state, progress: event.value } : state;
    default:
      return state;
  }
}

export function introCount(remainingMs: number): number {
  return Math.max(1, Math.ceil(remainingMs / 1000));
}
