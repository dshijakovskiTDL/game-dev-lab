import { TestBed } from '@angular/core/testing';
import { INTRO_MS } from './run';
import { RunStore, TICK_MS } from './run-store';

describe('RunStore clock', () => {
  let run: RunStore;

  beforeEach(() => {
    vi.useFakeTimers();
    run = TestBed.inject(RunStore);
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('counts the intro down into play', () => {
    const stop = run.startClock();
    run.dispatch({ type: 'confirm' });
    vi.advanceTimersByTime(INTRO_MS - TICK_MS);
    expect(run.phase()).toBe('intro');
    vi.advanceTimersByTime(TICK_MS);
    expect(run.phase()).toBe('play');
    stop();
  });

  it('holds the countdown while hold is true', () => {
    let hold = true;
    const stop = run.startClock(() => hold);
    run.dispatch({ type: 'confirm' });
    vi.advanceTimersByTime(INTRO_MS * 2);
    expect(run.state()).toEqual({ phase: 'intro', level: 1, remainingMs: INTRO_MS });
    hold = false;
    vi.advanceTimersByTime(TICK_MS);
    expect(run.state()).toEqual({ phase: 'intro', level: 1, remainingMs: INTRO_MS - TICK_MS });
    stop();
  });

  it('stops ticking once stopped', () => {
    const stop = run.startClock();
    run.dispatch({ type: 'confirm' });
    stop();
    vi.advanceTimersByTime(INTRO_MS);
    expect(run.state()).toEqual({ phase: 'intro', level: 1, remainingMs: INTRO_MS });
  });
});
