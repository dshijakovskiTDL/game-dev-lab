import { computed, Injectable, signal } from '@angular/core';
import { createRun, introCount, LEVELS, reduceRun, type RunEvent, type RunState } from './run';

export const TICK_MS = 100;

@Injectable({ providedIn: 'root' })
export class RunStore {
  readonly state = signal<RunState>(createRun());

  readonly phase = computed(() => this.state().phase);
  readonly level = computed(() => this.state().level);
  readonly minigame = computed(() => LEVELS[this.state().level].minigame);
  readonly rank = computed(() => LEVELS[this.state().level].rank);
  readonly minigameName = computed(() => LEVELS[this.state().level].name);
  readonly progress = computed(() => this.state().progress);
  readonly introCount = computed(() => introCount(this.state().remainingMs));
  readonly lossLine = computed(() => this.state().lossLine);
  readonly missLine = computed(() => this.state().missLine);
  readonly invalidLine = computed(() => this.state().invalidLine);
  readonly playing = computed(
    () => this.state().phase === 'play' && this.state().remainingMs === 0,
  );
  readonly paused = computed(() => this.state().phase === 'pause');

  dispatch(event: RunEvent): void {
    this.state.update((current) => reduceRun(current, event));
  }

  startClock(hold: () => boolean = () => false): () => void {
    const timer = setInterval(() => {
      if (!hold()) {
        this.dispatch({ type: 'tick', ms: TICK_MS });
      }
    }, TICK_MS);
    return () => {
      clearInterval(timer);
    };
  }
}
