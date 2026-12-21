import { Component, inject } from '@angular/core';
import { PlayerCommands } from '../run/player-commands';
import { RunStore } from '../run/run-store';

@Component({
  selector: 'app-play-pause-switch',
  styles: ':host { display: contents; }',
  template: `
    <div class="d-switch d-transport" role="group" aria-label="Play and pause">
      <button
        type="button"
        class="d-switch-btn"
        aria-label="Play"
        [attr.aria-pressed]="!run.paused()"
        (mousedown)="$event.preventDefault()"
        (click)="onPlay($event)"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M3.2 1.6v8.8L10.2 6z" fill="currentColor" />
        </svg>
      </button>
      <button
        type="button"
        class="d-switch-btn"
        aria-label="Pause"
        [attr.aria-pressed]="run.paused()"
        (mousedown)="$event.preventDefault()"
        (click)="onPause($event)"
      >
        <svg viewBox="0 0 12 12" aria-hidden="true">
          <path d="M2.2 1.6h2.6v8.8H2.2zm5 0h2.6v8.8H7.2z" fill="currentColor" />
        </svg>
      </button>
    </div>
  `,
})
export class PlayPauseSwitch {
  readonly run = inject(RunStore);
  private readonly commands = inject(PlayerCommands);

  onPlay(event: MouseEvent): void {
    if (this.run.paused()) {
      this.commands.resume();
      return;
    }
    if (this.run.phase() === 'start') {
      this.commands.confirm();
      return;
    }
    this.focusSwitch(event);
  }

  onPause(event: MouseEvent): void {
    this.focusSwitch(event);
    if (this.run.paused()) {
      this.commands.resume(false);
      return;
    }
    this.commands.pause();
  }

  private focusSwitch(event: MouseEvent): void {
    if (event.currentTarget instanceof HTMLElement) {
      event.currentTarget.focus();
    }
  }
}
