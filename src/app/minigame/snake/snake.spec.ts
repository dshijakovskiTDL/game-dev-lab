import { describe, expect, it } from 'vitest';
import {
  cellKey,
  cellsInRects,
  computeSnakeBoard,
  createSnakeState,
  queueDirection,
  safeAreaRects,
  scanlineOffset,
  scanlinePeriod,
  snakeBoardMetrics,
  snakeProgress,
  snakeScanline,
  stepSnake,
} from './snake';

describe('Snake rules', () => {
  it('fills the play area with square whole cells and no overflow', () => {
    const cab = computeSnakeBoard(753, 380, 'cabinet');
    expect(cab.rows).toBe(11);
    expect(cab.cols).toBeGreaterThanOrEqual(5);
    expect(cab.cell * cab.cols).toBeLessThanOrEqual(753 + 0.01);
    expect(cab.cell * cab.rows).toBeLessThanOrEqual(380 + 0.01);

    const small = computeSnakeBoard(600, 300, 'small');
    expect(small.rows).toBe(12);
    expect(small.cols).toBe(24);
    expect(small.cell).toBe(25);

    const metrics = snakeBoardMetrics(753, 380, cab.cols, cab.rows);
    expect(metrics.cell).toBeGreaterThan(0);
    expect(metrics.originX).toBeGreaterThanOrEqual(0);
    expect(metrics.originY).toBeGreaterThanOrEqual(0);
    expect(metrics.originX + metrics.cols * metrics.cell).toBeLessThanOrEqual(753 + 0.01);
    expect(metrics.originY + metrics.rows * metrics.cell).toBeLessThanOrEqual(380 + 0.01);
  });

  it('starts with length 5 centred facing right and one apple off the snake', () => {
    const state = createSnakeState(20, 11, () => 0);
    expect(state.cells).toHaveLength(5);
    expect(state.cells[0]).toEqual({ x: 10, y: 5 });
    expect(state.cells[4]).toEqual({ x: 6, y: 5 });
    expect(state.dir).toBe('right');
    expect(state.apples).toBe(0);
    expect(snakeProgress(state)).toBe(0);
    expect(state.apple).not.toBeNull();
    const onSnake = state.cells.some(
      (cell) => state.apple !== null && cell.x === state.apple.x && cell.y === state.apple.y,
    );
    expect(onSnake).toBe(false);
  });

  it('moves forward and wraps around all four walls', () => {
    const state = createSnakeState(10, 10, () => 0);
    state.apple = { x: 0, y: 0 };
    state.cells = [
      { x: 9, y: 5 },
      { x: 8, y: 5 },
      { x: 7, y: 5 },
      { x: 6, y: 5 },
      { x: 5, y: 5 },
    ];
    state.dir = 'right';
    expect(stepSnake(state)).toBe('moved');
    expect(state.cells[0]).toEqual({ x: 0, y: 5 });

    state.cells = [
      { x: 0, y: 5 },
      { x: 1, y: 5 },
      { x: 2, y: 5 },
      { x: 3, y: 5 },
      { x: 4, y: 5 },
    ];
    state.dir = 'left';
    expect(stepSnake(state)).toBe('moved');
    expect(state.cells[0]).toEqual({ x: 9, y: 5 });

    state.cells = [
      { x: 5, y: 0 },
      { x: 5, y: 1 },
      { x: 5, y: 2 },
      { x: 5, y: 3 },
      { x: 5, y: 4 },
    ];
    state.dir = 'up';
    expect(stepSnake(state)).toBe('moved');
    expect(state.cells[0]).toEqual({ x: 5, y: 9 });

    state.cells = [
      { x: 5, y: 9 },
      { x: 5, y: 8 },
      { x: 5, y: 7 },
      { x: 5, y: 6 },
      { x: 5, y: 5 },
    ];
    state.dir = 'down';
    expect(stepSnake(state)).toBe('moved');
    expect(state.cells[0]).toEqual({ x: 5, y: 0 });
  });

  it('ignores reverse into the neck and queues up to 2 valid turns', () => {
    const state = createSnakeState(16, 11, () => 0);
    state.apple = { x: 0, y: 0 };

    queueDirection(state, 'left');
    queueDirection(state, 'up');
    queueDirection(state, 'left');
    queueDirection(state, 'down');

    expect(stepSnake(state)).toBe('moved');
    expect(state.dir).toBe('up');
    expect(stepSnake(state)).toBe('moved');
    expect(state.dir).toBe('left');
    expect(stepSnake(state)).toBe('moved');
    expect(state.dir).toBe('left');
  });

  it('grows by 1, advances progress by 1/5, and spawns a new apple off the snake', () => {
    const state = createSnakeState(16, 11, () => 0);
    const head = state.cells[0];
    if (!head) {
      throw new Error('Expected snake head');
    }
    state.apple = { x: head.x + 1, y: head.y };

    expect(stepSnake(state, () => 0)).toBe('ate');
    expect(state.cells).toHaveLength(6);
    expect(state.apples).toBe(1);
    expect(snakeProgress(state)).toBe(0.2);
    expect(state.apple).not.toBeNull();
    const onSnake = state.cells.some(
      (cell) => state.apple !== null && cell.x === state.apple.x && cell.y === state.apple.y,
    );
    expect(onSnake).toBe(false);
  });

  it('wins at 5 apples with progress 1 and clears the apple', () => {
    const state = createSnakeState(16, 11, () => 0);
    state.apples = 4;
    const head = state.cells[0];
    if (!head) {
      throw new Error('Expected snake head');
    }
    state.apple = { x: head.x + 1, y: head.y };

    expect(stepSnake(state)).toBe('won');
    expect(state.apples).toBe(5);
    expect(snakeProgress(state)).toBe(1);
    expect(state.apple).toBeNull();
  });

  it('snaps the scanline period so every cell spans a whole number of scanlines', () => {
    expect(scanlinePeriod(22, 7)).toBeCloseTo(22 / 3);
    expect(scanlinePeriod(34, 12)).toBeCloseTo(34 / 3);
    expect(scanlinePeriod(4, 7)).toBe(4);
  });

  it('offsets the scanlines so a band is centred on each grid line', () => {
    expect(scanlineOffset(100, 2, 10)).toBe(9);
    expect(scanlineOffset(1, 4, 10)).toBe(9);
    expect(scanlineOffset(0, 0, 8)).toBe(0);
  });

  it('lines the scanlines up with a grid measured from the scanline host', () => {
    const scan = snakeScanline(30, 10, 2, 105);
    expect(scan.period).toBe(10);
    expect(scan.offset).toBe(4);
    expect(snakeScanline(30, 10, 2, -5).offset).toBe(4);
  });

  it('loses on self-collision but allows moving into the vacated tail cell', () => {
    const state = createSnakeState(10, 10, () => 0);
    state.apple = { x: 0, y: 0 };
    // Square loop of 4 cells: head at (2,2) moving up into tail at (2,1)
    state.cells = [
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 3, y: 1 },
      { x: 2, y: 1 },
    ];
    state.dir = 'up';
    expect(stepSnake(state)).toBe('moved');

    // Now collide with own body
    state.cells = [
      { x: 2, y: 2 },
      { x: 3, y: 2 },
      { x: 3, y: 1 },
      { x: 2, y: 1 },
      { x: 1, y: 1 },
    ];
    state.dir = 'up';
    expect(stepSnake(state)).toBe('loss');
  });

  it('avoids spawning apples in blocked screen chrome or d-pad cells', () => {
    const metrics = snakeBoardMetrics(200, 100, 10, 5);
    const blocked = cellsInRects(metrics, { left: 0, top: 0 }, [
      { left: 0, top: 0, right: 200, bottom: 20 },
      { left: 0, top: 60, right: 40, bottom: 100 },
    ]);
    expect(blocked.has('0,0')).toBe(true);
    expect(blocked.has('9,0')).toBe(true);
    expect(blocked.has('0,3')).toBe(true);
    expect(blocked.has('1,4')).toBe(true);
    expect(blocked.has('5,2')).toBe(false);

    const state = createSnakeState(10, 5, () => 0, blocked);
    expect(state.apple).not.toBeNull();
    if (state.apple) {
      expect(blocked.has(cellKey(state.apple.x, state.apple.y))).toBe(false);
    }
  });

  it('blocks apples from spawning in safe-area notch insets', () => {
    const metrics = snakeBoardMetrics(200, 100, 10, 5);
    const rects = safeAreaRects(
      { left: 0, top: 0, right: 200, bottom: 100 },
      { top: 20, right: 0, bottom: 0, left: 20 },
    );
    const blocked = cellsInRects(metrics, { left: 0, top: 0 }, rects);
    expect(blocked.has('0,0')).toBe(true);
    expect(blocked.has('9,0')).toBe(true);
    expect(blocked.has('0,4')).toBe(true);
    expect(blocked.has('5,2')).toBe(false);
  });
});
