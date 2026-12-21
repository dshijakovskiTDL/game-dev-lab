import { computed, Injectable, signal } from '@angular/core';
import {
  createRun,
  introCount,
  LEVELS,
  reduceRun,
  runCircle,
  runLevel,
  runProgress,
  type RunEvent,
  type RunState,
} from './run';

export const TICK_MS = 100;

@Injectable({ providedIn: 'root' })
export class RunStore {
  readonly state = signal<RunState>(createRun());

  readonly phase = computed(() => this.state().phase);
  readonly level = computed(() => runLevel(this.state()));
  readonly minigame = computed(() => LEVELS[this.level()].minigame);
  readonly rank = computed(() => LEVELS[this.level()].rank);
  readonly minigameName = computed(() => LEVELS[this.level()].name);
  readonly progress = computed(() => runProgress(this.state()));
  readonly introCount = computed(() => {
    const s = this.state();
    return s.phase === 'intro' ? introCount(s.remainingMs) : 1;
  });
  readonly lossLine = computed(() => {
    const s = this.state();
    return s.phase === 'loss' ? s.lossLine : '';
  });
  readonly circle = computed(() => runCircle(this.state()));
  readonly missLine = computed(() => this.circle()?.missLine ?? '');
  readonly invalidLine = computed(() => this.circle()?.invalidLine ?? '');
  readonly playing = computed(() => this.state().phase === 'play');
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
