import { Component, computed, inject, input, viewChild } from '@angular/core';
import { LayoutStore } from '../layout/layout-store';
import { CircleMinigame } from '../minigame/circle/circle-minigame';
import { FlappyMinigame } from '../minigame/flappy/flappy-minigame';
import { Minigame, type MinigameInput, type MinigameRunEvent } from '../minigame/minigame';
import { SnakeMinigame } from '../minigame/snake/snake-minigame';
import { RunStore } from '../run/run-store';

@Component({
  selector: 'app-play-area',
  imports: [CircleMinigame, FlappyMinigame, SnakeMinigame],
  styles: ':host { display: contents; }',
  template: `
    <div class="playfield" [class.is-hidden]="!showPlay()">
      @if (showPlay()) {
        @if (run.minigame() === 'snake') {
          <app-snake-minigame
            [layout]="layout()"
            [frozen]="frozen()"
            (event)="onEvent($event)"
            [appleBlockers]="appleBlockers()"
            [scanlineHost]="scanlineHost()"
          />
        } @else if (run.minigame() === 'flappy') {
          <app-flappy-minigame [layout]="layout()" [frozen]="frozen()" (event)="onEvent($event)" />
        } @else {
          <app-circle-minigame
            [frozen]="frozen()"
            [lastAccuracy]="run.circle()?.lastAccuracy ?? null"
            [bestAccuracy]="run.circle()?.bestAccuracy ?? 0"
            [invalidLine]="run.invalidLine()"
            [missLine]="run.missLine()"
            (event)="onEvent($event)"
          />
        }
      }
    </div>
  `,
})
export class PlayArea {
  readonly run = inject(RunStore);
  readonly layout = inject(LayoutStore).layout;

  readonly showPlay = input.required<boolean>();
  readonly frozen = input.required<boolean>();
  readonly appleBlockers = input<readonly HTMLElement[]>([]);
  readonly scanlineHost = input<HTMLElement>();

  private readonly minigame = viewChild(Minigame);
  readonly celebrating = computed(() => this.minigame()?.lifecycle() === 'celebrating');

  handle(input: MinigameInput): void {
    this.minigame()?.handle(input);
  }

  onEvent(event: MinigameRunEvent): void {
    this.run.dispatch(event);
  }
}
