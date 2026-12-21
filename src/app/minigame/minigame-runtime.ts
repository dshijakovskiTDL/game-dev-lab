import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  computed,
  DestroyRef,
  effect,
  inject,
  signal,
  untracked,
} from '@angular/core';
import { ThemeStore } from '../theme/theme-store';
import {
  createLifecycle,
  HOLD_TICK_MS,
  pieceShown,
  prefersReducedMotion,
  reduceLifecycle,
  type LifecycleEvent,
  type LifecycleState,
} from './minigame-lifecycle';

/** Caps one frame's step so a backgrounded tab does not jump the minigame forward. */
export const MAX_FRAME_MS = 48;
export { CELEBRATE_MS, CELEBRATE_REDUCED_MS } from './minigame-lifecycle';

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
}

/**
 * The shared machinery of a canvas minigame: canvas sizing, the frame loop, freezing,
 * the win celebration and the loss hold. Construct it in a field initializer.
 */
export class MinigameRuntime {
  private readonly view = inject(DOCUMENT).defaultView;
  private readonly theme = inject(ThemeStore).theme;
  private readonly lifecycleState = signal<LifecycleState>(createLifecycle());
  private observer: ResizeObserver | null = null;
  private frame = 0;
  private lastTs = 0;
  private holdTimer = 0;
  private readonly onViewportResize = (): void => {
    this.resize();
  };

  readonly lifecycle = computed(() => this.lifecycleState().phase);

  constructor(private readonly options: MinigameRuntimeOptions) {
    afterNextRender(() => {
      this.attach();
    });

    effect(() => {
      const frozen = this.options.frozen();
      const phase = untracked(() => this.lifecycleState().phase);
      if (phase !== 'running' && phase !== 'frozen') {
        return;
      }
      if (frozen) {
        this.transition({ type: 'freeze' });
        this.stopFrames();
      } else {
        this.transition({ type: 'unfreeze' });
        this.startFrames();
      }
    });

    effect(() => {
      this.theme();
      if (untracked(() => this.lifecycleState().phase) !== 'detached') {
        untracked(() => this.options.draw?.());
      }
    });

    inject(DestroyRef).onDestroy(() => {
      this.destroy();
    });
  }

  /** False while the lost piece blinks off during the loss hold. */
  get pieceShown(): boolean {
    return pieceShown(this.lifecycleState());
  }

  /** True while the win celebration is holding on screen. */
  get celebrating(): boolean {
    return this.lifecycleState().phase === 'celebrating';
  }

  /** True while the frame loop is advancing the minigame. */
  get live(): boolean {
    return this.lifecycleState().phase === 'running' && !this.options.frozen();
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
    this.stopFrames();
    this.transition({ type: 'celebrate', reducedMotion: this.reducedMotion });
    this.startHold(undefined, done);
  }

  /** Blinks the lost piece for the loss hold, then calls `done`. */
  holdLoss(redraw: () => void, done: () => void): void {
    this.stopFrames();
    this.transition({ type: 'holdLoss', reducedMotion: this.reducedMotion });
    this.startHold(redraw, done);
  }

  private transition(event: LifecycleEvent): LifecycleState {
    const next = reduceLifecycle(this.lifecycleState(), event);
    this.lifecycleState.set(next);
    return next;
  }

  private startHold(redraw: (() => void) | undefined, done: () => void): void {
    this.stopHold();
    if (!this.view) {
      this.transition({ type: 'stop' });
      done();
      return;
    }
    this.holdTimer = this.view.setInterval(() => {
      const wasShown = this.pieceShown;
      const next = this.transition({
        type: 'tick',
        ms: HOLD_TICK_MS,
        frozen: this.options.frozen(),
      });
      if (next.phase === 'over') {
        this.stopHold();
        redraw?.();
        done();
      } else if (pieceShown(next) !== wasShown) {
        redraw?.();
      }
    }, HOLD_TICK_MS);
  }

  private stopHold(): void {
    if (this.holdTimer !== 0) {
      this.view?.clearInterval(this.holdTimer);
    }
    this.holdTimer = 0;
  }

  private attach(): void {
    this.resize();
    const host = this.options.canvas().parentElement;
    if (host && typeof ResizeObserver !== 'undefined') {
      this.observer = new ResizeObserver(() => {
        this.resize();
      });
      this.observer.observe(host);
    }
    this.view?.visualViewport?.addEventListener('resize', this.onViewportResize);
    const next = this.transition({ type: 'attach', frozen: this.options.frozen() });
    if (next.phase === 'running') {
      this.startFrames();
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

  private startFrames(): void {
    if (!this.options.step || this.frame !== 0 || this.lifecycleState().phase !== 'running') {
      return;
    }
    this.lastTs = 0;
    this.scheduleFrame();
  }

  private stopFrames(): void {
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
      this.stopFrames();
      return;
    }
    this.scheduleFrame();
  };

  private destroy(): void {
    this.stopFrames();
    this.stopHold();
    this.transition({ type: 'stop' });
    this.observer?.disconnect();
    this.observer = null;
    this.view?.visualViewport?.removeEventListener('resize', this.onViewportResize);
  }
}
