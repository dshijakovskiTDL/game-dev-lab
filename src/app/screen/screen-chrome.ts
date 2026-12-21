import { NgOptimizedImage } from '@angular/common';
import { Component, ElementRef, inject, viewChild } from '@angular/core';
import { LayoutStore } from '../layout/layout-store';
import { PlayerCommands } from '../run/player-commands';
import { RunStore } from '../run/run-store';

@Component({
  selector: 'app-screen-chrome',
  imports: [NgOptimizedImage],
  styles: ':host { display: contents; }',
  template: `
    <div class="d-hud" #chrome>
      <div class="d-col">
        <p class="d-kicker">level {{ run.level() }}:</p>
        <p class="d-game">{{ run.minigameName() }}</p>
      </div>
      <div class="d-col d-col-mid">
        <p class="d-rank">{{ run.rank() }}</p>
        <div class="d-progress">
          <progress
            class="bar"
            max="1"
            [value]="run.progress()"
            [attr.aria-label]="'Progress toward the level goal'"
          ></progress>
        </div>
      </div>
      @if (layout() === 'small' && run.playing()) {
        <button
          type="button"
          class="d-mark-btn"
          aria-label="Pause"
          (click)="commands.pause(); $event.stopPropagation()"
        >
          <img ngSrc="tdl-logo-pause.png" alt="" width="177" height="177" class="d-mark" />
        </button>
      } @else {
        <img ngSrc="tdl-logo-pixelated.webp" alt="TDL" width="177" height="177" class="d-mark" />
      }
    </div>
  `,
})
export class ScreenChrome {
  readonly run = inject(RunStore);
  readonly layout = inject(LayoutStore).layout;
  readonly commands = inject(PlayerCommands);
  readonly chrome = viewChild<ElementRef<HTMLElement>>('chrome');
}
