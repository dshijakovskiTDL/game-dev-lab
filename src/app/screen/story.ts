import { Component, computed, ElementRef, inject, input, viewChild } from '@angular/core';
import {
  CUTOFF_HEADING,
  LEVEL_COMPLETE,
  PASSED_HEADING,
  SNAKE_LOSS,
  START_HOOK,
  START_TITLE,
} from '../copy/copy';
import { CabinetFocus } from '../focus/cabinet-focus';
import { LayoutStore } from '../layout/layout-store';
import { PlayerCommands } from '../run/player-commands';
import { RunStore } from '../run/run-store';
import { LevelIntro } from './level-intro';

@Component({
  selector: 'app-story',
  imports: [LevelIntro],
  styles: ':host { display: contents; }',
  template: `
    <div class="story">
      @switch (run.phase()) {
        @case ('start') {
          <div class="story-copy start-copy">
            <h1 tabindex="-1" #screenHeading>{{ startTitle }}</h1>
            <p>{{ startHook }}</p>
          </div>
        }
        @case ('intro') {
          <app-level-intro #levelIntro />
        }
        @case ('complete') {
          <div class="story-copy">
            <h1 tabindex="-1" #screenHeading>
              {{ completeLines()[0] }}<br />{{ completeLines()[1] }}
            </h1>
          </div>
        }
        @case ('loss') {
          <div class="story-copy">
            <h1 tabindex="-1" #screenHeading>{{ lossHeading() }}</h1>
          </div>
        }
        @case ('passed') {
          <div class="story-copy">
            <h1 tabindex="-1" #screenHeading>{{ passedHeading }}</h1>
          </div>
        }
        @case ('cutoff') {
          <div class="story-copy cutoff-copy">
            <h1 tabindex="-1" #screenHeading>{{ cutoffHeading[0] }}<br />{{ cutoffHeading[1] }}</h1>
          </div>
        }
      }
      @if (prompt()) {
        @if (layout() === 'small') {
          <button
            type="button"
            class="story-hit"
            (click)="commands.confirm(); $event.stopPropagation()"
          >
            <span class="blink">{{ prompt() }}</span>
          </button>
        } @else {
          <div class="story-prompts">
            <p class="blink">{{ prompt() }}</p>
          </div>
        }
      }
    </div>
  `,
})
export class Story {
  readonly run = inject(RunStore);
  readonly layout = inject(LayoutStore).layout;
  readonly commands = inject(PlayerCommands);
  private readonly cabinetFocus = inject(CabinetFocus);

  readonly prompt = input.required<string>();

  readonly startTitle = START_TITLE;
  readonly startHook = START_HOOK;
  readonly cutoffHeading = CUTOFF_HEADING;
  readonly passedHeading = PASSED_HEADING;
  readonly completeLines = computed(() => LEVEL_COMPLETE[this.run.minigame()]);
  readonly lossHeading = computed(() => this.run.lossLine() || SNAKE_LOSS);

  private readonly heading = viewChild<ElementRef<HTMLElement>>('screenHeading');
  private readonly intro = viewChild<LevelIntro>('levelIntro');

  constructor() {
    this.cabinetFocus.registerHeading(
      () => this.heading()?.nativeElement ?? this.intro()?.heading()?.nativeElement,
    );
  }
}
