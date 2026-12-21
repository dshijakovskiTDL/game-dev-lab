import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { ControlEcho } from './control-panel/control-echo';
import {
  CUTOFF_HEADING,
  LEVEL_COMPLETE,
  LEVEL_GOALS,
  PASSED_HEADING,
  SNAKE_LOSS,
  STANDBY_LINE,
  START_HOOK,
  START_TITLE,
} from './copy/copy';
import { CabinetFocus } from './focus/cabinet-focus';
import { DpadGesture } from './input/dpad-gesture';
import { mapKey, mapKeyUp, type Direction } from './input/input';
import { LayoutStore } from './layout/layout-store';
import { CircleMinigame } from './minigame/circle/circle-minigame';
import { FlappyMinigame } from './minigame/flappy/flappy-minigame';
import { Minigame, type MinigameRunEvent } from './minigame/minigame';
import { SnakeMinigame } from './minigame/snake/snake-minigame';
import { PauseMenu } from './pause-menu/pause-menu';
import { PlayerCommands } from './run/player-commands';
import { runScreen, type LevelNumber } from './run/run';
import { RunStore } from './run/run-store';
import { ThemePicker } from './theme/theme-picker';
import { ThemeStore } from './theme/theme-store';

@Component({
  imports: [
    CircleMinigame,
    FlappyMinigame,
    NgOptimizedImage,
    PauseMenu,
    SnakeMinigame,
    ThemePicker,
  ],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  host: {
    '(document:keydown)': 'onKey($event)',
    '(document:keyup)': 'onKeyUp($event)',
    '(document:pointerup)': 'onTap($event)',
  },
})
export class App {
  private readonly document = inject(DOCUMENT);
  private readonly destroyRef = inject(DestroyRef);
  private readonly layoutStore = inject(LayoutStore);
  private readonly cabinetFocus = inject(CabinetFocus);
  readonly commands = inject(PlayerCommands);
  readonly run = inject(RunStore);
  readonly layout = this.layoutStore.layout;
  readonly theme = inject(ThemeStore).theme;
  readonly echo = inject(ControlEcho);
  readonly devMode = this.commands.devMode;
  readonly devStartLevel = this.commands.devStartLevel;
  readonly devToolbarHidden = signal(false);

  readonly startTitle = START_TITLE;
  readonly startHook = START_HOOK;
  readonly cutoffHeading = CUTOFF_HEADING;
  readonly passedHeading = PASSED_HEADING;
  readonly standbyLine = STANDBY_LINE;

  private readonly screenWell = viewChild<ElementRef<HTMLElement>>('screenWell');
  private readonly minigame = viewChild(Minigame);
  private readonly heading = viewChild<ElementRef<HTMLElement>>('screenHeading');
  private readonly screenChrome = viewChild<ElementRef<HTMLElement>>('screenChrome');
  private readonly dpadPad = viewChild<ElementRef<HTMLElement>>('dpad');
  readonly celebrating = computed(() => this.minigame()?.lifecycle() === 'celebrating');
  readonly appleBlockers = computed(() =>
    [this.screenChrome(), this.dpadPad()]
      .filter((ref) => ref !== undefined)
      .map((ref) => ref.nativeElement),
  );
  readonly standby = this.cabinetFocus.standby;
  readonly frozen = computed(() => !this.run.playing() || this.standby());
  private readonly dpad = new DpadGesture();

  readonly screen = computed(() => runScreen(this.run.state(), this.layout()));
  readonly prompt = computed(() => this.screen().prompt);
  readonly goal = computed(() => LEVEL_GOALS[this.run.minigame()]);
  readonly completeLines = computed(() => LEVEL_COMPLETE[this.run.minigame()]);
  readonly lossHeading = computed(() => this.run.lossLine() || SNAKE_LOSS);
  readonly showChrome = computed(() => this.screen().showChrome);
  readonly showPlay = computed(() => this.screen().showPlay);

  constructor() {
    this.cabinetFocus.registerScreen(() => this.screenWell()?.nativeElement);
    this.cabinetFocus.registerHeading(() => this.heading()?.nativeElement);

    afterNextRender(() => {
      this.commands.readDevLevelParam();
      const stopResize = this.layoutStore.start();
      this.document.documentElement.removeAttribute('data-boot');
      this.cabinetFocus.focusInitial();
      const stopClock = this.run.startClock(() => this.standby());
      this.destroyRef.onDestroy(() => {
        stopResize();
        stopClock();
      });
    });

    effect(() => {
      const phase = this.run.phase();
      this.writeDataset('phase', this.run.playing() ? 'play' : 'idle');
      this.writeDataset('minigame', this.run.minigame());
      this.writeDataset('screen', phase === 'cutoffHold' ? 'play' : phase);
      this.document.title = this.screen().title;
      this.document.documentElement.toggleAttribute('data-overlay-open', this.run.paused());
      this.cabinetFocus.onPhaseChange(phase);
    });
  }

