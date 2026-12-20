import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  type OnDestroy,
} from '@angular/core';
import { SNAKE_LOSS } from '../../copy/copy';
import type { Direction } from '../../input/input';
import type { LayoutKind } from '../../layout/layout';
import { LossHold } from '../loss-hold';
import {
  cellsInRects,
  computeSnakeBoard,
  createSnakeState,
  queueDirection,
  scanlinePeriod,
  SNAKE_DELTA,
  SNAKE_GOAL,
  SNAKE_STEP_MS,
  snakeBoardMetrics,
  snakeProgress,
  stepSnake,
  type RectBox,
  type SnakeBoardMetrics,
  type SnakeState,
} from './snake';

/** Grid lines stay 1 CSS px, as before the scanline alignment. */
const GRID_LINE_WIDTH = 1;

export interface SnakeGrid {
  /** Scanline period, snapped so each cell spans whole scanlines. */
  period: number;
  /** Scanline thickness, used only to centre a scanline on each grid line. */
  line: number;
  /** Top grid line, in viewport CSS px. */
  top: number;
}

/** The part of the canvas the player can see, in canvas CSS px. */
interface VisibleArea {
  x: number;
  y: number;
  w: number;
  h: number;
}

@Component({
  selector: 'app-snake-minigame',
  template: `<canvas #canvas class="play-canvas" role="img" aria-label="Snake"></canvas>`,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: block;
    }
    canvas {
      display: block;
      inline-size: 100%;
      block-size: 100%;
    }
  `,
})
export class SnakeMinigame implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  readonly layout = input.required<LayoutKind>();
  readonly frozen = input(true);

  readonly progress = signal(0);
  readonly progressChange = output<number>();
  readonly won = output();
  readonly lost = output<string>();
  readonly celebratingChange = output<boolean>();
  readonly gridChange = output<SnakeGrid>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private state: SnakeState | null = null;
  private boardLocked = false;
  private frame = 0;
  private lastTs = 0;
  private running = false;
  private celebrating = false;
  private celebrateTimer = 0;
  private readonly lossHold = new LossHold(this.document.defaultView);
  private observer: ResizeObserver | null = null;
  private ready = false;
  private gridLine = 1;
  private area: VisibleArea = { x: 0, y: 0, w: 0, h: 0 };
  private readonly onViewportResize = (): void => {
    this.resize();
  };

  constructor() {
    afterNextRender(() => {
      this.ready = true;
      this.resize();
      if (typeof ResizeObserver !== 'undefined') {
        const host = this.canvas().nativeElement.parentElement;
        if (host) {
          this.observer = new ResizeObserver(() => {
            this.resize();
          });
          this.observer.observe(host);
        }
      }
      this.document.defaultView?.visualViewport?.addEventListener('resize', this.onViewportResize);
      if (!this.frozen()) {
        this.start();
      }
    });

    effect(() => {
      const frozen = this.frozen();
      if (!this.ready || this.celebrating || this.lossHold.active) {
        return;
      }
      if (frozen) {
        this.pause();
      } else {
        this.resume();
      }
    });
  }

  start(): void {
    if (this.celebrating || this.lossHold.active) {
      return;
    }
    this.ensureState();
    this.running = true;
    this.lastTs = 0;
    this.scheduleFrame();
  }

  pause(): void {
    this.running = false;
    this.cancelFrame();
    this.lastTs = 0;
  }

  resume(): void {
    if (this.running || this.celebrating) {
      return;
    }
    this.start();
  }

  restart(): void {
    this.pause();
    this.clearCelebration();
    this.lossHold.stop();
    this.boardLocked = false;
    this.state = null;
    this.setProgress(0);
    this.resize();
    if (!this.frozen()) {
      this.start();
    }
  }

  queueDirection(dir: Direction): void {
    if (!this.state || !this.running || this.frozen() || this.celebrating) {
      return;
    }
    queueDirection(this.state, dir);
  }

  ngOnDestroy(): void {
    this.pause();
    this.clearCelebration();
    this.lossHold.stop();
    this.observer?.disconnect();
    this.observer = null;
    this.document.defaultView?.visualViewport?.removeEventListener('resize', this.onViewportResize);
  }

  private ensureState(): void {
    if (this.state) {
      return;
    }
    const w = this.area.w > 1 ? this.area.w : 300;
    const h = this.area.h > 1 ? this.area.h : 200;
    const board = computeSnakeBoard(w, h, this.layout());
    this.resetBoard(board.cols, board.rows);
  }

  private resetBoard(cols: number, rows: number): void {
    const blocked = this.blockedAppleCells(cols, rows);
    this.state = createSnakeState(cols, rows, Math.random, blocked);
    this.setProgress(0);
  }

  private resize(): void {
    const view = this.document.defaultView;
    const canvas = this.canvas().nativeElement;
    const host = canvas.parentElement;
    if (!view || !host) {
      return;
    }
    const rect = host.getBoundingClientRect();
    const dpr = view.devicePixelRatio || 1;
    const cssW = Math.max(1, rect.width);
    const cssH = Math.max(1, rect.height);
    const width = Math.max(1, Math.round(cssW * dpr));
    const height = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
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
    const canvas = this.canvas().nativeElement;
    const screen = canvas.closest('.screen');
    const metrics = this.metricsFor(cols, rows);
    if (!screen || !metrics) {
      return undefined;
    }
    const canvasRect = canvas.getBoundingClientRect();
    const obstacles: RectBox[] = [];
    for (const selector of ['.d-hud', '.d-pad']) {
      const el = screen.querySelector(selector);
      if (el) {
        const rect = el.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          obstacles.push({
            left: rect.left,
            top: rect.top,
            right: rect.right,
            bottom: rect.bottom,
          });
        }
      }
    }
    return cellsInRects(metrics, { left: canvasRect.left, top: canvasRect.top }, obstacles);
  }

  private boardMetrics(): SnakeBoardMetrics | null {
    return this.state ? this.metricsFor(this.state.cols, this.state.rows) : null;
  }

  private syncGrid(view: Window, canvasTop: number): void {
    const metrics = this.boardMetrics();
    if (!metrics) {
      return;
    }
    const style = view.getComputedStyle(this.canvas().nativeElement);
    const line = Number.parseFloat(style.getPropertyValue('--scan-line'));
    const base = Number.parseFloat(style.getPropertyValue('--scan-base-period'));
    this.gridLine = Number.isFinite(line) && line > 0 ? line : 1;
    this.gridChange.emit({
      period: scanlinePeriod(metrics.cell, Number.isFinite(base) ? base : 0),
      line: this.gridLine,
      top: canvasTop + metrics.originY,
    });
  }

  private scheduleFrame(): void {
    const view = this.document.defaultView;
    if (!view || this.frame !== 0) {
      return;
    }
    this.frame = view.requestAnimationFrame(this.tick);
  }

  private cancelFrame(): void {
    const view = this.document.defaultView;
    if (view && this.frame !== 0) {
      view.cancelAnimationFrame(this.frame);
    }
    this.frame = 0;
  }

  private tick = (ts: number): void => {
    this.frame = 0;
    if (!this.running || this.frozen() || !this.state || this.celebrating) {
      return;
    }
    if (this.lastTs === 0) {
      this.lastTs = ts;
    }
    const dt = Math.min(48, Math.max(0, ts - this.lastTs));
    this.lastTs = ts;
    this.state.stepElapsedMs += dt;
    while (this.state.stepElapsedMs >= SNAKE_STEP_MS) {
      this.state.stepElapsedMs -= SNAKE_STEP_MS;
      this.boardLocked = true;
      const blocked = this.blockedAppleCells(this.state.cols, this.state.rows);
      const result = stepSnake(this.state, Math.random, blocked);
      if (result === 'loss') {
        this.pause();
        this.holdLoss();
        return;
      }
      if (result === 'ate') {
        this.setProgress(snakeProgress(this.state));
      } else if (result === 'won') {
        this.setProgress(1);
        this.draw();
        this.celebrateWin();
        return;
      }
    }
    this.draw();
    this.scheduleFrame();
  };

  private holdLoss(): void {
    const reduced =
      this.document.defaultView?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false;
    this.lossHold.start({
      frozen: () => this.frozen(),
      blink: !reduced,
      redraw: () => {
        this.draw();
      },
      done: () => {
        this.lost.emit(SNAKE_LOSS);
      },
    });
    this.draw();
  }

  private celebrateWin(): void {
    this.pause();
    this.celebrating = true;
    this.celebratingChange.emit(true);
    const view = this.document.defaultView;
    const reduced = view?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false;
    const hold = reduced ? 200 : 700;
    this.celebrateTimer =
      view?.setTimeout(() => {
        this.celebrating = false;
        this.celebrateTimer = 0;
        this.celebratingChange.emit(false);
        this.won.emit();
      }, hold) ?? 0;
  }

  private clearCelebration(): void {
    const view = this.document.defaultView;
    if (view && this.celebrateTimer !== 0) {
      view.clearTimeout(this.celebrateTimer);
    }
    this.celebrateTimer = 0;
    if (this.celebrating) {
      this.celebrating = false;
      this.celebratingChange.emit(false);
    }
  }

  private setProgress(value: number): void {
    this.progress.set(value);
    this.progressChange.emit(value);
  }

  private cssColor(name: string, fallback: string): string {
    const view = this.document.defaultView;
    if (!view) {
      return fallback;
    }
    const value = view.getComputedStyle(this.canvas().nativeElement).getPropertyValue(name).trim();
    return value || fallback;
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
    const view = this.document.defaultView;
    const canvas = this.canvas().nativeElement;
    if (!view || !this.state) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    const dpr = view.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    const cssW = canvas.width / dpr;
    const cssH = canvas.height / dpr;
    ctx.clearRect(0, 0, cssW, cssH);

    const metrics = this.boardMetrics();
    if (!metrics) {
      return;
    }
    const { cols, rows, cell, originX, originY } = metrics;
    const fg = this.cssColor('--scene-fg', '#ff8a90');
    const accent = this.cssColor('--scene-accent', '#ffe14a');
    const text = this.cssColor('--scene-text', '#fff5f5');
    const hole = this.cssColor('--scene-hole', '#120e38');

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
    if (head && this.lossHold.shown) {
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
