import { Component, DestroyRef, ElementRef, inject, input, viewChild } from '@angular/core';
import { SNAKE_LOSS } from '../../copy/copy';
import type { Direction } from '../../input/input';
import type { LayoutKind } from '../../layout/layout';
import { Minigame, type MinigameInput } from '../minigame';
import { MinigameRuntime, type FrameResult } from '../minigame-runtime';
import {
  cellsInRects,
  computeSnakeBoard,
  createSnakeState,
  queueDirection,
  safeAreaRects,
  SNAKE_DELTA,
  SNAKE_GOAL,
  SNAKE_STEP_MS,
  snakeBoardMetrics,
  snakeProgress,
  snakeScanline,
  stepSnake,
  type RectBox,
  type SnakeBoardMetrics,
  type SnakeState,
} from './snake';

/** Grid lines stay 1 CSS px, as before the scanline alignment. */
const GRID_LINE_WIDTH = 1;

/** The part of the canvas the player can see, in canvas CSS px. */
interface VisibleArea {
  x: number;
  y: number;
  w: number;
  h: number;
}

@Component({
  selector: 'app-snake-minigame',
  providers: [{ provide: Minigame, useExisting: SnakeMinigame }],
  template: `<canvas #canvas class="play-canvas" role="img" aria-label="Snake"></canvas>`,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: block;
      --safe-top: env(safe-area-inset-top, 0px);
      --safe-right: env(safe-area-inset-right, 0px);
      --safe-bottom: env(safe-area-inset-bottom, 0px);
      --safe-left: env(safe-area-inset-left, 0px);
    }
    canvas {
      display: block;
      inline-size: 100%;
      block-size: 100%;
    }
  `,
})
export class SnakeMinigame extends Minigame {
  readonly layout = input.required<LayoutKind>();
  readonly frozen = input(true);
  /** Elements drawn over the play area; apples never land under them. */
  readonly appleBlockers = input<readonly HTMLElement[]>([]);
  /** The element the scanlines are drawn on; the grid lines up with its scanlines. */
  readonly scanlineHost = input<HTMLElement>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private state: SnakeState | null = null;
  private boardLocked = false;
  private area: VisibleArea = { x: 0, y: 0, w: 0, h: 0 };
  private readonly runtime = new MinigameRuntime({
    canvas: () => this.canvas().nativeElement,
    frozen: () => this.frozen(),
    step: (dt) => this.step(dt),
    draw: () => {
      this.draw();
    },
    measure: (host) => host.getBoundingClientRect(),
    resized: (host) => {
      this.resized(host);
    },
  });
  override readonly lifecycle = this.runtime.lifecycle;

  constructor() {
    super();
    inject(DestroyRef).onDestroy(() => {
      const host = this.scanlineHost();
      host?.style.removeProperty('--scan-period');
      host?.style.removeProperty('--scan-offset');
    });
  }

  override handle(input: MinigameInput): void {
    if (input.kind === 'direction') {
      this.queueDirection(input.dir);
    }
  }

  queueDirection(dir: Direction): void {
    if (!this.state || !this.runtime.live) {
      return;
    }
    queueDirection(this.state, dir);
  }

  private ensureState(): SnakeState {
    if (this.state) {
      return this.state;
    }
    const w = this.area.w > 1 ? this.area.w : 300;
    const h = this.area.h > 1 ? this.area.h : 200;
    const board = computeSnakeBoard(w, h, this.layout());
    return this.resetBoard(board.cols, board.rows);
  }

  private resetBoard(cols: number, rows: number): SnakeState {
    const blocked = this.blockedAppleCells(cols, rows);
    const state = createSnakeState(cols, rows, Math.random, blocked);
    this.state = state;
    this.event.emit({ type: 'progress', value: 0 });
    return state;
  }

  private resized(host: HTMLElement): void {
    const view = host.ownerDocument.defaultView;
    if (!view) {
      return;
    }
    const rect = host.getBoundingClientRect();
    this.area = visibleArea(rect, view);
    if (!this.boardLocked && this.area.w > 1 && this.area.h > 1) {
      const board = computeSnakeBoard(this.area.w, this.area.h, this.layout());
      if (this.state?.cols !== board.cols || this.state.rows !== board.rows) {
        this.resetBoard(board.cols, board.rows);
      }
    }
    this.syncGrid(view, rect.top);
    this.draw();
  }

  private metricsFor(cols: number, rows: number): SnakeBoardMetrics | null {
    if (this.area.w <= 1 || this.area.h <= 1) {
      return null;
    }
    const base = snakeBoardMetrics(this.area.w, this.area.h, cols, rows);
    return {
      ...base,
      originX: this.area.x + base.originX,
      originY: this.area.y + base.originY,
    };
  }

  private blockedAppleCells(cols: number, rows: number): ReadonlySet<string> | undefined {
    const metrics = this.metricsFor(cols, rows);
    if (!metrics) {
      return undefined;
    }
    const canvas = this.canvas().nativeElement;
    const canvasRect = canvas.getBoundingClientRect();
    const obstacles: RectBox[] = [];
    for (const el of this.appleBlockers()) {
      const rect = el.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        obstacles.push({ left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom });
      }
    }
    const view = canvas.ownerDocument.defaultView;
    if (view && this.layout() === 'small') {
      const style = view.getComputedStyle(canvas);
      const insets = {
        top: Number.parseFloat(style.getPropertyValue('--safe-top')) || 0,
        right: Number.parseFloat(style.getPropertyValue('--safe-right')) || 0,
        bottom: Number.parseFloat(style.getPropertyValue('--safe-bottom')) || 0,
        left: Number.parseFloat(style.getPropertyValue('--safe-left')) || 0,
      };
      const viewport = {
        left: 0,
        top: 0,
        right: view.innerWidth,
        bottom: view.innerHeight,
      };
      obstacles.push(...safeAreaRects(viewport, insets));
    }
    if (obstacles.length === 0) {
      return undefined;
    }
    return cellsInRects(metrics, { left: canvasRect.left, top: canvasRect.top }, obstacles);
  }

  private boardMetrics(): SnakeBoardMetrics | null {
    return this.state ? this.metricsFor(this.state.cols, this.state.rows) : null;
  }

  private syncGrid(view: Window, canvasTop: number): void {
    const metrics = this.boardMetrics();
    const host = this.scanlineHost();
    if (!metrics || !host) {
      return;
    }
    const style = view.getComputedStyle(this.canvas().nativeElement);
    const line = Number.parseFloat(style.getPropertyValue('--scan-line'));
    const base = Number.parseFloat(style.getPropertyValue('--scan-base-period'));
    const hostTop = host.getBoundingClientRect().top + host.clientTop;
    const scan = snakeScanline(
      metrics.cell,
      Number.isFinite(base) ? base : 0,
      Number.isFinite(line) && line > 0 ? line : 1,
      canvasTop + metrics.originY - hostTop,
    );
    host.style.setProperty('--scan-period', `${String(scan.period)}px`);
    host.style.setProperty('--scan-offset', `${String(scan.offset)}px`);
  }

  private step(dt: number): FrameResult {
    const state = this.ensureState();
    state.stepElapsedMs += dt;
    while (state.stepElapsedMs >= SNAKE_STEP_MS) {
      state.stepElapsedMs -= SNAKE_STEP_MS;
      this.boardLocked = true;
      const blocked = this.blockedAppleCells(state.cols, state.rows);
      const result = stepSnake(state, Math.random, blocked);
      if (result === 'loss') {
        this.runtime.holdLoss(
          () => {
            this.draw();
          },
          () => {
            this.event.emit({ type: 'lost', lossLine: SNAKE_LOSS });
          },
        );
        this.draw();
        return 'stop';
      }
      if (result === 'ate') {
        this.event.emit({ type: 'progress', value: snakeProgress(state) });
      } else if (result === 'won') {
        this.event.emit({ type: 'progress', value: 1 });
        this.draw();
        this.runtime.celebrate(() => {
          this.event.emit({ type: 'goal' });
        });
        return 'stop';
      }
    }
    this.draw();
    return 'continue';
  }
  private drawRoundCell(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    radius: number,
  ): void {
    const r = Math.min(radius, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
    ctx.fill();
  }

  private draw(): void {
    if (!this.state) {
      return;
    }
    const ctx = this.runtime.beginDraw();
    if (!ctx) {
      return;
    }
    const canvas = this.canvas().nativeElement;

    const metrics = this.boardMetrics();
    if (!metrics) {
      return;
    }
    const { cols, rows, cell, originX, originY } = metrics;
    const fg = this.runtime.color('--scene-fg', '#ff8a90');
    const accent = this.runtime.color('--scene-accent', '#ffe14a');
    const text = this.runtime.color('--scene-text', '#fff5f5');
    const hole = this.runtime.color('--scene-hole', '#120e38');

    ctx.strokeStyle = text;
    ctx.globalAlpha = 0.18;
    ctx.lineWidth = GRID_LINE_WIDTH;
    for (let i = 0; i <= cols; i += 1) {
      const p = originX + i * cell;
      ctx.beginPath();
      ctx.moveTo(p, originY);
      ctx.lineTo(p, originY + rows * cell);
      ctx.stroke();
    }
    for (let i = 0; i <= rows; i += 1) {
      const q = originY + i * cell;
      ctx.beginPath();
      ctx.moveTo(originX, q);
      ctx.lineTo(originX + cols * cell, q);
      ctx.stroke();
    }
    ctx.globalAlpha = 1;

    if (this.state.apple) {
      const ax = originX + this.state.apple.x * cell + cell / 2;
      const ay = originY + this.state.apple.y * cell + cell / 2;
      ctx.fillStyle = accent;
      ctx.beginPath();
      ctx.arc(ax, ay, cell * 0.34, 0, Math.PI * 2);
      ctx.fill();
    }

    const head = this.state.cells[0];
    if (head && this.runtime.pieceShown) {
      ctx.fillStyle = fg;
      const inset = cell * 0.12;
      const partSize = cell - inset * 2;
      this.state.cells.forEach((part, i) => {
        const x = originX + part.x * cell + inset;
        const y = originY + part.y * cell + inset;
        ctx.globalAlpha = i === 0 ? 1 : 0.88;
        this.drawRoundCell(ctx, x, y, partSize, partSize, partSize * 0.28);
      });
      ctx.globalAlpha = 1;

      const [ex, ey] = SNAKE_DELTA[this.state.dir];
      ctx.fillStyle = hole;
      const hx = originX + head.x * cell + cell / 2 + ex * cell * 0.16;
      const hy = originY + head.y * cell + cell / 2 + ey * cell * 0.16;
      ctx.beginPath();
      ctx.arc(
        hx - ey * cell * 0.16,
        hy + ex * cell * 0.16,
        Math.max(1.2, cell * 0.08),
        0,
        Math.PI * 2,
      );
      ctx.arc(
        hx + ey * cell * 0.16,
        hy - ex * cell * 0.16,
        Math.max(1.2, cell * 0.08),
        0,
        Math.PI * 2,
      );
      ctx.fill();
    }

    canvas.setAttribute(
      'aria-label',
      `Snake, ${String(this.state.apples)} of ${String(SNAKE_GOAL)} apples, heading ${this.state.dir}`,
    );
  }
}

function visibleArea(rect: DOMRect, view: Window): VisibleArea {
  const viewport = view.visualViewport;
  const left = viewport?.offsetLeft ?? 0;
  const top = viewport?.offsetTop ?? 0;
  const right = left + (viewport?.width ?? view.innerWidth);
  const bottom = top + (viewport?.height ?? view.innerHeight);
  const x0 = Math.max(rect.left, left);
  const y0 = Math.max(rect.top, top);
  const x1 = Math.min(rect.right, right);
  const y1 = Math.min(rect.bottom, bottom);
  return {
    x: x0 - rect.left,
    y: y0 - rect.top,
    w: Math.max(0, x1 - x0),
    h: Math.max(0, y1 - y0),
  };
}
