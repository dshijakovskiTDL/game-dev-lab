import { MISS_LINES } from '../../copy/copy';

export interface Point {
  x: number;
  y: number;
}

export type CircleInvalidReason = 'short' | 'around' | 'small';

export type CircleScoreResult =
  | {
      valid: true;
      accuracy: number;
      mean: number;
      error: number;
    }
  | {
      valid: false;
      reason: CircleInvalidReason;
      accuracy: 0;
      mean: number;
    };

export type AccuracyBand = keyof typeof MISS_LINES;

export const MIN_SWEEP_TURNS = 0.97;
export const MIN_RADIUS_RATIO = 0.08;
export const PERFECT_ERROR_THRESHOLD = 0.004;
export const MAX_SCORED_ERROR = 0.22;
export const MIN_SAMPLED_POINTS = 8;

export function resamplePath(points: readonly Point[], step: number): Point[] {
  const first = points[0];
  if (!first || points.length < 2) {
    return points.slice();
  }
  const out: Point[] = [{ x: first.x, y: first.y }];
  let carry = 0;
  for (let i = 1; i < points.length; i += 1) {
    const a = points[i - 1];
    const b = points[i];
    if (!a || !b) {
      continue;
    }
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const dist = Math.hypot(dx, dy);
    if (dist === 0) {
      continue;
    }
    let walked = step - carry;
    while (walked <= dist) {
      const t = walked / dist;
      out.push({ x: a.x + dx * t, y: a.y + dy * t });
      walked += step;
    }
    carry = dist - (walked - step);
  }
  const last = points[points.length - 1];
  const prev = out[out.length - 1];
  if (last && prev && Math.hypot(last.x - prev.x, last.y - prev.y) > step * 0.35) {
    out.push({ x: last.x, y: last.y });
  }
  return out;
}

export function pathSweep(points: readonly Point[], center: Point): number {
  let total = 0;
  for (let i = 1; i < points.length; i += 1) {
    const p0 = points[i - 1];
    const p1 = points[i];
    if (!p0 || !p1) {
      continue;
    }
    const a0 = Math.atan2(p0.y - center.y, p0.x - center.x);
    const a1 = Math.atan2(p1.y - center.y, p1.x - center.x);
    let delta = a1 - a0;
    while (delta > Math.PI) {
      delta -= Math.PI * 2;
    }
    while (delta < -Math.PI) {
      delta += Math.PI * 2;
    }
    if (Math.abs(delta) < 1e-4) {
      continue;
    }
    total += delta;
  }
  return Math.abs(total);
}

export function scoreStroke(
  rawPoints: readonly Point[],
  center: Point,
  minSide: number,
): CircleScoreResult {
  const step = Math.max(2, minSide * 0.012);
  const sampled = resamplePath(rawPoints, step);
  if (sampled.length < MIN_SAMPLED_POINTS) {
    return { valid: false, reason: 'short', accuracy: 0, mean: 0 };
  }
  const radii = sampled.map((point) => Math.hypot(point.x - center.x, point.y - center.y));
  const mean = radii.reduce((sum, radius) => sum + radius, 0) / radii.length;
  const sweep = pathSweep(sampled, center);
  if (sweep < Math.PI * 2 * MIN_SWEEP_TURNS) {
    return { valid: false, reason: 'around', accuracy: 0, mean };
  }
  if (mean < minSide * MIN_RADIUS_RATIO) {
    return { valid: false, reason: 'small', accuracy: 0, mean };
  }
  const variance = radii.reduce((sum, radius) => sum + (radius - mean) ** 2, 0) / radii.length;
  const error = Math.sqrt(variance) / mean;
  const accuracy =
    error <= PERFECT_ERROR_THRESHOLD
      ? 100
      : Math.max(0, Math.min(99, Math.round((1 - error / MAX_SCORED_ERROR) * 100)));
  return { valid: true, accuracy, mean, error };
}

export function accuracyBand(accuracy: number): AccuracyBand {
  if (accuracy >= 91) {
    return '91-99';
  }
  if (accuracy >= 81) {
    return '81-90';
  }
  if (accuracy >= 41) {
    return '41-80';
  }
  return '0-40';
}

export function pickMissLine(
  accuracy: number,
  random: () => number = Math.random,
  lastLine?: string,
): string {
  const pool = MISS_LINES[accuracyBand(accuracy)];
  const candidates = lastLine ? pool.filter((line) => line !== lastLine) : [...pool];
  const index = Math.floor(random() * candidates.length);
  return candidates[index] ?? pool[0];
}
