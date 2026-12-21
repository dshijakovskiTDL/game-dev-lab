import type { Point } from './circle';

export const MIN_POINT_STEP = 0.6;

export type StrokeState =
  | { readonly kind: 'idle'; readonly points: readonly Point[] }
  | { readonly kind: 'drawing'; readonly pointerId: number; readonly points: readonly Point[] };

export type StrokeEvent =
  | { readonly type: 'down'; readonly pointerId: number; readonly point: Point }
  | { readonly type: 'move'; readonly pointerId: number; readonly point: Point }
  | { readonly type: 'up'; readonly pointerId: number }
  | { readonly type: 'cancel' };

export interface StrokeTransition {
  readonly state: StrokeState;
  readonly completed?: readonly Point[];
}

export function createStroke(): StrokeState {
  return { kind: 'idle', points: [] };
}

export function reduceStroke(state: StrokeState, event: StrokeEvent): StrokeTransition {
  switch (event.type) {
    case 'down':
      if (state.kind === 'drawing') {
        return { state };
      }
      return {
        state: { kind: 'drawing', pointerId: event.pointerId, points: [event.point] },
      };
    case 'move': {
      if (state.kind !== 'drawing' || event.pointerId !== state.pointerId) {
        return { state };
      }
      const last = state.points[state.points.length - 1];
      if (last && Math.hypot(event.point.x - last.x, event.point.y - last.y) < MIN_POINT_STEP) {
        return { state };
      }
      return { state: { ...state, points: [...state.points, event.point] } };
    }
    case 'up':
      if (state.kind !== 'drawing' || event.pointerId !== state.pointerId) {
        return { state };
      }
      return state.points.length < 2
        ? { state: { kind: 'idle', points: [] } }
        : { state: { kind: 'idle', points: state.points }, completed: state.points };
    case 'cancel':
      return state.kind === 'drawing' ? { state: { kind: 'idle', points: [] } } : { state };
  }
}
