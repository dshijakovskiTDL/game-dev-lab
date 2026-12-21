import { Component, ElementRef, inject, output, viewChild } from '@angular/core';
import { ControlEcho } from '../control-panel/control-echo';
import { DpadGesture } from '../input/dpad-gesture';
import type { Direction } from '../input/input';
import { RunStore } from '../run/run-store';

@Component({
  selector: 'app-dpad',
  styles: ':host { display: contents; }',
  template: `
    <div class="touch" [attr.inert]="run.paused() ? '' : null">
      <div
        class="d-pad"
        #dpad
        role="group"
        aria-label="Snake directions"
        [attr.data-dir]="echo.dir()"
        (pointerdown)="onPointerDown($event)"
        (pointermove)="onPointerMove($event)"
        (pointerup)="onPointerEnd($event)"
        (pointercancel)="onPointerEnd($event)"
      >
        <span class="knob" aria-hidden="true"></span>
        <button
          type="button"
          data-dir="up"
          aria-label="Up"
          [class.is-down]="echo.dir() === 'up'"
          (click)="onKeyClick('up', $event)"
        >
          ↑
        </button>
        <button
          type="button"
          data-dir="left"
          aria-label="Left"
          [class.is-down]="echo.dir() === 'left'"
          (click)="onKeyClick('left', $event)"
        >
          ←
        </button>
        <button
          type="button"
          data-dir="right"
          aria-label="Right"
          [class.is-down]="echo.dir() === 'right'"
          (click)="onKeyClick('right', $event)"
        >
          →
        </button>
        <button
          type="button"
          data-dir="down"
          aria-label="Down"
          [class.is-down]="echo.dir() === 'down'"
          (click)="onKeyClick('down', $event)"
        >
          ↓
        </button>
      </div>
    </div>
  `,
})
export class Dpad {
  readonly run = inject(RunStore);
  readonly echo = inject(ControlEcho);
  readonly direction = output<Direction>();
  readonly pad = viewChild<ElementRef<HTMLElement>>('dpad');

  private readonly gesture = new DpadGesture();

  onKeyClick(dir: Direction, event: MouseEvent): void {
    if (event.detail !== 0 || !this.run.playing()) {
      return;
    }
    this.emit(dir, 180);
  }

  onPointerDown(event: PointerEvent): void {
    if (!this.run.playing()) {
      return;
    }
    this.gesture.start(event);
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.run.playing()) {
      return;
    }
    const dir = this.gesture.move(event);
    if (dir) {
      this.emit(dir);
    }
  }

  onPointerEnd(event: PointerEvent): void {
    const { active, tappedDir } = this.gesture.end(event, this.run.playing());
    if (!active) {
      return;
    }
    if (tappedDir) {
      this.emit(tappedDir, 120);
    } else {
      this.echo.releaseDir();
    }
  }

  private emit(dir: Direction, holdMs?: number): void {
    this.echo.pressDir(dir, holdMs);
    this.direction.emit(dir);
  }
}
