import { Directive, output, type Signal } from '@angular/core';
import type { Direction } from '../input/input';
import type { RunEvent } from '../run/run';
import type { LifecyclePhase } from './minigame-lifecycle';

export type MinigameInput =
  | { readonly kind: 'direction'; readonly dir: Direction }
  | { readonly kind: 'action' }
  | { readonly kind: 'tap' };

export type MinigameRunEvent = Extract<
  RunEvent,
  { type: 'progress' | 'goal' | 'lost' | 'attempt' | 'invalidStroke' | 'strokeStart' }
>;

@Directive()
export abstract class Minigame {
  abstract readonly lifecycle: Signal<LifecyclePhase>;
  readonly event = output<MinigameRunEvent>();

  abstract handle(input: MinigameInput): void;
}
