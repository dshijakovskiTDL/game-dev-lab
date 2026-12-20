import { DOCUMENT } from '@angular/common';
import { DestroyRef, inject, signal } from '@angular/core';
import type { Direction } from '../input/input';

export const WIGGLE_MS = 220;

export interface ControlEchoOptions {
  /** The idle joystick nudge only plays while this is true. */
  canWiggle: () => boolean;
}

/**
 * What the control panel shows the player pressed: the joystick or small-screen d-pad
 * direction, and the A or B button. Construct it in a field initializer.
 */
export class ControlEcho {
  private readonly view = inject(DOCUMENT).defaultView;
  private readonly pressedDir = signal<Direction | null>(null);
  private readonly pressedFace = signal<'A' | 'B' | null>(null);
  private dirTimer = 0;

  readonly dir = this.pressedDir.asReadonly();
  readonly face = this.pressedFace.asReadonly();

  constructor(private readonly options: ControlEchoOptions) {
    inject(DestroyRef).onDestroy(() => {
      this.clearDirTimer();
    });
  }

  /** Shows `dir` until released, or for `holdMs` when given. */
  pressDir(dir: Direction, holdMs?: number): void {
    this.clearDirTimer();
    this.pressedDir.set(dir);
    if (holdMs !== undefined) {
      this.releaseDirAfter(holdMs);
    }
  }

  releaseDir(): void {
    this.clearDirTimer();
    this.pressedDir.set(null);
  }

  /** Presses A or B at random; both buttons echo the same action. */
  pressFace(random: () => number = Math.random): void {
    this.pressedFace.set(random() < 0.5 ? 'A' : 'B');
  }

  releaseFace(): void {
    this.pressedFace.set(null);
  }

  /** Nudges the joystick in a random direction when it is clicked outside play. */
  wiggle(random: () => number = Math.random): void {
    if (!this.options.canWiggle()) {
      return;
    }
    const dirs: readonly Direction[] = ['up', 'down', 'left', 'right'];
    this.pressDir(dirs[Math.floor(random() * dirs.length)] ?? 'left', WIGGLE_MS);
  }

  private releaseDirAfter(ms: number): void {
    this.dirTimer =
      this.view?.setTimeout(() => {
        this.dirTimer = 0;
        this.pressedDir.set(null);
      }, ms) ?? 0;
  }

  private clearDirTimer(): void {
    if (this.dirTimer !== 0) {
      this.view?.clearTimeout(this.dirTimer);
    }
    this.dirTimer = 0;
  }
}