  confirm(): void {
    this.commands.confirm();
  }

  setDevStartLevel(level: LevelNumber): void {
    this.commands.setDevStartLevel(level);
  }

  toggleDevToolbar(): void {
    this.devToolbarHidden.update((hidden) => !hidden);
  }

  pause(): void {
    this.commands.pause();
  }

  resume(focusScreen = true): void {
    this.commands.resume(focusScreen);
  }

  onPlaySwitch(event: MouseEvent): void {
    if (this.run.paused()) {
      this.resume();
      return;
    }
    if (this.run.phase() === 'start') {
      this.confirm();
      return;
    }
    this.focusSwitch(event);
  }

  onPauseSwitch(event: MouseEvent): void {
    this.focusSwitch(event);
    if (this.run.paused()) {
      this.resume(false);
      return;
    }
    this.pause();
  }

  private focusSwitch(event: MouseEvent): void {
    if (event.currentTarget instanceof HTMLElement) {
      event.currentTarget.focus();
    }
  }

  restart(): void {
    this.commands.restart();
  }

  startOver(): void {
    this.commands.startOver();
  }

  onPad(dir: Direction, holdMs?: number): void {
    this.echo.pressDir(dir, holdMs);
    this.minigame()?.handle({ kind: 'direction', dir });
  }

  onPadKeyClick(dir: Direction, event: MouseEvent): void {
    if (event.detail !== 0 || !this.run.playing()) {
      return;
    }
    this.onPad(dir, 180);
  }

  onPadPointerDown(event: PointerEvent): void {
    if (!this.run.playing()) {
      return;
    }
    this.dpad.start(event);
  }

  onPadPointerMove(event: PointerEvent): void {
    if (!this.run.playing()) {
      return;
    }
    const dir = this.dpad.move(event);
    if (dir) {
      this.onPad(dir);
    }
  }

  onPadPointerEnd(event: PointerEvent): void {
    const { active, tappedDir } = this.dpad.end(event, this.run.playing());
    if (!active) {
      return;
    }
    if (tappedDir) {
      this.onPad(tappedDir, 120);
    } else {
      this.echo.releaseDir();
    }
  }

  onMinigameEvent(event: MinigameRunEvent): void {
    this.run.dispatch(event);
  }

  onScreenPointerDown(event: PointerEvent): void {
    if (this.layout() !== 'small' || !this.run.playing()) {
      return;
    }
    if (event.target instanceof Element && event.target.closest('.d-mark-btn')) {
      return;
    }
    this.minigame()?.handle({ kind: 'tap' });
  }

  onScreenFocusIn(): void {
    this.cabinetFocus.onScreenFocusIn();
  }

  onScreenFocusOut(event: FocusEvent): void {
    this.cabinetFocus.onScreenFocusOut(event);
  }

  onKey(event: KeyboardEvent): void {
    if (!this.cabinetFocus.acceptsKeys()) {
      return;
    }
    const mapped = mapKey(event.key, event.repeat, {
      phase: this.run.phase(),
      minigame: this.run.minigame(),
      layout: this.layout(),
      paused: this.run.paused(),
    });
    if (!mapped) {
      return;
    }
    if (mapped.kind === 'confirm') {
      event.preventDefault();
      this.confirm();
    } else if (mapped.kind === 'pause') {
      event.preventDefault();
      this.pause();
    } else if (mapped.kind === 'continue') {
      event.preventDefault();
      this.resume();
    } else if (mapped.kind === 'direction') {
      event.preventDefault();
      this.echo.pressDir(mapped.dir);
      this.minigame()?.handle({ kind: 'direction', dir: mapped.dir });
    } else {
      event.preventDefault();
      this.echo.pressFace();
      this.minigame()?.handle({ kind: 'action' });
    }
  }

  onKeyUp(event: KeyboardEvent): void {
    const released = mapKeyUp(event.key);
    if (released === 'direction') {
      this.echo.releaseDir();
    } else if (released === 'action') {
      this.echo.releaseFace();
    }
  }

  private writeDataset(key: string, value: string): void {
    this.document.documentElement.setAttribute(`data-${key}`, value);
  }

  onTap(event?: PointerEvent): void {
    if (event?.target instanceof Element && event.target.closest('.dev-level-override')) {
      return;
    }
    this.commands.enterFullscreen();
  }
}
