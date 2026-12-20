import { computed, Injectable, signal } from '@angular/core';
import { createRun, introCount, LEVELS, reduceRun, type RunEvent, type RunState } from './run';

@Injectable({ providedIn: 'root' })
export class RunStore {
  readonly state = signal<RunState>(createRun());
  readonly lossLine = signal('');
  readonly missLine = signal('');
  readonly invalidLine = signal('');

  readonly phase = computed(() => this.state().phase);
  readonly level = computed(() => this.state().level);
  readonly minigame = computed(() => LEVELS[this.state().level].minigame);
  readonly rank = computed(() => LEVELS[this.state().level].rank);
  readonly minigameName = computed(() => LEVELS[this.state().level].name);
  readonly progress = computed(() => this.state().progress);
  readonly introCount = computed(() => introCount(this.state().remainingMs));
  readonly playing = computed(
    () => this.state().phase === 'play' && this.state().remainingMs === 0,
  );
  readonly paused = computed(() => this.state().phase === 'pause');

  dispatch(
    event: RunEvent,
    extras?: { lossLine?: string; missLine?: string; invalidLine?: string },
  ): void {
    if (event.type === 'lost' && extras?.lossLine) {
      this.lossLine.set(extras.lossLine);
    }
    if (event.type === 'attempt') {
      this.invalidLine.set('');
      if (extras?.missLine) {
        this.missLine.set(extras.missLine);
      }
      if (event.accuracy >= 100) {
        this.missLine.set('');
      }
    }
    if (event.type === 'invalidStroke' && extras?.invalidLine) {
      this.invalidLine.set(extras.invalidLine);
    }
    if (
      event.type === 'start' ||
      event.type === 'restart' ||
      event.type === 'startOver' ||
      event.type === 'layoutChange'
    ) {
      this.missLine.set('');
      this.invalidLine.set('');
    }
    this.state.update((current) => reduceRun(current, event));
  }

  clearCircleLines(): void {
    this.missLine.set('');
    this.invalidLine.set('');
  }
}
