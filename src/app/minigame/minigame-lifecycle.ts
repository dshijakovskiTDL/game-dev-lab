export const CELEBRATE_MS = 700;
export const CELEBRATE_REDUCED_MS = 200;
export const LOSS_HOLD_MS = 1000;
/** Each toggle hides or shows the piece; 250ms keeps it under three flashes a second. */
export const LOSS_BLINK_MS = 250;
/** Tick cadence for hold countdowns; evenly divides all hold and blink durations. */
export const HOLD_TICK_MS = 50;

export type LifecyclePhase =
  'detached' | 'running' | 'frozen' | 'celebrating' | 'holdingLoss' | 'over';

export type LifecycleState =
  | { readonly phase: 'detached' }
  | { readonly phase: 'running' }
  | { readonly phase: 'frozen' }
  | { readonly phase: 'celebrating'; readonly remainingMs: number }
  | {
      readonly phase: 'holdingLoss';
      readonly remainingMs: number;
      readonly elapsedMs: number;
      readonly blink: boolean;
    }
  | { readonly phase: 'over' };

export type LifecycleEvent =
  | { readonly type: 'attach'; readonly frozen: boolean }
  | { readonly type: 'freeze' }
  | { readonly type: 'unfreeze' }
  | { readonly type: 'celebrate'; readonly reducedMotion: boolean }
  | { readonly type: 'holdLoss'; readonly reducedMotion: boolean }
  | { readonly type: 'tick'; readonly ms: number; readonly frozen: boolean }
  | { readonly type: 'stop' };

export function createLifecycle(): LifecycleState {
  return { phase: 'detached' };
}

export function reduceLifecycle(state: LifecycleState, event: LifecycleEvent): LifecycleState {
  switch (event.type) {
    case 'attach':
      if (state.phase !== 'detached') {
        return state;
      }
      return event.frozen ? { phase: 'frozen' } : { phase: 'running' };
    case 'freeze':
      return state.phase === 'running' ? { phase: 'frozen' } : state;
    case 'unfreeze':
      return state.phase === 'frozen' ? { phase: 'running' } : state;
    case 'celebrate':
      return {
        phase: 'celebrating',
        remainingMs: event.reducedMotion ? CELEBRATE_REDUCED_MS : CELEBRATE_MS,
      };
    case 'holdLoss':
      return {
        phase: 'holdingLoss',
        remainingMs: LOSS_HOLD_MS,
        elapsedMs: 0,
        blink: !event.reducedMotion,
      };
    case 'tick':
      if (state.phase === 'celebrating') {
        const remainingMs = Math.max(0, state.remainingMs - event.ms);
        return remainingMs === 0 ? { phase: 'over' } : { phase: 'celebrating', remainingMs };
      }
      if (state.phase === 'holdingLoss') {
        if (event.frozen) {
          return state;
        }
        const remainingMs = Math.max(0, state.remainingMs - event.ms);
        if (remainingMs === 0) {
          return { phase: 'over' };
        }
        return {
          ...state,
          remainingMs,
          elapsedMs: state.elapsedMs + event.ms,
        };
      }
      return state;
    case 'stop':
      return { phase: 'over' };
  }
}

/** False while the lost piece blinks off during the loss hold. */
export function pieceShown(state: LifecycleState): boolean {
  if (state.phase !== 'holdingLoss' || !state.blink) {
    return true;
  }
  return Math.floor(state.elapsedMs / LOSS_BLINK_MS) % 2 === 0;
}

export function prefersReducedMotion(view: Window | null): boolean {
  return typeof view?.matchMedia === 'function'
    ? view.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}
