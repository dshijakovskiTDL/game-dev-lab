import {
  createRun,
  CUTOFF_HOLD_MS,
  INTRO_MS,
  reduceRun,
  runCircle,
  runScreen,
  type RunState,
} from './run';

function playThroughIntro(state: RunState = createRun()): RunState {
  return reduceRun(reduceRun(state, { type: 'confirm' }), { type: 'tick', ms: INTRO_MS });
}

describe('run phase machine', () => {
  it('leaves the start screen for the Junior level intro', () => {
    const next = reduceRun(createRun(), { type: 'confirm' });
    expect(next).toEqual({ phase: 'intro', level: 1, remainingMs: INTRO_MS });
  });

  it('starts play after the 3-second level intro', () => {
    const intro = reduceRun(createRun(), { type: 'confirm' });
    const stillIntro = reduceRun(intro, { type: 'tick', ms: INTRO_MS - 1 });
    expect(stillIntro.phase).toBe('intro');
    expect(reduceRun(stillIntro, { type: 'tick', ms: 1 }).phase).toBe('play');
  });

  it('ignores Confirm during the level intro countdown', () => {
    const intro = reduceRun(createRun(), { type: 'confirm' });
    const next = reduceRun(intro, { type: 'confirm' });
    expect(next).toEqual({ phase: 'intro', level: 1, remainingMs: INTRO_MS });
  });

  it('ignores pause outside play', () => {
    expect(reduceRun(createRun(), { type: 'pause' }).phase).toBe('start');
    const intro = reduceRun(createRun(), { type: 'confirm' });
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
    expect(restarted).toEqual({ phase: 'intro', level: 1, remainingMs: INTRO_MS });
  });

  it('Start over from pause opens the start screen', () => {
    const paused = reduceRun(playThroughIntro(), { type: 'pause' });
    expect(reduceRun(paused, { type: 'startOver' }).phase).toBe('start');
  });

  it('shows the loss screen after a Snake or Flappy Potato loss', () => {
    expect(reduceRun(playThroughIntro(), { type: 'lost' }).phase).toBe('loss');
  });

  it('Confirm or Restart from the loss screen opens that level intro', () => {
    const lost = reduceRun(playThroughIntro(), { type: 'lost' });
    expect(reduceRun(lost, { type: 'restart' })).toEqual({
      phase: 'intro',
      level: 1,
      remainingMs: INTRO_MS,
    });
    expect(reduceRun(lost, { type: 'confirm' })).toEqual({
      phase: 'intro',
      level: 1,
      remainingMs: INTRO_MS,
    });
  });

  it('waits on the level-complete screen until the player continues', () => {
    const complete = reduceRun(playThroughIntro(), { type: 'goal' });
    expect(complete).toEqual({ phase: 'complete', level: 1 });
    expect(reduceRun(complete, { type: 'tick', ms: 5000 }).phase).toBe('complete');
    const next = reduceRun(complete, { type: 'confirm' });
    expect(next).toEqual({ phase: 'intro', level: 2, remainingMs: INTRO_MS });
  });

  it('goes from a 100% Circle Drawer attempt through level complete to the passed screen', () => {
    let state = playThroughIntro();
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'confirm' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'confirm' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    expect(state.phase === 'play' && state.level).toBe(3);
    state = reduceRun(state, { type: 'attempt', accuracy: 100 });
    expect(state).toEqual({ phase: 'complete', level: 3 });
    state = reduceRun(state, { type: 'confirm' });
    expect(state.phase).toBe('passed');
  });

  it('counts Circle Drawer misses and holds the 5th miss in cutoffHold for 2 seconds before cutoff', () => {
    let state = playThroughIntro();
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'confirm' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'confirm' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });

    for (let attempt = 1; attempt <= 4; attempt += 1) {
      state = reduceRun(state, { type: 'attempt', accuracy: 80 });
      expect(state.phase).toBe('play');
      expect(runCircle(state)?.attempts).toBe(attempt);
    }

    state = reduceRun(state, { type: 'attempt', accuracy: 90 });
    expect(state.phase).toBe('cutoffHold');
    expect(runCircle(state)?.attempts).toBe(5);
    expect(state.phase === 'cutoffHold' && state.remainingMs).toBe(CUTOFF_HOLD_MS);
    expect(reduceRun(state, { type: 'pause' }).phase).toBe('cutoffHold');
    expect(reduceRun(state, { type: 'tick', ms: CUTOFF_HOLD_MS }).phase).toBe('cutoff');
  });

  it('does not count an invalid Circle Drawer stroke as an attempt', () => {
    let state = playThroughIntro();
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'confirm' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'confirm' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'invalidStroke' });
    expect(state.phase).toBe('play');
    expect(runCircle(state)?.attempts).toBe(0);
  });

  it('Confirm or Start over from the passed screen opens the start screen', () => {
    let state = playThroughIntro();
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'confirm' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'confirm' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'attempt', accuracy: 100 });
    state = reduceRun(state, { type: 'confirm' });
    expect(state.phase).toBe('passed');
    expect(reduceRun(state, { type: 'startOver' }).phase).toBe('start');
    expect(reduceRun(state, { type: 'confirm' }).phase).toBe('start');
  });

  it('leaves the cutoff screen with no way out', () => {
    let state = playThroughIntro();
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'confirm' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    state = reduceRun(state, { type: 'goal' });
    state = reduceRun(state, { type: 'confirm' });
    state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
    for (let attempt = 0; attempt < 5; attempt += 1) {
      state = reduceRun(state, { type: 'attempt', accuracy: 50 });
    }
    state = reduceRun(state, { type: 'tick', ms: CUTOFF_HOLD_MS });
    expect(state.phase).toBe('cutoff');
    expect(reduceRun(state, { type: 'confirm' }).phase).toBe('cutoff');
    expect(reduceRun(state, { type: 'startOver' }).phase).toBe('cutoff');
    expect(reduceRun(state, { type: 'restart' }).phase).toBe('cutoff');
  });

  it('a layout change during play restarts the current level from its intro', () => {
    const play = playThroughIntro();
    const restarted = reduceRun(play, { type: 'layoutChange' });
    expect(restarted).toEqual({ phase: 'intro', level: 1, remainingMs: INTRO_MS });
  });

  describe('loss, miss and invalid lines', () => {
    function circlePlay(): RunState {
      let state = playThroughIntro();
      for (let level = 1; level < 3; level += 1) {
        state = reduceRun(state, { type: 'goal' });
        state = reduceRun(state, { type: 'confirm' });
        state = reduceRun(state, { type: 'tick', ms: INTRO_MS });
      }
      return state;
    }

    it('keeps the loss line on the loss screen and drops it on Restart', () => {
      const lost = reduceRun(playThroughIntro(), { type: 'lost', lossLine: 'Ate yourself.' });
      expect(lost.phase === 'loss' && lost.lossLine).toBe('Ate yourself.');
      expect(reduceRun(lost, { type: 'restart' }).phase).toBe('intro');
    });

    it('shows the miss line after an attempt and clears it on a perfect circle', () => {
      let state = reduceRun(circlePlay(), { type: 'attempt', accuracy: 40, missLine: 'Lumpy.' });
      expect(runCircle(state)?.missLine).toBe('Lumpy.');
      state = reduceRun(state, { type: 'attempt', accuracy: 60 });
      expect(runCircle(state)?.missLine).toBe('Lumpy.');
      state = reduceRun(state, { type: 'attempt', accuracy: 100 });
      expect(runCircle(state)).toBeNull();
    });

    it('replaces the miss line with the invalid line, and an attempt clears the invalid line', () => {
      let state = reduceRun(circlePlay(), { type: 'attempt', accuracy: 40, missLine: 'Lumpy.' });
      state = reduceRun(state, { type: 'invalidStroke', invalidLine: 'Too short.' });
      expect(runCircle(state)?.invalidLine).toBe('Too short.');
      state = reduceRun(state, { type: 'attempt', accuracy: 50, missLine: 'Closer.' });
      expect(runCircle(state)?.invalidLine).toBe('');
      expect(runCircle(state)?.missLine).toBe('Closer.');
    });

    it('clears the miss and invalid lines when a stroke starts', () => {
      let state = reduceRun(circlePlay(), { type: 'attempt', accuracy: 40, missLine: 'Lumpy.' });
      state = reduceRun(state, { type: 'invalidStroke', invalidLine: 'Too short.' });
      state = reduceRun(state, { type: 'strokeStart' });
      expect(runCircle(state)?.missLine).toBe('');
      expect(runCircle(state)?.invalidLine).toBe('');
    });

    it('ignores an invalid line outside play', () => {
      const state = reduceRun(createRun(), { type: 'invalidStroke', invalidLine: 'Too short.' });
      expect(runCircle(state)).toBeNull();
    });
  });

  describe('runScreen', () => {
    it('derives title, prompt, chrome and play visibility from phase and layout', () => {
      expect(runScreen(createRun(), 'cabinet')).toEqual({
        title: 'GameDevLab',
        prompt: 'Press ENTER to Start',
        showChrome: false,
        showPlay: false,
      });
      expect(runScreen(playThroughIntro(), 'small')).toEqual({
        title: 'Snake | GameDevLab',
        prompt: '',
        showChrome: true,
        showPlay: true,
      });
      expect(runScreen({ phase: 'loss', level: 1, lossLine: '' }, 'small')).toEqual({
        title: 'Snake | GameDevLab',
        prompt: 'Press ANYWHERE to Restart',
        showChrome: true,
        showPlay: false,
      });
    });
  });
});
