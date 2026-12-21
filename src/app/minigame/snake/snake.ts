import type { Direction } from '../../input/input';
import type { LayoutKind } from '../../layout/layout';

export const SNAKE_GOAL = 5;
export const SNAKE_STEP_MS = 200;
export const SNAKE_START_LENGTH = 5;
export const SNAKE_SMALL_ROWS = 12;
export const SNAKE_CABINET_ROWS = 11;
export const SNAKE_QUEUE_LIMIT = 2;

export const SNAKE_DELTA: Record<Direction, readonly [number, number]> = {
  up: [0, -1],
  down: [0, 1],
  left: [-1, 0],
  right: [1, 0],
};

const SNAKE_OPPOSITE: Record<Direction, Direction> = {
  up: 'down',
  down: 'up',
  left: 'right',
  right: 'left',
};

export interface SnakeCell {
  x: number;
  y: number;
}

export interface RectBox {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface SafeAreaInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface SnakeBoard {
  cols: number;
  rows: number;
  cell: number;
}

export interface SnakeBoardMetrics extends SnakeBoard {
  originX: number;
  originY: number;
}

export interface SnakeState {
  cols: number;
  rows: number;
  cells: SnakeCell[];
  dir: Direction;
  pending: Direction[];
  apple: SnakeCell | null;
  apples: number;
  stepElapsedMs: number;
}

export function cellKey(x: number, y: number): string {
  return `${String(x)},${String(y)}`;
}

export type SnakeStepResult = 'moved' | 'ate' | 'won' | 'loss';

function boardRows(layout: LayoutKind): number {
  return layout === 'cabinet' ? SNAKE_CABINET_ROWS : SNAKE_SMALL_ROWS;
}

export function computeSnakeBoard(cssW: number, cssH: number, layout: LayoutKind): SnakeBoard {
  const rows = boardRows(layout);
  const heightCell = cssH / rows;
  let cols = Math.max(SNAKE_START_LENGTH, Math.floor(cssW / heightCell));
  let cell = Math.min(cssW / cols, cssH / rows);
  const widthCols = Math.max(SNAKE_START_LENGTH, Math.round(cssW / heightCell));
  const widthCell = cssW / widthCols;
  if (widthCell * rows <= cssH + 0.01) {
    cols = widthCols;
    cell = Math.min(widthCell, cssH / rows);
  }
  return { cols, rows, cell };
}

export function snakeBoardMetrics(
  cssW: number,
  cssH: number,
  cols: number,
  rows: number,
): SnakeBoardMetrics {
  const cell = Math.min(cssW / cols, cssH / rows);
  const boardW = cell * cols;
  const boardH = cell * rows;
  return {
    cols,
    rows,
    cell,
    originX: Math.max(0, (cssW - boardW) / 2),
    originY: Math.max(0, cssH - boardH),
  };
}

export function safeAreaRects(viewport: RectBox, insets: SafeAreaInsets): RectBox[] {
  const rects: RectBox[] = [];
  if (insets.top > 0) {
    rects.push({
      left: viewport.left,
      top: viewport.top,
      right: viewport.right,
      bottom: Math.min(viewport.bottom, viewport.top + insets.top),
    });
  }
  if (insets.bottom > 0) {
    rects.push({
      left: viewport.left,
      top: Math.max(viewport.top, viewport.bottom - insets.bottom),
      right: viewport.right,
      bottom: viewport.bottom,
    });
  }
  if (insets.left > 0) {
    rects.push({
      left: viewport.left,
      top: viewport.top,
      right: Math.min(viewport.right, viewport.left + insets.left),
      bottom: viewport.bottom,
    });
  }
  if (insets.right > 0) {
    rects.push({
      left: Math.max(viewport.left, viewport.right - insets.right),
      top: viewport.top,
      right: viewport.right,
      bottom: viewport.bottom,
    });
  }
  return rects;
}

export function cellsInRects(
  metrics: SnakeBoardMetrics,
  canvasOrigin: { left: number; top: number },
  obstacles: readonly RectBox[],
): Set<string> {
  const blocked = new Set<string>();
  if (obstacles.length === 0 || metrics.cell <= 0) {
    return blocked;
  }
  for (let y = 0; y < metrics.rows; y += 1) {
    const top = canvasOrigin.top + metrics.originY + y * metrics.cell;
    const bottom = top + metrics.cell;
    for (let x = 0; x < metrics.cols; x += 1) {
      const left = canvasOrigin.left + metrics.originX + x * metrics.cell;
      const right = left + metrics.cell;
      const hits = obstacles.some(
        (box) =>
          box.right > box.left &&
          box.bottom > box.top &&
          left < box.right &&
          right > box.left &&
          top < box.bottom &&
          bottom > box.top,
      );
      if (hits) {
        blocked.add(cellKey(x, y));
      }
    }
  }
  return blocked;
}

export function spawnApple(
  state: SnakeState,
  rng: () => number = Math.random,
  blocked?: ReadonlySet<string>,
): SnakeCell | null {
  const taken = new Set(state.cells.map((cell) => cellKey(cell.x, cell.y)));
  const free: SnakeCell[] = [];
  const preferred: SnakeCell[] = [];
  for (let y = 0; y < state.rows; y += 1) {
    for (let x = 0; x < state.cols; x += 1) {
      const key = cellKey(x, y);
      if (!taken.has(key)) {
        const cell = { x, y };
        free.push(cell);
        if (!blocked?.has(key)) {
          preferred.push(cell);
        }
      }
    }
  }
  const pool = preferred.length > 0 ? preferred : free;
  if (pool.length === 0) {
    return null;
  }
  const index = Math.min(pool.length - 1, Math.floor(rng() * pool.length));
  return pool[index] ?? null;
}

export function createSnakeState(
  cols: number,
  rows: number,
  rng: () => number = Math.random,
  blocked?: ReadonlySet<string>,
): SnakeState {
  const midX = Math.max(SNAKE_START_LENGTH - 1, Math.floor(cols / 2));
  const midY = Math.floor(rows / 2);
  const cells: SnakeCell[] = [];
  for (let i = 0; i < SNAKE_START_LENGTH; i += 1) {
    cells.push({ x: midX - i, y: midY });
  }
  const state: SnakeState = {
    cols,
    rows,
    cells,
    dir: 'right',
    pending: [],
    apple: null,
    apples: 0,
    stepElapsedMs: 0,
  };
  state.apple = spawnApple(state, rng, blocked);
  return state;
}

export function queueDirection(state: SnakeState, dir: Direction): void {
  const last = state.pending.at(-1) ?? state.dir;
  if (dir === last || dir === SNAKE_OPPOSITE[last]) {
    return;
  }
  if (state.pending.length < SNAKE_QUEUE_LIMIT) {
    state.pending.push(dir);
  }
}

export function stepSnake(
  state: SnakeState,
  rng: () => number = Math.random,
  blocked?: ReadonlySet<string>,
): SnakeStepResult {
  const nextDir = state.pending.shift();
  if (nextDir) {
    state.dir = nextDir;
  }
  const head = state.cells[0];
  if (!head) {
    return 'loss';
  }
  const [dx, dy] = SNAKE_DELTA[state.dir];
  const nx = (head.x + dx + state.cols) % state.cols;
  const ny = (head.y + dy + state.rows) % state.rows;
  const eating = state.apple !== null && nx === state.apple.x && ny === state.apple.y;
  const body = eating ? state.cells : state.cells.slice(0, -1);
  if (body.some((cell) => cell.x === nx && cell.y === ny)) {
    return 'loss';
  }
  state.cells.unshift({ x: nx, y: ny });
  if (eating) {
    state.apples += 1;
    if (state.apples >= SNAKE_GOAL) {
      state.apple = null;
      return 'won';
    }
    state.apple = spawnApple(state, rng, blocked);
    return 'ate';
  }
  state.cells.pop();
  return 'moved';
}

export function scanlinePeriod(cell: number, basePeriod: number): number {
  if (basePeriod <= 0) {
    return cell;
  }
  return cell / Math.max(1, Math.round(cell / basePeriod));
}

export function scanlineOffset(lineY: number, line: number, period: number): number {
  const start = lineY - line / 2;
  return ((start % period) + period) % period;
}

export interface SnakeScanline {
  /** Scanline period, snapped so each cell spans whole scanlines. */
  period: number;
  /** Where the scanline pattern starts, in the scanline host's px. */
  offset: number;
}

/**
 * Scanlines that put one scanline centred on every grid line.
 * `gridTop` is the top grid line measured from the top of the element the scanlines are drawn on.
 */
export function snakeScanline(
  cell: number,
  basePeriod: number,
  line: number,
  gridTop: number,
): SnakeScanline {
  const period = scanlinePeriod(cell, basePeriod);
  return { period, offset: scanlineOffset(gridTop, line, period) };
}

export function snakeProgress(state: SnakeState): number {
  return Math.min(1, state.apples / SNAKE_GOAL);
}
