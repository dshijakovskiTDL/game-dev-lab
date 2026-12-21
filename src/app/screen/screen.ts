import { Component, computed, ElementRef, inject, viewChild } from '@angular/core';
import { STANDBY_LINE } from '../copy/copy';
import { CabinetFocus } from '../focus/cabinet-focus';
import type { Direction } from '../input/input';
import { LayoutStore } from '../layout/layout-store';
import type { MinigameInput } from '../minigame/minigame';
import { runScreen } from '../run/run';
import { RunStore } from '../run/run-store';
import { Dpad } from './dpad';
import { PlayArea } from './play-area';
import { ScreenChrome } from './screen-chrome';
import { Story } from './story';

@Component({
  selector: 'app-screen',
  imports: [Dpad, PlayArea, ScreenChrome, Story],
  styles: ':host { display: contents; }',
  template: `
    <section
      class="screen b-screen d-screen"
      [class.is-celebrating]="celebrating()"
      aria-label="Screen"
      [attr.tabindex]="layout() === 'cabinet' ? 0 : null"
      (focusin)="cabinetFocus.onScreenFocusIn()"
      (focusout)="cabinetFocus.onScreenFocusOut($event)"
      (pointerdown)="onPointerDown($event)"
      #screenWell
    >
      <app-play-area
        #playArea
        [showPlay]="screen().showPlay"
        [frozen]="frozen()"
        [appleBlockers]="appleBlockers()"
        [scanlineHost]="screenWell"
      />

      @if (screen().showChrome) {
        <app-screen-chrome #chrome />
      }

      @if (layout() === 'small' && run.minigame() === 'snake' && (run.playing() || run.paused())) {
        <app-dpad #dpad (direction)="onPad($event)" />
      }

      @if (!screen().showPlay) {
        <app-story [prompt]="screen().prompt" />
      } @else if (run.missLine() || run.invalidLine()) {
        <div class="story miss-story">
          <p class="miss-line">{{ run.invalidLine() || run.missLine() }}</p>
        </div>
      }

      @if (standby()) {
        <div class="story standby-story">
          <p class="standby-line">{{ standbyLine }}</p>
        </div>
      }
    </section>
  `,
})
export class Screen {
  readonly run = inject(RunStore);
  readonly layout = inject(LayoutStore).layout;
  readonly cabinetFocus = inject(CabinetFocus);

  readonly standby = this.cabinetFocus.standby;
  readonly standbyLine = STANDBY_LINE;
  readonly screen = computed(() => runScreen(this.run.state(), this.layout()));
  readonly frozen = computed(() => !this.run.playing() || this.standby());

  private readonly screenWell = viewChild<ElementRef<HTMLElement>>('screenWell');
  private readonly playArea = viewChild<PlayArea>('playArea');
  private readonly chrome = viewChild<ScreenChrome>('chrome');
  private readonly dpad = viewChild<Dpad>('dpad');

  readonly celebrating = computed(() => this.playArea()?.celebrating() ?? false);
  readonly appleBlockers = computed(() =>
    [this.chrome()?.chrome(), this.dpad()?.pad()]
      .filter((ref): ref is ElementRef<HTMLElement> => ref !== undefined)
      .map((ref) => ref.nativeElement),
  );

  constructor() {
    this.cabinetFocus.registerScreen(() => this.screenWell()?.nativeElement);
  }

  handleInput(input: MinigameInput): void {
    this.playArea()?.handle(input);
  }

  onPad(dir: Direction): void {
    this.handleInput({ kind: 'direction', dir });
  }

  onPointerDown(event: PointerEvent): void {
    if (this.layout() !== 'small' || !this.run.playing()) {
      return;
    }
    if (event.target instanceof Element && event.target.closest('.d-mark-btn')) {
      return;
    }
    this.handleInput({ kind: 'tap' });
  }
}
