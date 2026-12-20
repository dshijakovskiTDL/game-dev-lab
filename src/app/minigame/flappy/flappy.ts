export const FLAPPY_GOAL = 5;

export const FLAPPY_FEEL = {
  gravity: 1.85,
  flap: -0.52,
  terminal: 0.82,
} as const;

export const FLAPPY_GAP = 0.26;
export const FLAPPY_SPEED = 0.28;
export const FLAPPY_PIPE_W = 0.16;
export const FLAPPY_GAP_BAND = 0.24;
export const FLAPPY_GAP_STEP = 0.1;

export const POTATO_SPRITE = {
  w: 26,
  h: 28,
  pivotX: 12.5,
  pivotY: 16,
  hitX: 3,
  hitY: 11,
  hitW: 19,
  hitH: 13,
} as const;

export interface FlappyMetrics {
  cssW: number;
  cssH: number;
  groundH: number;
  playH: number;
  pixel: number;
  potatoX: number;
  pipeW: number;
  pipeLipOut: number;
  pipeLipH: number;
  gap: number;
  spacing: number;
}

export interface FlappyPipe {
  x: number;
  gapY: number;
  scored: boolean;
}

export type FlappyLossKind = 'pipe' | 'ground' | 'ceiling';

export type FlappyStepResult =
  | { kind: 'ok' }
  | { kind: 'passed'; pipes: number }
  | { kind: 'won' }
  | { kind: 'loss'; reason: FlappyLossKind };

export interface FlappyState {
  metrics: FlappyMetrics;
  y: number;
  vy: number;
  rot: number;
  hoverT: number;
  flapT: number;
  waiting: boolean;
  pipes: number;
  spawned: number;
  pipesOnScreen: FlappyPipe[];
  lost: boolean;
  cleared: boolean;
}

export type Point2D = readonly [number, number];

export function flappyMetrics(cssW: number, cssH: number): FlappyMetrics {
  const groundH = Math.max(28, cssH * 0.09);
  const playH = cssH - groundH;
  const pixel = Math.max(1.5, (playH * 0.11) / POTATO_SPRITE.h);
  return {
    cssW,
    cssH,
    groundH,
    playH,
    pixel,
    potatoX: cssW * 0.28,
    pipeW: Math.max(36, cssW * FLAPPY_PIPE_W),
    pipeLipOut: Math.max(6, cssW * 0.012),
    pipeLipH: Math.max(12, cssH * 0.045),
    gap: cssH * FLAPPY_GAP,
    spacing: cssW * 0.58,
  };
}

export function potatoHitHalfH(metrics: FlappyMetrics): number {
  return (POTATO_SPRITE.hitH * metrics.pixel) / 2;
}

export function potatoHitPoly(
  metrics: FlappyMetrics,
  x: number,
  y: number,
  rot: number,
): readonly [Point2D, Point2D, Point2D, Point2D] {
  const pixel = metrics.pixel;
  const left = (POTATO_SPRITE.hitX - POTATO_SPRITE.pivotX) * pixel;
  const top = (POTATO_SPRITE.hitY - POTATO_SPRITE.pivotY) * pixel;
  const right = left + POTATO_SPRITE.hitW * pixel;
  const bottom = top + POTATO_SPRITE.hitH * pixel;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const rotate = (px: number, py: number): Point2D => [x + px * c - py * s, y + px * s + py * c];
  return [rotate(left, top), rotate(right, top), rotate(right, bottom), rotate(left, bottom)];
}

export function polyHitsRect(
  poly: readonly Point2D[],
  rx: number,
  ry: number,
  rw: number,
  rh: number,
): boolean {
  const axes: Point2D[] = [
    [1, 0],
    [0, 1],
  ];
  for (let i = 0; i < poly.length; i += 1) {
    const p1 = poly[i];
    const p2 = poly[(i + 1) % poly.length];
    if (p1 && p2) {
      axes.push([p1[1] - p2[1], p2[0] - p1[0]]);
    }
  }
  const rect: readonly Point2D[] = [
    [rx, ry],
    [rx + rw, ry],
    [rx + rw, ry + rh],
    [rx, ry + rh],
  ];
  for (const [ax, ay] of axes) {
    const len = Math.hypot(ax, ay) || 1;
    const nx = ax / len;
    const ny = ay / len;
    let minP = Infinity;
    let maxP = -Infinity;
    let minR = Infinity;
    let maxR = -Infinity;
    for (const [x, y] of poly) {
      const p = x * nx + y * ny;
      if (p < minP) minP = p;
      if (p > maxP) maxP = p;
    }
    for (const [x, y] of rect) {
      const p = x * nx + y * ny;
      if (p < minR) minR = p;
      if (p > maxR) maxR = p;
    }
    if (maxP < minR || maxR < minP) {
      return false;
    }
  }
  return true;
}

export function polyExtent(poly: readonly Point2D[], axis: 0 | 1): { min: number; max: number } {
  let min = Infinity;
  let max = -Infinity;
  for (const point of poly) {
    const value = point[axis];
    if (value < min) min = value;
    if (value > max) max = value;
  }
  return { min, max };
}

export function spawnFlappyPipe(
  state: FlappyState,
  x: number,
  rng: () => number = Math.random,
): void {
  if (state.spawned >= FLAPPY_GOAL) {
    return;
  }
  const m = state.metrics;
  const margin = m.gap / 2 + potatoHitHalfH(m);
  const mid = m.playH * 0.5;
  const spread = m.playH * FLAPPY_GAP_BAND;
  const last = state.pipesOnScreen[state.pipesOnScreen.length - 1];
  const pickGapY = (): number =>
    Math.min(m.playH - margin, Math.max(margin, mid + (rng() * 2 - 1) * spread));
  let gapY = pickGapY();
  if (last) {
    const minDelta = m.playH * FLAPPY_GAP_STEP;
    for (let i = 0; i < 8 && Math.abs(gapY - last.gapY) < minDelta; i += 1) {
      gapY = pickGapY();
    }
  }
  state.pipesOnScreen.push({ x, gapY, scored: false });
  state.spawned += 1;
}

