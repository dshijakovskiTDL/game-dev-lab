export const LOSS_HOLD_MS = 1000;
/** Each toggle hides or shows the piece; 250ms keeps it under three flashes a second. */
export const LOSS_BLINK_MS = 250;

export function prefersReducedMotion(view: Window | null): boolean {
  return typeof view?.matchMedia === 'function'
    ? view.matchMedia('(prefers-reduced-motion: reduce)').matches
    : false;
}

export interface LossHoldOptions {
  /** While true the hold neither counts down nor blinks. */
  frozen: () => boolean;
  blink: boolean;
  redraw: () => void;
  done: () => void;
}

/** Holds a lost minigame on screen, blinking the player's piece, before the loss screen. */
export class LossHold {
  private timer = 0;
  private elapsed = 0;
  /** False while the blinking piece is hidden. */
  shown = true;

  constructor(private readonly view: Window | null) {}

  get active(): boolean {
    return this.timer !== 0;
  }

  start(options: LossHoldOptions): void {
    this.stop();
    if (!this.view) {
      options.done();
      return;
    }
    this.elapsed = 0;
    this.timer = this.view.setInterval(() => {
      if (options.frozen()) {
        return;
      }
      this.elapsed += LOSS_BLINK_MS;
      if (this.elapsed >= LOSS_HOLD_MS) {
        this.stop();
        options.redraw();
        options.done();
        return;
      }
      if (options.blink) {
        this.shown = !this.shown;
        options.redraw();
      }
    }, LOSS_BLINK_MS);
  }

  stop(): void {
    if (this.timer !== 0) {
      this.view?.clearInterval(this.timer);
    }
    this.timer = 0;
    this.shown = true;
  }
}
