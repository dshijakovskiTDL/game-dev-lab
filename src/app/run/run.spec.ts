import { createRun, CUTOFF_HOLD_MS, INTRO_MS, reduceRun, type RunState } from './run';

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

  it('starts play after the 3-second level intro', () => {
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

  it('waits on the level-complete screen until the player continues', () => {
    const complete = reduceRun(playThroughIntro(), { type: 'goal' });
    expect(complete.phase).toBe('complete');
    expect(complete.remainingMs).toBe(0);
    expect(reduceRun(complete, { type: 'tick', ms: 5000 }).phase).toBe('complete');
    const next = reduceRun(complete, { type: 'start' });
    expect(next.phase).toBe('intro');
    expect(next.level).toBe(2);
  });

  it('goes from a 100% Circle Drawer attempt through level complete to the passed screen', () => {
    let state = playThroughIntro();
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'start' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'start' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    expect(state.level).toBe(3);
    state = reduceRun(state, { type: 'attempt', accuracy: 100 });
    expect(state.phase).toBe('complete');
    state = reduceRun(state, { type: 'start' });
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

  describe('loss, miss and invalid lines', () => {
    function circlePlay(): RunState {
      let state = playThroughIntro();
      for (let level = 1; level < 3; level += 1) {
        state = reduceRun(state, { type: 'goal' });
        state = reduceRun(state, { type: 'start' });
        state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
      }
      return state;
    }

    it('keeps the loss line on the loss screen and drops it on Restart', () => {
      const lost = reduceRun(playThroughIntro(), { type: 'lost', lossLine: 'Ate yourself.' });
      expect(lost.lossLine).toBe('Ate yourself.');
      expect(reduceRun(lost, { type: 'restart' }).lossLine).toBe('');
    });

    it('shows the miss line after an attempt and clears it on a perfect circle', () => {
      let state = reduceRun(circlePlay(), { type: 'attempt', accuracy: 40, missLine: 'Lumpy.' });
      expect(state.missLine).toBe('Lumpy.');
      state = reduceRun(state, { type: 'attempt', accuracy: 60 });
      expect(state.missLine).toBe('Lumpy.');
      state = reduceRun(state, { type: 'attempt', accuracy: 100 });
      expect(state.missLine).toBe('');
    });

    it('replaces the miss line with the invalid line, and an attempt clears the invalid line', () => {
      let state = reduceRun(circlePlay(), { type: 'attempt', accuracy: 40, missLine: 'Lumpy.' });
      state = reduceRun(state, { type: 'invalidStroke', invalidLine: 'Too short.' });
      expect(state.invalidLine).toBe('Too short.');
      state = reduceRun(state, { type: 'attempt', accuracy: 50, missLine: 'Closer.' });
      expect(state.invalidLine).toBe('');
      expect(state.missLine).toBe('Closer.');
    });

    it('clears the miss and invalid lines when a stroke starts', () => {
      let state = reduceRun(circlePlay(), { type: 'attempt', accuracy: 40, missLine: 'Lumpy.' });
      state = reduceRun(state, { type: 'invalidStroke', invalidLine: 'Too short.' });
      state = reduceRun(state, { type: 'strokeStart' });
      expect(state.missLine).toBe('');
      expect(state.invalidLine).toBe('');
    });

    it('ignores an invalid line outside play', () => {
      const state = reduceRun(createRun(), { type: 'invalidStroke', invalidLine: 'Too short.' });
      expect(state.invalidLine).toBe('');
    });
  });
});
