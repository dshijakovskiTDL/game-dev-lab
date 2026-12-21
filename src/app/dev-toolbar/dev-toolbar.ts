import { Component, inject, signal } from '@angular/core';
import { PlayerCommands } from '../run/player-commands';
import type { LevelNumber } from '../run/run';

@Component({
  selector: 'app-dev-toolbar',
  styles: ':host { display: contents; }',
  template: `
    @if (commands.devMode) {
      <div class="dev-level-override" role="group" aria-label="Dev start level">
        @if (!hidden()) {
          <span class="dev-level-label">Dev start:</span>
          <button
            type="button"
            [attr.aria-pressed]="commands.devStartLevel() === 1"
            (click)="setLevel(1)"
          >
            L1 Snake
          </button>
          <button
            type="button"
            [attr.aria-pressed]="commands.devStartLevel() === 2"
            (click)="setLevel(2)"
          >
            L2 Flappy
          </button>
          <button
            type="button"
            [attr.aria-pressed]="commands.devStartLevel() === 3"
            (click)="setLevel(3)"
          >
            L3 Circle
          </button>
          <button type="button" (click)="toggle()">Hide</button>
        } @else {
          <button type="button" (click)="toggle()">Show dev</button>
        }
      </div>
    }
  `,
})
export class DevToolbar {
  readonly commands = inject(PlayerCommands);
  readonly hidden = signal(false);

  setLevel(level: LevelNumber): void {
    this.commands.setDevStartLevel(level);
  }

  toggle(): void {
    this.hidden.update((h) => !h);
  }
}
