import {
  COMPLETE_HOLD_MS,
  createRun,
  CUTOFF_HOLD_MS,
  INTRO_MS,
  reduceRun,
  type RunState,
} from './run';

function playThroughIntro(state: RunState = createRun()): RunState {
  return reduceRun(reduceRun(state, { type: 'start' }), { type: 'tick', ms: INTRO_MS });
}

describe('run phase machine', () => {
  it('opens on the start screen', () => {
    expect(createRun().phase).toBe('start');
  });

  it('leaves the start screen for the Junior level intro', () => {
    const next = reduceRun(createRun(), { type: 'start' });
    expect(next.phase).toBe('intro');
    expect(next.level).toBe(1);
    expect(next.remainingMs).toBe(INTRO_MS);
  });

  it('starts play after the 5-second level intro', () => {
    const intro = reduceRun(createRun(), { type: 'start' });
    const stillIntro = reduceRun(intro, { type: 'tick', ms: INTRO_MS - 1 });
    expect(stillIntro.phase).toBe('intro');
    expect(reduceRun(stillIntro, { type: 'tick', ms: 1 }).phase).toBe('play');
  });

  it('ignores Start during the level intro countdown', () => {
    const intro = reduceRun(createRun(), { type: 'start' });
    const next = reduceRun(intro, { type: 'start' });
    expect(next.phase).toBe('intro');
    expect(next.remainingMs).toBe(INTRO_MS);
  });

  it('ignores pause outside play', () => {
    expect(reduceRun(createRun(), { type: 'pause' }).phase).toBe('start');
    const intro = reduceRun(createRun(), { type: 'start' });
    expect(reduceRun(intro, { type: 'pause' }).phase).toBe('intro');
  });

  it('pauses only during play and Continue resumes play', () => {
    const play = playThroughIntro();
    const paused = reduceRun(play, { type: 'pause' });
    expect(paused.phase).toBe('pause');
    expect(reduceRun(paused, { type: 'continue' }).phase).toBe('play');
  });

  it('Restart from pause opens the current level intro', () => {
    const paused = reduceRun(playThroughIntro(), { type: 'pause' });
    const restarted = reduceRun(paused, { type: 'restart' });
    expect(restarted.phase).toBe('intro');
    expect(restarted.level).toBe(1);
  });

  it('Start over from pause opens the start screen', () => {
    const paused = reduceRun(playThroughIntro(), { type: 'pause' });
    expect(reduceRun(paused, { type: 'startOver' }).phase).toBe('start');
  });

  it('shows the loss screen after a Snake or Flappy Potato loss', () => {
    expect(reduceRun(playThroughIntro(), { type: 'lost' }).phase).toBe('loss');
  });

  it('Restart from the loss screen opens that level intro', () => {
    const lost = reduceRun(playThroughIntro(), { type: 'lost' });
    const restarted = reduceRun(lost, { type: 'restart' });
    expect(restarted.phase).toBe('intro');
    expect(restarted.level).toBe(1);
  });

  it('holds the level-complete screen for 2 seconds, then the next level intro', () => {
    const complete = reduceRun(playThroughIntro(), { type: 'goal' });
    expect(complete.phase).toBe('complete');
    expect(complete.remainingMs).toBe(COMPLETE_HOLD_MS);
    const next = reduceRun(complete, { type: 'tick', ms: COMPLETE_HOLD_MS });
    expect(next.phase).toBe('intro');
    expect(next.level).toBe(2);
  });

  it('lets Start skip the level-complete hold', () => {
    const complete = reduceRun(playThroughIntro(), { type: 'goal' });
    const next = reduceRun(complete, { type: 'start' });
    expect(next.phase).toBe('intro');
    expect(next.level).toBe(2);
  });

  it('goes from a 100% Circle Drawer attempt through level complete to the passed screen', () => {
    let state = playThroughIntro();
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'tick', ms: COMPLETE_HOLD_MS });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'tick', ms: COMPLETE_HOLD_MS });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    expect(state.level).toBe(3);
    state = reduceRun(state, { type: 'attempt', accuracy: 100 });
    expect(state.phase).toBe('complete');
    state = reduceRun(state, { type: 'tick', ms: COMPLETE_HOLD_MS });
    expect(state.phase).toBe('passed');
  });

  it('counts Circle Drawer misses and holds the 5th miss for 2 seconds before cutoff', () => {
    let state = playThroughIntro();
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'start' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'start' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });

    for (let attempt = 1; attempt <= 4; attempt += 1) {
      state = reduceRun(state, { type: 'attempt', accuracy: 80 });
      expect(state.phase).toBe('play');
      expect(state.attempts).toBe(attempt);
    }

    state = reduceRun(state, { type: 'attempt', accuracy: 90 });
    expect(state.phase).toBe('play');
    expect(state.attempts).toBe(5);
    expect(state.remainingMs).toBe(CUTOFF_HOLD_MS);
    expect(reduceRun(state, { type: 'tick', ms: CUTOFF_HOLD_MS }).phase).toBe('cutoff');
  });

  it('does not count an invalid Circle Drawer stroke as an attempt', () => {
    let state = playThroughIntro();
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'start' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'start' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'invalidStroke' });
    expect(state.phase).toBe('play');
    expect(state.attempts).toBe(0);
  });

  it('Start over from the passed screen opens the start screen', () => {
    let state = playThroughIntro();
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'start' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'start' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'attempt', accuracy: 100 });
    state = reduceRun(state, { type: 'start' });
    expect(state.phase).toBe('passed');
    expect(reduceRun(state, { type: 'startOver' }).phase).toBe('start');
  });

  it('leaves the cutoff screen with no way out', () => {
    let state = playThroughIntro();
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'start' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'start' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    for (let attempt = 0; attempt < 5; attempt += 1) {
      state = reduceRun(state, { type: 'attempt', accuracy: 50 });
    }
    state = reduceRun(state, { type: 'tick', ms: CUTOFF_HOLD_MS });
    expect(state.phase).toBe('cutoff');
    expect(reduceRun(state, { type: 'start' }).phase).toBe('cutoff');
    expect(reduceRun(state, { type: 'startOver' }).phase).toBe('cutoff');
    expect(reduceRun(state, { type: 'restart' }).phase).toBe('cutoff');
  });

  it('Restart after a layout change during play opens the current level intro', () => {
    const play = playThroughIntro();
    const restarted = reduceRun(play, { type: 'layoutChange' });
    expect(restarted.phase).toBe('intro');
    expect(restarted.level).toBe(1);
  });
});
