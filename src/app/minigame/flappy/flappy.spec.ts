import { describe, expect, it } from 'vitest';
import {
  createFlappyState,
  flapFlappy,
  FLAPPY_FEEL,
  FLAPPY_GAP,
  FLAPPY_GAP_STEP,
  FLAPPY_GOAL,
  FLAPPY_PIPE_W,
  FLAPPY_SPEED,
  flappyMetrics,
  flappyProgress,
  flappyWingsUp,
  polyExtent,
  polyHitsRect,
  potatoHitHalfH,
  potatoHitPoly,
  stepFlappy,
} from './flappy';

describe('flappy rules', () => {
  it('computes metrics scaled to the play area', () => {
    const m = flappyMetrics(753, 380);
    expect(m.groundH).toBeCloseTo(380 * 0.09);
    expect(m.playH).toBeCloseTo(380 - m.groundH);
    expect(m.potatoX).toBeCloseTo(753 * 0.28);
    expect(m.pipeW).toBeCloseTo(753 * FLAPPY_PIPE_W);
    expect(m.gap).toBeCloseTo(380 * FLAPPY_GAP);
    expect(m.spacing).toBeCloseTo(753 * 0.58);
  });

  it('hovers until the first flap and stays still under reduced motion', () => {
    const state = createFlappyState(753, 380, () => 0.5);
    const startY = state.y;

    expect(state.waiting).toBe(true);
    expect(stepFlappy(state, 200, false)).toEqual({ kind: 'ok' });
    expect(state.y).not.toBe(startY);
    expect(state.vy).toBe(0);
    expect(state.rot).toBe(0);

    const reduced = createFlappyState(753, 380, () => 0.5);
    expect(stepFlappy(reduced, 200, true)).toEqual({ kind: 'ok' });
    expect(reduced.y).toBeCloseTo(reduced.metrics.playH * 0.42);
    expect(reduced.rot).toBe(0);
    expect(flappyWingsUp(reduced, true)).toBe(false);
  });

  it('applies flap impulse, gravity, terminal velocity, and wing state', () => {
    const state = createFlappyState(753, 380, () => 0.5);
    flapFlappy(state, false);

    expect(state.waiting).toBe(false);
    expect(state.vy).toBeCloseTo(FLAPPY_FEEL.flap * state.metrics.playH);
    expect(flappyWingsUp(state, false)).toBe(true);

    // Move pipes away so we only test physics.
    state.pipesOnScreen = [];
    for (let i = 0; i < 10; i += 1) {
      stepFlappy(state, 50, false);
    }
    expect(state.vy).toBeGreaterThan(0);
    expect(state.vy).toBeLessThanOrEqual(FLAPPY_FEEL.terminal * state.metrics.playH);
    expect(flappyWingsUp(state, false)).toBe(false);
  });

  it('spawns at most 5 pipe sets with gaps inside legal margins and spaced apart', () => {
    let toggle = 0;
    const rng = (): number => {
      toggle = (toggle + 1) % 2;
      return toggle === 0 ? 0 : 1;
    };
    const state = createFlappyState(753, 380, rng);
    const m = state.metrics;
    const margin = m.gap / 2 + potatoHitHalfH(m);

    // Start playing and advance time so all 5 pipes spawn.
    flapFlappy(state, true);
    for (let i = 0; i < 200; i += 1) {
      state.y = m.playH * 0.5;
      state.vy = 0;
      const before = state.pipesOnScreen.length;
      stepFlappy(state, 40, true, rng);
      if (state.pipesOnScreen.length > before) {
        const prev = state.pipesOnScreen[state.pipesOnScreen.length - 2];
        const curr = state.pipesOnScreen[state.pipesOnScreen.length - 1];
        if (curr) {
          expect(curr.gapY).toBeGreaterThanOrEqual(margin - 0.001);
          expect(curr.gapY).toBeLessThanOrEqual(m.playH - margin + 0.001);
        }
        if (prev && curr) {
          expect(Math.abs(curr.gapY - prev.gapY)).toBeGreaterThanOrEqual(
            m.playH * FLAPPY_GAP_STEP - 0.001,
          );
        }
      }
      // Keep pipes clear of the potato so we don't collide while testing spawning.
      state.pipesOnScreen.forEach((p) => {
        p.gapY = m.playH * 0.5;
      });
    }

    expect(state.spawned).toBe(FLAPPY_GOAL);
  });

  it('loses on ground and ceiling contact', () => {
    const groundState = createFlappyState(753, 380, () => 0.5);
    flapFlappy(groundState, true);
    groundState.pipesOnScreen = [];
    groundState.y = groundState.metrics.playH - 1;
    groundState.vy = 100;
    expect(stepFlappy(groundState, 16, true)).toEqual({ kind: 'loss', reason: 'ground' });

    const ceilingState = createFlappyState(753, 380, () => 0.5);
    flapFlappy(ceilingState, true);
    ceilingState.pipesOnScreen = [];
    ceilingState.y = 1;
    ceilingState.vy = -100;
    expect(stepFlappy(ceilingState, 16, true)).toEqual({ kind: 'loss', reason: 'ceiling' });
  });

  it('loses when the potato hitbox hits a pipe lip', () => {
    const state = createFlappyState(753, 380, () => 0.5);
    const m = state.metrics;
    flapFlappy(state, true);
    state.vy = 0;

    // Place a pipe so its top lip overlaps the potato's hitbox.
    const topH = m.playH * 0.5;
    state.y = topH - m.pipeLipH / 2;
    state.pipesOnScreen = [
      {
        x: m.potatoX + m.pipeLipOut + 2,
        gapY: topH + m.gap / 2,
        scored: false,
      },
    ];
    // Verify the lip is what intersects (potato is left of pipe.x, inside lipX).
    const poly = potatoHitPoly(m, m.potatoX, state.y, 0);
    const hitX = polyExtent(poly, 0);
    const pipe = state.pipesOnScreen[0];
    expect(pipe).toBeDefined();
    if (pipe) {
      expect(hitX.max).toBeGreaterThan(pipe.x - m.pipeLipOut);
      expect(
        polyHitsRect(
          poly,
          pipe.x - m.pipeLipOut,
          topH - m.pipeLipH,
          m.pipeW + m.pipeLipOut * 2,
          m.pipeLipH,
        ),
      ).toBe(true);
    }

    expect(stepFlappy(state, 16, true)).toEqual({ kind: 'loss', reason: 'pipe' });
  });

  it('counts a pipe only after the whole potato hitbox clears the lip and wins on the 5th', () => {
    const state = createFlappyState(753, 380, () => 0.5);
    const m = state.metrics;
    flapFlappy(state, true);
    state.vy = 0;
    state.y = m.playH * 0.5;

    const poly = potatoHitPoly(m, m.potatoX, state.y, 0);
    const hitX = polyExtent(poly, 0);
    const speed = FLAPPY_SPEED * m.cssW;
    const dtMs = 16;
    const dx = speed * (dtMs / 1000);

    // Pipe lip right edge is still overlapping hitX.min after the step -> not scored yet.
    state.pipesOnScreen = [
      {
        x: hitX.min - m.pipeW - m.pipeLipOut + dx + 5,
        gapY: m.playH * 0.5,
        scored: false,
      },
    ];
    expect(stepFlappy(state, dtMs, true)).toEqual({ kind: 'ok' });
    expect(state.pipes).toBe(0);
    expect(flappyProgress(state)).toBe(0);

    // Move pipe past hitX.min -> scored!
    state.pipesOnScreen = [
      {
        x: hitX.min - m.pipeW - m.pipeLipOut - 1,
        gapY: m.playH * 0.5,
        scored: false,
      },
    ];
    expect(stepFlappy(state, dtMs, true)).toEqual({ kind: 'passed', pipes: 1 });
    expect(state.pipes).toBe(1);
    expect(flappyProgress(state)).toBeCloseTo(1 / FLAPPY_GOAL);

    // 5th pipe wins the level.
    state.pipes = FLAPPY_GOAL - 1;
    state.pipesOnScreen = [
      {
        x: hitX.min - m.pipeW - m.pipeLipOut - 1,
        gapY: m.playH * 0.5,
        scored: false,
      },
    ];
    expect(stepFlappy(state, dtMs, true)).toEqual({ kind: 'won' });
    expect(flappyProgress(state)).toBe(1);
  });
});
