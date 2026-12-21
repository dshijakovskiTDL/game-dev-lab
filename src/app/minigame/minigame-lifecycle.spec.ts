import {
  CELEBRATE_MS,
  CELEBRATE_REDUCED_MS,
  createLifecycle,
  LOSS_BLINK_MS,
  LOSS_HOLD_MS,
  pieceShown,
  reduceLifecycle,
} from './minigame-lifecycle';

describe('minigame lifecycle machine', () => {
  it('attaches into running or frozen and toggles between them', () => {
    let state = reduceLifecycle(createLifecycle(), { type: 'attach', frozen: true });
    expect(state.phase).toBe('frozen');
    state = reduceLifecycle(state, { type: 'unfreeze' });
    expect(state.phase).toBe('running');
    state = reduceLifecycle(state, { type: 'freeze' });
    expect(state.phase).toBe('frozen');
  });

  it('blinks the piece during a loss hold and finishes after LOSS_HOLD_MS', () => {
    let state = reduceLifecycle(createLifecycle(), { type: 'holdLoss', reducedMotion: false });
    expect(state.phase).toBe('holdingLoss');
    expect(pieceShown(state)).toBe(true);

    state = reduceLifecycle(state, { type: 'tick', ms: LOSS_BLINK_MS, frozen: false });
    expect(pieceShown(state)).toBe(false);

    state = reduceLifecycle(state, { type: 'tick', ms: LOSS_BLINK_MS, frozen: false });
    expect(pieceShown(state)).toBe(true);

    state = reduceLifecycle(state, {
      type: 'tick',
      ms: LOSS_HOLD_MS - 2 * LOSS_BLINK_MS - 1,
      frozen: false,
    });
    expect(state.phase).toBe('holdingLoss');

    state = reduceLifecycle(state, { type: 'tick', ms: 1, frozen: false });
    expect(state.phase).toBe('over');
    expect(pieceShown(state)).toBe(true);
  });

  it('holds still without blinking when reduced motion is on', () => {
    let state = reduceLifecycle(createLifecycle(), { type: 'holdLoss', reducedMotion: true });
    state = reduceLifecycle(state, { type: 'tick', ms: LOSS_BLINK_MS, frozen: false });
    expect(pieceShown(state)).toBe(true);
  });

  it('pauses the loss hold while frozen', () => {
    let state = reduceLifecycle(createLifecycle(), { type: 'holdLoss', reducedMotion: false });
    state = reduceLifecycle(state, { type: 'tick', ms: LOSS_HOLD_MS * 3, frozen: true });
    expect(state.phase).toBe('holdingLoss');
    state = reduceLifecycle(state, { type: 'tick', ms: LOSS_HOLD_MS, frozen: false });
    expect(state.phase).toBe('over');
  });

  it('counts down celebration regardless of freeze, shorter with reduced motion', () => {
    let state = reduceLifecycle(createLifecycle(), { type: 'celebrate', reducedMotion: false });
    state = reduceLifecycle(state, { type: 'tick', ms: CELEBRATE_MS - 1, frozen: true });
    expect(state.phase).toBe('celebrating');
    state = reduceLifecycle(state, { type: 'tick', ms: 1, frozen: true });
    expect(state.phase).toBe('over');

    const reduced = reduceLifecycle(createLifecycle(), { type: 'celebrate', reducedMotion: true });
    expect(
      reduceLifecycle(reduced, { type: 'tick', ms: CELEBRATE_REDUCED_MS, frozen: false }).phase,
    ).toBe('over');
  });
});
