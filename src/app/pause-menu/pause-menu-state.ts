export type PauseMenuState =
  | { readonly kind: 'closed' }
  | { readonly kind: 'menu'; readonly index: number }
  | { readonly kind: 'confirm'; readonly failed: boolean };

export type PauseMenuFocus = 'continue' | 'option' | 'confirm' | null;

export type PauseMenuEvent =
  | { readonly type: 'open' }
  | { readonly type: 'close' }
  | { readonly type: 'focusOption'; readonly index: number }
  | { readonly type: 'move'; readonly step: 1 | -1; readonly count: number }
  | { readonly type: 'openConfirm'; readonly failed: boolean }
  | { readonly type: 'closeConfirm' };

export interface PauseMenuTransition {
  readonly state: PauseMenuState;
  readonly focus: PauseMenuFocus;
}

export function createPauseMenuState(): PauseMenuState {
  return { kind: 'closed' };
}

export function reducePauseMenu(state: PauseMenuState, event: PauseMenuEvent): PauseMenuTransition {
  switch (event.type) {
    case 'open':
      return state.kind === 'closed'
        ? { state: { kind: 'menu', index: 0 }, focus: 'continue' }
        : { state, focus: null };
    case 'close':
      return state.kind === 'closed'
        ? { state, focus: null }
        : { state: { kind: 'closed' }, focus: null };
    case 'focusOption':
      return state.kind === 'menu'
        ? { state: { kind: 'menu', index: event.index }, focus: null }
        : { state, focus: null };
    case 'move': {
      if (state.kind !== 'menu' || event.count === 0) {
        return { state, focus: null };
      }
      const next = Math.max(0, Math.min(event.count - 1, state.index + event.step));
      return next === state.index
        ? { state, focus: null }
        : { state: { kind: 'menu', index: next }, focus: 'option' };
    }
    case 'openConfirm':
      return state.kind === 'menu'
        ? { state: { kind: 'confirm', failed: event.failed }, focus: 'confirm' }
        : { state, focus: null };
    case 'closeConfirm':
      return state.kind === 'confirm'
        ? { state: { kind: 'menu', index: 0 }, focus: 'continue' }
        : { state, focus: null };
  }
}
