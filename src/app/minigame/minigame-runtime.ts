import { DOCUMENT } from '@angular/common';
import { afterNextRender, DestroyRef, effect, inject, untracked } from '@angular/core';
import { ThemeStore } from '../theme/theme-store';
import { LossHold, prefersReducedMotion } from './loss-hold';

/** Caps one frame's step so a backgrounded tab does not jump the minigame forward. */
export const MAX_FRAME_MS = 48;
export const CELEBRATE_MS = 700;
export const CELEBRATE_REDUCED_MS = 200;

export type FrameResult = 'continue' | 'stop';

export interface CanvasSize {
  width: number;
  height: number;
}

export interface MinigameRuntimeOptions {
  canvas: () => HTMLCanvasElement;
  frozen: () => boolean;
  /** Advances the minigame by `dt` ms. Return 'stop' after a win or loss. */
  step?: (dt: number) => FrameResult;
  /** Redraws the current frame; the runtime calls it when the theme changes. */
  draw?: () => void;
  /** Measures the canvas parent; defaults to its client size. */
  measure?: (host: HTMLElement) => CanvasSize;
  /** Runs after the canvas backing store matches the measured size. */
  resized: (host: HTMLElement, size: CanvasSize) => void;
  celebratingChange: (celebrating: boolean) => void;
}

/**
 * The shared machinery of a canvas minigame: canvas sizing, the frame loop, freezing,
 * the win celebration and the loss hold. Construct it in a field initializer.
 */
export class MinigameRuntime {
  private readonly view = inject(DOCUMENT).defaultView;
  private readonly theme = inject(ThemeStore).theme;
  private readonly lossHold = new LossHold(this.view);
  private observer: ResizeObserver | null = null;
  private frame = 0;
  private lastTs = 0;
  private running = false;
  private celebrateTimer = 0;
  private readonly onViewportResize = (): void => {
    this.resize();
  };

  ready = false;
  celebrating = false;

  constructor(private readonly options: MinigameRuntimeOptions) {
    afterNextRender(() => {
      this.attach();
    });

    effect(() => {
      const frozen = this.options.frozen();
      if (!this.ready || this.celebrating || this.lossHold.active) {
        return;
      }
      if (frozen) {
        this.pause();
      } else {
        this.start();
      }
    });

    effect(() => {
      this.theme();
      if (this.ready) {
        untracked(() => this.options.draw?.());
      }
    });

    inject(DestroyRef).onDestroy(() => {
      this.destroy();
    });
  }

  /** False while the lost piece blinks off during the loss hold. */
  get pieceShown(): boolean {
    return this.lossHold.shown;
  }

  /** True while the frame loop is advancing the minigame. */
  get live(): boolean {
    return this.running && !this.options.frozen() && !this.celebrating;
  }

  get reducedMotion(): boolean {
    return prefersReducedMotion(this.view);
  }

  /** A cleared 2D context scaled to CSS px, or null before the canvas can draw. */
  beginDraw(): CanvasRenderingContext2D | null {
    if (!this.view) {
      return null;
    }
    const canvas = this.options.canvas();
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return null;
    }
    const dpr = this.view.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, canvas.width / dpr, canvas.height / dpr);
    return ctx;
  }

  color(name: string, fallback: string): string {
    if (!this.view) {
      return fallback;
    }
    const value = this.view.getComputedStyle(this.options.canvas()).getPropertyValue(name).trim();
    return value || fallback;
  }

  /** Holds the win on screen, then calls `done`. */
  celebrate(done: () => void): void {
    this.pause();
    this.celebrating = true;
    this.options.celebratingChange(true);
    const hold = this.reducedMotion ? CELEBRATE_REDUCED_MS : CELEBRATE_MS;
    this.celebrateTimer =
      this.view?.setTimeout(() => {
        this.celebrating = false;
        this.celebrateTimer = 0;
        this.options.celebratingChange(false);
        done();
      }, hold) ?? 0;
  }

  /** Blinks the lost piece for the loss hold, then calls `done`. */
  holdLoss(redraw: () => void, done: () => void): void {
    this.pause();
    this.lossHold.start({
      frozen: this.options.frozen,
      blink: !this.reducedMotion,
      redraw,
      done,
    });
  }

  private attach(): void {
    this.ready = true;
    this.resize();
    const host = this.options.canvas().parentElement;
    if (host && typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => {
        this.resize();
      });
      this.observer.observe(host);
    }
    this.view?.visualViewport?.addEventListener('resize', this.onViewportResize);
    if (!this.options.frozen()) {
      this.start();
    }
  }

  private resize(): void {
    const canvas = this.options.canvas();
    const host = canvas.parentElement;
    if (!this.view || !host) {
      return;
    }
    const measured = this.options.measure?.(host) ?? {
      width: host.clientWidth,
      height: host.clientHeight,
    };
    const size = { width: Math.max(1, measured.width), height: Math.max(1, measured.height) };
    const dpr = this.view.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(size.width * dpr));
    const height = Math.max(1, Math.round(size.height * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    this.options.resized(host, size);
  }

  private start(): void {
    if (!this.options.step || this.running || this.celebrating || this.lossHold.active) {
      return;
    }
    this.running = true;
    this.lastTs = 0;
    this.scheduleFrame();
  }

  private pause(): void {
    this.running = false;
    this.lastTs = 0;
    if (this.view && this.frame !== 0) {
      this.view.cancelAnimationFrame(this.frame);
    }
    this.frame = 0;
  }

  private scheduleFrame(): void {
    if (!this.view || this.frame !== 0) {
      return;
    }
    this.frame = this.view.requestAnimationFrame(this.tick);
  }

  private readonly tick = (ts: number): void => {
    this.frame = 0;
    if (!this.live || !this.options.step) {
      return;
    }
    if (this.lastTs === 0) {
      this.lastTs = ts;
    }
    const dt = Math.min(MAX_FRAME_MS, Math.max(0, ts - this.lastTs));
    this.lastTs = ts;
    if (this.options.step(dt) === 'stop') {
      this.pause();
      return;
    }
    this.scheduleFrame();
  };

  private destroy(): void {
    this.pause();
    if (this.view && this.celebrateTimer !== 0) {
      this.view.clearTimeout(this.celebrateTimer);
    }
    this.celebrateTimer = 0;
    this.celebrating = false;
    this.lossHold.stop();
    this.observer?.disconnect();
    this.observer = null;
    this.view?.visualViewport?.removeEventListener('resize', this.onViewportResize);
  }
}
