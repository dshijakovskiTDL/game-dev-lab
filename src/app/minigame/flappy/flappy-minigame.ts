import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  type OnDestroy,
} from '@angular/core';
import { FLAPPY_LOSS } from '../../copy/copy';
import type { LayoutKind } from '../../layout/layout';
import { LossHold, prefersReducedMotion } from '../loss-hold';
import {
  createFlappyState,
  flapFlappy,
  FLAPPY_GOAL,
  flappyProgress,
  flappyWingsUp,
  POTATO_SPRITE,
  stepFlappy,
  type FlappyState,
} from './flappy';

@Component({
  selector: 'app-flappy-minigame',
  template: `
    <canvas
      #canvas
      class="play-canvas flappy-canvas"
      role="img"
      aria-label="Flappy Potato, 0 of 5 pipes"
    ></canvas>
    <p class="flappy-wait" [hidden]="!showWaitPrompt()">{{ waitPrompt() }}</p>
  `,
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
      background: transparent;
      image-rendering: pixelated;
      touch-action: manipulation;
    }
  `,
})
export class FlappyMinigame implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  readonly layout = input.required<LayoutKind>();
  readonly frozen = input(true);

  readonly progress = signal(0);
  readonly progressChange = output<number>();
  readonly won = output();
  readonly lost = output<string>();
  readonly celebratingChange = output<boolean>();

  private readonly waiting = signal(true);
  readonly showWaitPrompt = computed(() => this.waiting() && !this.frozen());
  readonly waitPrompt = computed(() =>
    this.layout() === 'small' ? 'Press ANYWHERE to jump' : 'Press SPACE to jump',
  );

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private state: FlappyState | null = null;
  private sprites: { down: HTMLImageElement | null; up: HTMLImageElement | null } = {
    down: null,
    up: null,
  };
  private frame = 0;
  private lastTs = 0;
  private running = false;
  private celebrating = false;
  private celebrateTimer = 0;
  private readonly lossHold = new LossHold(this.document.defaultView);
  private observer: ResizeObserver | null = null;
  private ready = false;

  constructor() {
    afterNextRender(() => {
      this.ready = true;
      this.loadSprite('potato-wings-down.png', 'down');
      this.loadSprite('potato-wings-up.png', 'up');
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
    this.state = null;
    this.waiting.set(true);
    this.setProgress(0);
    this.resize();
    if (!this.frozen()) {
      this.start();
    }
  }

  flap(): void {
    if (!this.state || !this.running || this.frozen() || this.celebrating) {
      return;
    }
    flapFlappy(this.state, this.reducedMotion());
    this.waiting.set(false);
    this.draw();
  }

  ngOnDestroy(): void {
    this.pause();
    this.clearCelebration();
    this.lossHold.stop();
    this.observer?.disconnect();
    this.observer = null;
  }

  private loadSprite(src: string, key: 'down' | 'up'): void {
    const view = this.document.defaultView;
    if (!view || typeof view.Image !== 'function') {
      return;
    }
    const img = new view.Image();
    img.decoding = 'async';
    img.src = src;
    img.addEventListener('load', () => {
      this.sprites[key] = img;
      this.draw();
    });
  }

  private reducedMotion(): boolean {
    const view = this.document.defaultView;
    return view?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  private ensureState(): void {
    if (this.state) {
      return;
    }
    const host = this.canvas().nativeElement.parentElement;
    const cssW = host ? Math.max(1, host.clientWidth) : 320;
    const cssH = host ? Math.max(1, host.clientHeight) : 320;
    this.state = createFlappyState(cssW, cssH);
    this.waiting.set(true);
    this.setProgress(0);
  }

  private resize(): void {
    const view = this.document.defaultView;
    const canvas = this.canvas().nativeElement;
    const host = canvas.parentElement;
    if (!view || !host) {
      return;
    }
    const cssW = Math.max(1, host.clientWidth);
    const cssH = Math.max(1, host.clientHeight);
    const dpr = view.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(cssW * dpr));
    const height = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    if (!this.state) {
      this.state = createFlappyState(cssW, cssH);
      this.waiting.set(true);
      this.setProgress(0);
    } else if (
      Math.abs(this.state.metrics.cssW - cssW) > 1 ||
      Math.abs(this.state.metrics.cssH - cssH) > 1
    ) {
      const pipes = this.state.pipes;
      this.state = createFlappyState(cssW, cssH);
      this.state.pipes = pipes;
      this.waiting.set(true);
    }
    this.draw();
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

    const result = stepFlappy(this.state, dt, this.reducedMotion());
    if (result.kind === 'loss') {
      const lossLine = FLAPPY_LOSS[result.reason];
      this.pause();
      this.lossHold.start({
        frozen: () => this.frozen(),
        blink: !prefersReducedMotion(this.document.defaultView),
        redraw: () => {
          this.draw();
        },
        done: () => {
          this.lost.emit(lossLine);
        },
      });
      this.draw();
      return;
    }
    if (result.kind === 'passed') {
      this.setProgress(flappyProgress(this.state));
    } else if (result.kind === 'won') {
      this.setProgress(1);
      this.draw();
      this.celebrateWin();
      return;
    }

    this.draw();
    this.scheduleFrame();
  };

  private celebrateWin(): void {
    this.pause();
    this.celebrating = true;
    this.celebratingChange.emit(true);
    const view = this.document.defaultView;
    const hold = this.reducedMotion() ? 200 : 700;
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

  private drawPipeSegment(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string,
    ink: string,
  ): void {
    if (h <= 0 || w <= 0) {
      return;
    }
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);

    // Retro cylindrical pixel shading: left specular highlights + right shadow bands
    ctx.fillStyle = 'rgb(255 255 255 / 0.28)';
    ctx.fillRect(x + Math.round(w * 0.12), y, Math.max(3, Math.round(w * 0.16)), h);
    ctx.fillStyle = 'rgb(255 255 255 / 0.14)';
    ctx.fillRect(x + Math.round(w * 0.34), y, Math.max(2, Math.round(w * 0.06)), h);

    ctx.fillStyle = 'rgb(0 0 0 / 0.14)';
    ctx.fillRect(x + Math.round(w * 0.68), y, Math.max(3, Math.round(w * 0.12)), h);
    ctx.fillStyle = 'rgb(0 0 0 / 0.26)';
    ctx.fillRect(x + Math.round(w * 0.8), y, w - Math.round(w * 0.8), h);

    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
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
    ctx.imageSmoothingEnabled = false;

    const m = this.state.metrics;
    ctx.clearRect(0, 0, m.cssW, m.cssH);

    const fg = this.cssColor('--scene-fg', '#ff8a90');
    const grass = this.cssColor('--flappy-grass', fg);
    const grassInk = this.cssColor('--flappy-grass-ink', '#2a0610');

    for (const pipe of this.state.pipesOnScreen) {
      const topH = pipe.gapY - m.gap / 2;
      const botY = pipe.gapY + m.gap / 2;
      const lipX = pipe.x - m.pipeLipOut;
      const lipW = m.pipeW + m.pipeLipOut * 2;
      this.drawPipeSegment(ctx, pipe.x, 0, m.pipeW, topH, fg, grassInk);
      this.drawPipeSegment(ctx, pipe.x, botY, m.pipeW, m.playH - botY, fg, grassInk);
      ctx.fillStyle = 'rgb(0 0 0 / 0.22)';
      ctx.fillRect(pipe.x + 2, topH - m.pipeLipH - 4, m.pipeW - 4, 4);
      ctx.fillRect(pipe.x + 2, botY + m.pipeLipH, m.pipeW - 4, 4);
      this.drawPipeSegment(ctx, lipX, topH - m.pipeLipH, lipW, m.pipeLipH, fg, grassInk);
      this.drawPipeSegment(ctx, lipX, botY, lipW, m.pipeLipH, fg, grassInk);
    }

    ctx.fillStyle = grass;
    ctx.fillRect(0, m.playH, m.cssW, m.groundH);
    ctx.fillStyle = grassInk;
    ctx.fillRect(0, m.playH, m.cssW, 3);

    const reduced = this.reducedMotion();
    const rot = reduced ? 0 : this.state.rot;
    const wingsUp = flappyWingsUp(this.state, reduced);
    const img = this.sprites[wingsUp ? 'up' : 'down'] ?? this.sprites.down ?? this.sprites.up;
    if (img && this.lossHold.shown) {
      ctx.save();
      ctx.translate(m.potatoX, this.state.y);
      ctx.rotate(rot);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        img,
        -POTATO_SPRITE.pivotX * m.pixel,
        -POTATO_SPRITE.pivotY * m.pixel,
        POTATO_SPRITE.w * m.pixel,
        POTATO_SPRITE.h * m.pixel,
      );
      ctx.restore();
    }

    canvas.setAttribute(
      'aria-label',
      `Flappy Potato, ${String(this.state.pipes)} of ${String(FLAPPY_GOAL)} pipes`,
    );
  }
}
