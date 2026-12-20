import { describe, expect, it } from 'vitest';
import { MISS_LINES } from '../../copy/copy';
import { accuracyBand, pickMissLine, resamplePath, scoreStroke, type Point } from './circle';

function circlePoints(
  cx: number,
  cy: number,
  radius: number,
  count: number,
  turns = 1,
  wobble = 0,
): Point[] {
  const pts: Point[] = [];
  for (let i = 0; i <= count; i += 1) {
    const a = (i / count) * Math.PI * 2 * turns;
    const r = radius + wobble * Math.sin(3 * a);
    pts.push({ x: cx + r * Math.cos(a), y: cy + r * Math.sin(a) });
  }
  return pts;
}

describe('Circle Drawer scoring', () => {
  const center = { x: 200, y: 150 };
  const minSide = 300;

  it('awards 100% for a mathematically perfect circle', () => {
    const result = scoreStroke(circlePoints(200, 150, 90, 120), center, minSide);
    expect(result.valid).toBe(true);
    expect(result.accuracy).toBe(100);
  });

  it('caps accuracy at 99% when radius error exceeds 0.004', () => {
    // wobble of 1.5 on radius 90 gives CV ~= 1.5 / sqrt(2) / 90 ~= 0.0118 > 0.004
    const result = scoreStroke(circlePoints(200, 150, 90, 120, 1, 1.5), center, minSide);
    expect(result.valid).toBe(true);
    expect(result.accuracy).toBeLessThan(100);
    expect(result.accuracy).toBeGreaterThan(90);
  });

  it('scores slow and fast draws identically via even resampling', () => {
    const slow = circlePoints(200, 150, 90, 400, 1, 8);
    const fast = circlePoints(200, 150, 90, 60, 1, 8);
    const slowResult = scoreStroke(slow, center, minSide);
    const fastResult = scoreStroke(fast, center, minSide);
    expect(slowResult.valid).toBe(true);
    expect(fastResult.valid).toBe(true);
    expect(Math.abs(slowResult.accuracy - fastResult.accuracy)).toBeLessThanOrEqual(1);
  });

  it('rejects strokes that are too short', () => {
    const result = scoreStroke(
      [
        { x: 200, y: 60 },
        { x: 202, y: 60 },
      ],
      center,
      minSide,
    );
    expect(result).toMatchObject({ valid: false, reason: 'short', accuracy: 0 });
  });

  it('rejects strokes that do not sweep at least 0.97 of a full turn', () => {
    const result = scoreStroke(circlePoints(200, 150, 90, 100, 0.85), center, minSide);
    expect(result).toMatchObject({ valid: false, reason: 'around', accuracy: 0 });
  });

  it('accepts strokes that sweep at least 0.97 of a full turn without closing', () => {
    const result = scoreStroke(circlePoints(200, 150, 90, 100, 0.98), center, minSide);
    expect(result.valid).toBe(true);
    expect(result.accuracy).toBe(100);
  });

  it('rejects circles with mean radius below 0.08 of the shorter side', () => {
    // minSide * 0.08 = 24; radius 15 is too small
    const result = scoreStroke(circlePoints(200, 150, 15, 80), center, minSide);
    expect(result).toMatchObject({ valid: false, reason: 'small', accuracy: 0 });
  });

  it('allows reversing direction along the stroke', () => {
    const arc = (startTurn: number, endTurn: number, steps: number): Point[] => {
      const pts: Point[] = [];
      for (let i = 0; i <= steps; i += 1) {
        const a = (startTurn + ((endTurn - startTurn) * i) / steps) * Math.PI * 2;
        pts.push({ x: 200 + 90 * Math.cos(a), y: 150 + 90 * Math.sin(a) });
      }
      return pts;
    };
    const pts = [...arc(0, 0.5, 60), ...arc(0.5, 0.45, 10), ...arc(0.45, 1.05, 70)];
    const result = scoreStroke(pts, center, minSide);
    expect(result.valid).toBe(true);
    expect(result.accuracy).toBe(100);
  });

  it('resamples a straight line evenly', () => {
    const pts = resamplePath(
      [
        { x: 0, y: 0 },
        { x: 100, y: 0 },
      ],
      10,
    );
    expect(pts.length).toBe(11);
    expect(pts[0]).toEqual({ x: 0, y: 0 });
    expect(pts[pts.length - 1]).toEqual({ x: 100, y: 0 });
  });

  it('maps accuracy to the four miss-line bands', () => {
    expect(accuracyBand(0)).toBe('0-40');
    expect(accuracyBand(40)).toBe('0-40');
    expect(accuracyBand(41)).toBe('41-80');
    expect(accuracyBand(80)).toBe('41-80');
    expect(accuracyBand(81)).toBe('81-90');
    expect(accuracyBand(90)).toBe('81-90');
    expect(accuracyBand(91)).toBe('91-99');
    expect(accuracyBand(99)).toBe('91-99');
  });

  it('picks a miss line from the matching band and avoids immediate repeats', () => {
    const first = pickMissLine(55, () => 0);
    expect(MISS_LINES['41-80']).toContain(first);
    const second = pickMissLine(55, () => 0, first);
    expect(MISS_LINES['41-80']).toContain(second);
    expect(second).not.toBe(first);
  });
});
