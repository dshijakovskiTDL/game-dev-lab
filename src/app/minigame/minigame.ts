import { Directive, output } from '@angular/core';
import type { Direction } from '../input/input';
import type { RunEvent } from '../run/run';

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
  readonly event = output<MinigameRunEvent>();

  abstract handle(input: MinigameInput): void;
}
