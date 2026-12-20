import type { LayoutKind } from '../layout/layout';
import type { MinigameId, RunPhase } from '../run/run';

export type Direction = 'up' | 'down' | 'left' | 'right';

export type MappedInput =
  | { kind: 'direction'; dir: Direction }
  | { kind: 'action' }
  | { kind: 'pause' }
  | { kind: 'continue' }
  | { kind: 'confirm' };

export interface InputContext {
  phase: RunPhase;
  minigame: MinigameId;
  layout: LayoutKind;
  paused: boolean;
}

const DIRECTION_KEYS: Record<string, Direction> = {
  ArrowUp: 'up',
  ArrowDown: 'down',
  ArrowLeft: 'left',
  ArrowRight: 'right',
  w: 'up',
  a: 'left',
  s: 'down',
  d: 'right',
  W: 'up',
  A: 'left',
  S: 'down',
  D: 'right',
};

const CONFIRM_PHASES: ReadonlySet<RunPhase> = new Set(['start', 'complete', 'loss', 'passed']);

export function mapKey(key: string, repeat: boolean, context: InputContext): MappedInput | null {
  if (repeat) {
    return null;
  }

  if (key === 'Escape') {
    if (context.paused || context.phase === 'pause') {
      return { kind: 'continue' };
    }
    if (context.phase === 'play') {
      return { kind: 'pause' };
    }
    return null;
  }

  if (context.paused || context.phase === 'pause') {
    return null;
  }

  if (key === 'Enter' && CONFIRM_PHASES.has(context.phase)) {
    return { kind: 'confirm' };
  }

  if (key === ' ' && CONFIRM_PHASES.has(context.phase) && context.phase !== 'loss') {
    return { kind: 'confirm' };
  }

  if (context.phase !== 'play') {
    return null;
  }

  if (context.minigame === 'circle') {
    return null;
  }

  const dir = DIRECTION_KEYS[key];
  if (dir && context.minigame === 'snake') {
    return { kind: 'direction', dir };
  }

  if (key === ' ' && context.minigame === 'flappy') {
    return { kind: 'action' };
  }

  return null;
}

/** Which control panel press a released key ends, if any. */
export function mapKeyUp(key: string): 'direction' | 'action' | null {
  if (Object.hasOwn(DIRECTION_KEYS, key)) {
    return 'direction';
  }
  return key === ' ' ? 'action' : null;
}

export function isDirection(value: string | undefined): value is Direction {
  return value === 'up' || value === 'down' || value === 'left' || value === 'right';
}

export function swipeDirection(dx: number, dy: number, threshold = 18): Direction | null {
  if (Math.hypot(dx, dy) < threshold) {
    return null;
  }
  if (Math.abs(dx) >= Math.abs(dy)) {
    return dx >= 0 ? 'right' : 'left';
  }
  return dy >= 0 ? 'down' : 'up';
}