export function createFlappyState(
  cssW: number,
  cssH: number,
  rng: () => number = Math.random,
): FlappyState {
  const metrics = flappyMetrics(cssW || 320, cssH || 320);
  const state: FlappyState = {
    metrics,
    y: metrics.playH * 0.42,
    vy: 0,
    rot: 0,
    hoverT: 0,
    flapT: 0,
    waiting: true,
    pipes: 0,
    spawned: 0,
    pipesOnScreen: [],
    lost: false,
    cleared: false,
  };
  spawnFlappyPipe(state, metrics.cssW * 0.78, rng);
  spawnFlappyPipe(state, metrics.cssW * 0.78 + metrics.spacing, rng);
  return state;
}

export function flapFlappy(state: FlappyState, reducedMotion: boolean): void {
  if (state.lost || state.cleared) {
    return;
  }
  state.waiting = false;
  state.vy = FLAPPY_FEEL.flap * state.metrics.playH;
  state.flapT = reducedMotion ? 0 : 0.16;
  state.rot = reducedMotion ? 0 : -0.45;
}

export function flappyWingsUp(state: FlappyState, reducedMotion: boolean): boolean {
  if (reducedMotion) {
    return false;
  }
  if (state.flapT > 0) {
    return true;
  }
  if (state.waiting) {
    return Math.floor(state.hoverT * 3) % 2 === 1;
  }
  return state.vy < 0;
}

export function flappyProgress(state: FlappyState): number {
  return Math.min(1, state.pipes / FLAPPY_GOAL);
}

export function stepFlappy(
  state: FlappyState,
  dtMs: number,
  reducedMotion: boolean,
  rng: () => number = Math.random,
): FlappyStepResult {
  if (state.lost || state.cleared) {
    return { kind: 'ok' };
  }
  const m = state.metrics;
  const seconds = dtMs / 1000;

  if (state.waiting) {
    state.hoverT += seconds;
    state.y = reducedMotion
      ? m.playH * 0.42
      : m.playH * 0.42 + Math.sin(state.hoverT * 3.2) * m.playH * 0.025;
    state.vy = 0;
    state.rot = 0;
    state.flapT = 0;
    return { kind: 'ok' };
  }

  if (state.flapT > 0) {
    state.flapT = Math.max(0, state.flapT - seconds);
  }
  state.vy += FLAPPY_FEEL.gravity * m.playH * seconds;
  const terminal = FLAPPY_FEEL.terminal * m.playH;
  if (state.vy > terminal) {
    state.vy = terminal;
  }
  state.y += state.vy * seconds;
  if (!reducedMotion) {
    const target = Math.max(-0.5, Math.min(1.15, state.vy / terminal));
    state.rot += (target - state.rot) * Math.min(1, seconds * 8);
  }

  const speed = FLAPPY_SPEED * m.cssW;
  for (const pipe of state.pipesOnScreen) {
    pipe.x -= speed * seconds;
  }
  state.pipesOnScreen = state.pipesOnScreen.filter((pipe) => pipe.x + m.pipeW > -20);
  const last = state.pipesOnScreen[state.pipesOnScreen.length - 1];
  if (state.spawned < FLAPPY_GOAL && (!last || last.x < m.cssW - m.spacing)) {
    spawnFlappyPipe(state, (last ? last.x : m.cssW) + m.spacing, rng);
  }

  const rot = reducedMotion ? 0 : state.rot;
  const hitPoly = potatoHitPoly(m, m.potatoX, state.y, rot);
  const hitX = polyExtent(hitPoly, 0);
  const hitY = polyExtent(hitPoly, 1);

  if (hitY.max >= m.playH) {
    state.lost = true;
    return { kind: 'loss', reason: 'ground' };
  }
  if (hitY.min <= 0) {
    state.lost = true;
    return { kind: 'loss', reason: 'ceiling' };
  }

  let passedThisStep = false;
  for (const pipe of state.pipesOnScreen) {
    const topH = pipe.gapY - m.gap / 2;
    const botY = pipe.gapY + m.gap / 2;
    const lipX = pipe.x - m.pipeLipOut;
    const lipW = m.pipeW + m.pipeLipOut * 2;
    if (
      polyHitsRect(hitPoly, pipe.x, 0, m.pipeW, topH) ||
      polyHitsRect(hitPoly, lipX, topH - m.pipeLipH, lipW, m.pipeLipH) ||
      polyHitsRect(hitPoly, pipe.x, botY, m.pipeW, m.playH - botY) ||
      polyHitsRect(hitPoly, lipX, botY, lipW, m.pipeLipH)
    ) {
      state.lost = true;
      return { kind: 'loss', reason: 'pipe' };
    }
    const passed = hitX.min > pipe.x + m.pipeW + m.pipeLipOut;
    if (!pipe.scored && passed) {
      pipe.scored = true;
      state.pipes += 1;
      passedThisStep = true;
      if (state.pipes >= FLAPPY_GOAL) {
        state.cleared = true;
        return { kind: 'won' };
      }
    }
  }

  return passedThisStep ? { kind: 'passed', pipes: state.pipes } : { kind: 'ok' };
}
