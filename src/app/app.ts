import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import {
  afterNextRender,
  ApplicationRef,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  isDevMode,
  signal,
  viewChild,
  viewChildren,
} from '@angular/core';
import {
  CLIPBOARD_MESSAGE,
  COPY_FAIL,
  COPY_SUCCESS,
  CUTOFF_HEADING,
  LEVEL_COMPLETE,
  LEVEL_GOALS,
  PASSED_HEADING,
  promptLine,
  SNAKE_LOSS,
  STANDBY_LINE,
  START_HOOK,
  START_TITLE,
} from './copy/copy';
import { DpadGesture } from './input/dpad-gesture';
import { mapKey, type Direction } from './input/input';
import { resolveLayout, type LayoutKind } from './layout/layout';
import { CircleMinigame } from './minigame/circle/circle-minigame';
import { FlappyMinigame } from './minigame/flappy/flappy-minigame';
import { scanlineOffset } from './minigame/snake/snake';
import { SnakeMinigame, type SnakeGrid } from './minigame/snake/snake-minigame';
import type { LevelNumber } from './run/run';
import { RunStore } from './run/run-store';

type Theme = 'cherry' | 'bubble' | 'lagoon';

const THEMES: readonly { id: Theme; name: string }[] = [
  { id: 'cherry', name: 'Cherry' },
  { id: 'bubble', name: 'Bubble' },
  { id: 'lagoon', name: 'Lagoon' },
];

const ARROW_KEY_STEPS: Partial<Record<string, 1 | -1>> = {
  ArrowLeft: -1,
  ArrowUp: -1,
  ArrowRight: 1,
  ArrowDown: 1,
};

function isTheme(value: string): value is Theme {
  return value === 'cherry' || value === 'bubble' || value === 'lagoon';
}

const FAVICON_BY_THEME: Record<Theme, string> = {
  cherry: 'favicon-cherry.ico',
  bubble: 'favicon-bubble.ico',
  lagoon: 'favicon-lagoon.ico',
};

@Component({
  imports: [CircleMinigame, FlappyMinigame, NgOptimizedImage, SnakeMinigame],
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
  private readonly appRef = inject(ApplicationRef);
  readonly run = inject(RunStore);
  readonly layout = signal<LayoutKind>('cabinet');
  readonly theme = signal<Theme>('cherry');
  readonly themes = THEMES;
  readonly devMode = isDevMode();
  readonly devStartLevel = signal<LevelNumber>(1);
  readonly devToolbarHidden = signal(false);
  readonly stickDir = signal<string | null>(null);
  readonly confirmOpen = signal(false);
  readonly confirmFailed = signal(false);
  readonly pauseIndex = signal(0);
  readonly faceDown = signal<'A' | 'B' | null>(null);
  readonly celebrating = signal(false);
  private readonly snakeScan = signal<{ period: number; offset: number } | null>(null);
  private readonly activeSnakeScan = computed(() =>
    this.snakeOnScreen() ? this.snakeScan() : null,
  );
  readonly scanPeriod = computed(() => {
    const scan = this.activeSnakeScan();
    return scan ? `${String(scan.period)}px` : null;
  });
  readonly scanOffset = computed(() => {
    const scan = this.activeSnakeScan();
    return scan ? `${String(scan.offset)}px` : null;
  });
  readonly startTitle = START_TITLE;
  readonly startHook = START_HOOK;
  readonly cutoffHeading = CUTOFF_HEADING;
  readonly passedHeading = PASSED_HEADING;
  readonly clipboardMessage = CLIPBOARD_MESSAGE;
  readonly copySuccess = COPY_SUCCESS;
  readonly copyFail = COPY_FAIL;
  readonly standbyLine = STANDBY_LINE;
  private readonly screenFocused = signal(false);
  readonly standby = computed(
    () => this.layout() === 'cabinet' && this.run.phase() === 'play' && !this.screenFocused(),
  );
  readonly frozen = computed(() => !this.run.playing() || this.standby());

  private readonly pauseDialog = viewChild<ElementRef<HTMLDialogElement>>('pauseDialog');
  private readonly screenWell = viewChild<ElementRef<HTMLElement>>('screenWell');
  private readonly snakeGame = viewChild<SnakeMinigame>('snakeGame');
  private readonly flappyGame = viewChild<FlappyMinigame>('flappyGame');
  private readonly heading = viewChild<ElementRef<HTMLElement>>('screenHeading');
  private readonly continueButton = viewChild<ElementRef<HTMLButtonElement>>('continueButton');
  private readonly pauseOptions = viewChildren<ElementRef<HTMLButtonElement>>('pauseOption');
  private readonly confirmButton = viewChild<ElementRef<HTMLButtonElement>>('confirmButton');
  private lastPhase = this.run.phase();
  private lastConfirmOpen = false;
  private skipScreenFocusOnResume = false;
  private startTapWentFullscreen = false;
  private readonly dpad = new DpadGesture();
  private idleTimer = 0;
  private tickTimer = 0;

  readonly prompt = computed(() => {
    const phase = this.run.phase();
    if (phase === 'start' || phase === 'complete' || phase === 'loss' || phase === 'passed') {
      return promptLine(phase, this.layout());
    }
    return '';
  });

  readonly goal = computed(() => LEVEL_GOALS[this.run.minigame()]);
  readonly completeLines = computed(() => LEVEL_COMPLETE[this.run.minigame()]);
  readonly lossHeading = computed(() => this.run.lossLine() || SNAKE_LOSS);
  readonly showChrome = computed(() => this.run.phase() !== 'start');
  readonly showPlay = computed(() => {
    const phase = this.run.phase();
    return phase === 'play' || phase === 'pause';
  });
  private readonly snakeOnScreen = computed(
    () => this.showPlay() && this.run.minigame() === 'snake',
  );

  constructor() {
    afterNextRender(() => {
      if (this.devMode) {
        this.readDevLevelParam();
      }
      this.syncLayout();
      this.document.documentElement.removeAttribute('data-boot');
      if (this.layout() === 'cabinet') {
        this.screenWell()?.nativeElement.focus();
      } else {
        this.heading()?.nativeElement.focus();
      }
      this.document.defaultView?.addEventListener('resize', () => {
        this.syncLayout();
        this.placePauseDialog();
      });
      const tick = this.document.defaultView?.setInterval(() => {
        if (this.standby()) {
          return;
        }
        const phase = this.run.phase();
        const remaining = this.run.state().remainingMs;
        if (phase === 'intro' || (phase === 'play' && remaining > 0)) {
          this.run.dispatch({ type: 'tick', ms: 100 });
        }
      }, 100);
      this.tickTimer = tick ?? 0;
    });

    effect(() => {
      const phase = this.run.phase();
      this.writeDataset('theme', this.theme());
      this.syncFavicon(this.theme());
      this.writeDataset('phase', this.run.playing() ? 'play' : 'idle');
      this.writeDataset('minigame', this.run.minigame());
      this.writeDataset('screen', this.run.phase());
      this.document.documentElement.toggleAttribute('data-overlay-open', this.run.paused());
      this.document.documentElement.toggleAttribute(
        'data-confirm-open',
        this.run.paused() && this.confirmOpen(),
      );
      const dialog = this.pauseDialog()?.nativeElement;
      if (dialog && this.document.defaultView) {
        if (phase === 'pause' && !dialog.open) {
          if (typeof dialog.show === 'function') {
            dialog.show();
          } else {
            dialog.setAttribute('open', '');
          }
          this.pauseIndex.set(0);
          this.placePauseDialog();
          queueMicrotask(() => this.continueButton()?.nativeElement.focus());
        } else if (phase !== 'pause' && dialog.open) {
          if (typeof dialog.close === 'function') {
            dialog.close();
          } else {
            dialog.removeAttribute('open');
          }
        } else if (phase === 'pause' && dialog.open) {
          this.placePauseDialog();
          if (this.confirmOpen()) {
            queueMicrotask(() => this.confirmButton()?.nativeElement.focus());
          } else if (this.lastConfirmOpen) {
            this.pauseIndex.set(0);
            queueMicrotask(() => this.continueButton()?.nativeElement.focus());
          }
        }
      }
      this.lastConfirmOpen = this.confirmOpen();
      if (phase !== this.lastPhase) {
        const refocusScreen =
          phase === 'play' &&
          ((this.lastPhase === 'pause' && !this.skipScreenFocusOnResume) || this.screenHasFocus());
        this.skipScreenFocusOnResume = false;
        this.lastPhase = phase;
        queueMicrotask(() => {
          if (phase !== 'pause' && phase !== 'play') {
            this.heading()?.nativeElement.focus();
          } else if (refocusScreen && this.layout() === 'cabinet') {
            this.screenWell()?.nativeElement.focus();
          }
        });
      }
    });
  }

  confirm(): void {
    const phase = this.run.phase();
    if (phase === 'start' && !this.startTapWentFullscreen && this.enterFullscreen()) {
      this.startTapWentFullscreen = true;
      return;
    }
    if (phase === 'loss') {
      this.run.dispatch({ type: 'restart' });
      return;
    }
    if (phase === 'passed') {
      this.run.dispatch({ type: 'startOver' });
      return;
    }
    this.run.dispatch({
      type: 'start',
      level: phase === 'start' && this.devMode ? this.devStartLevel() : undefined,
    });
  }

  setDevStartLevel(level: LevelNumber): void {
    if (!this.devMode) {
      return;
    }
    this.devStartLevel.set(level);
    const view = this.document.defaultView;
    if (!view) {
      return;
    }
    const url = new URL(view.location.href);
    url.searchParams.set('level', String(level));
    view.history.replaceState(null, '', url);
  }

  toggleDevToolbar(): void {
    this.devToolbarHidden.update((hidden) => !hidden);
  }

  private readDevLevelParam(): void {
    const search = this.document.defaultView?.location.search;
    if (!search) {
      return;
    }
    const raw = new URLSearchParams(search).get('level')?.toLowerCase();
    if (raw === '1' || raw === 'snake') {
      this.devStartLevel.set(1);
    } else if (raw === '2' || raw === 'flappy') {
      this.devStartLevel.set(2);
    } else if (raw === '3' || raw === 'circle') {
      this.devStartLevel.set(3);
    }
  }

  pause(): void {
    this.run.dispatch({ type: 'pause' });
  }

  resume(): void {
    this.confirmOpen.set(false);
    if (this.layout() === 'cabinet' && !this.skipScreenFocusOnResume) {
      this.screenWell()?.nativeElement.focus();
    }
    this.run.dispatch({ type: 'continue' });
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
      this.skipScreenFocusOnResume = true;
      this.resume();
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
    this.confirmOpen.set(false);
    this.run.dispatch({ type: 'restart' });
  }

  startOver(): void {
    this.confirmOpen.set(false);
    this.run.dispatch({ type: 'startOver' });
  }

  setTheme(theme: Theme): void {
    const apply = (): void => {
      this.theme.set(theme);
      this.writeDataset('theme', theme);
      this.syncFavicon(theme);
    };
    if (theme === this.theme() || !this.crossfadeAllowed()) {
      apply();
      return;
    }
    this.document.startViewTransition(() => {
      apply();
      this.appRef.tick();
    });
  }

  private crossfadeAllowed(): boolean {
    return (
      typeof this.document.startViewTransition === 'function' &&
      this.matchesMedia('(prefers-reduced-motion: no-preference)')
    );
  }

  onThemeKey(event: KeyboardEvent): void {
    const radio = event.target;
    if (!(radio instanceof HTMLInputElement)) {
      return;
    }
    if (event.key === 'Enter' && isTheme(radio.value)) {
      event.preventDefault();
      radio.checked = true;
      this.setTheme(radio.value);
      return;
    }
    const step = ARROW_KEY_STEPS[event.key];
    if (!step) {
      return;
    }
    event.preventDefault();
    const radios = [
      ...(radio.closest('fieldset')?.querySelectorAll<HTMLInputElement>('input[type="radio"]') ??
        []),
    ];
    radios[radios.indexOf(radio) + step]?.focus();
  }

  onPad(dir: Direction): void {
    this.stickDir.set(dir);
    this.snakeGame()?.queueDirection(dir);
  }

  onPadKeyClick(dir: Direction, event: MouseEvent): void {
    if (event.detail !== 0 || !this.run.playing()) {
      return;
    }
    this.onPad(dir);
    this.schedulePadClear(180);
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
    const dir = this.dpad.move(event, this.stickDir());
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
      this.onPad(tappedDir);
      this.schedulePadClear(120);
    } else {
      this.clearPad();
    }
  }

  private schedulePadClear(ms: number): void {
    this.document.defaultView?.clearTimeout(this.idleTimer);
    const timer = this.document.defaultView?.setTimeout(() => {
      this.clearPad();
    }, ms);
    this.idleTimer = timer ?? 0;
  }

  onMinigameProgress(value: number): void {
    this.run.dispatch({ type: 'progress', value });
  }

  onSnakeGrid(grid: SnakeGrid): void {
    const screen = this.screenWell()?.nativeElement;
    if (!screen) {
      return;
    }
    const screenTop = screen.getBoundingClientRect().top + screen.clientTop;
    this.snakeScan.set({
      period: grid.period,
      offset: scanlineOffset(grid.top - screenTop, grid.line, grid.period),
    });
  }

  onMinigameWon(): void {
    this.celebrating.set(false);
    this.run.dispatch({ type: 'goal' });
  }

  onMinigameLost(lossLine: string): void {
    this.celebrating.set(false);
    this.run.dispatch({ type: 'lost' }, { lossLine });
  }

  onCircleAttempt(event: { accuracy: number; missLine: string }): void {
    this.celebrating.set(false);
    this.run.dispatch({ type: 'attempt', accuracy: event.accuracy }, { missLine: event.missLine });
  }

  onCircleInvalid(invalidLine: string): void {
    this.run.dispatch({ type: 'invalidStroke' }, { invalidLine });
  }

  onCircleStrokeStart(): void {
    this.run.clearCircleLines();
  }

  onScreenPointerDown(event: PointerEvent): void {
    if (this.layout() !== 'small' || this.run.minigame() !== 'flappy' || !this.run.playing()) {
      return;
    }
    if (event.target instanceof Element && event.target.closest('.d-mark-btn')) {
      return;
    }
    this.flappyGame()?.flap();
  }

  clearPad(): void {
    this.stickDir.set(null);
  }

  idleStick(): void {
    if (this.run.playing() || this.run.paused()) {
      return;
    }
    const dirs = ['up', 'down', 'left', 'right'];
    this.stickDir.set(dirs[Math.floor(Math.random() * dirs.length)] ?? 'left');
    this.document.defaultView?.clearTimeout(this.idleTimer);
    const timer = this.document.defaultView?.setTimeout(() => {
      this.stickDir.set(null);
    }, 220);
    this.idleTimer = timer ?? 0;
  }

  async giveA(): Promise<void> {
    try {
      await navigator.clipboard.writeText(CLIPBOARD_MESSAGE);
      this.confirmFailed.set(false);
    } catch {
      this.confirmFailed.set(true);
    }
    this.confirmOpen.set(true);
  }

  closeConfirm(): void {
    this.confirmOpen.set(false);
  }

  onDialogClose(): void {
    if (this.run.paused()) {
      this.resume();
    }
  }

  onPauseMenuKey(event: KeyboardEvent): void {
    if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') {
      return;
    }
    const step = ARROW_KEY_STEPS[event.key];
    const options = this.pauseOptions();
    if (!step || options.length === 0) {
      return;
    }
    event.preventDefault();
    const next = Math.max(0, Math.min(options.length - 1, this.pauseIndex() + step));
    if (next === this.pauseIndex()) {
      return;
    }
    this.pauseIndex.set(next);
    options[next]?.nativeElement.focus();
  }

  onPauseOptionFocus(index: number): void {
    this.pauseIndex.set(index);
  }

  onScreenFocusIn(): void {
    this.screenFocused.set(true);
  }

  onScreenFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.screenWell()?.nativeElement.contains(next)) {
      return;
    }
    this.screenFocused.set(false);
  }

  private screenHasFocus(): boolean {
    const active = this.document.activeElement;
    return !!active && !!this.screenWell()?.nativeElement.contains(active);
  }

  onKey(event: KeyboardEvent): void {
    if (this.layout() === 'cabinet' && !this.run.paused() && !this.screenHasFocus()) {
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
      this.stickDir.set(mapped.dir);
      this.snakeGame()?.queueDirection(mapped.dir);
    } else {
      event.preventDefault();
      this.faceDown.set(Math.random() < 0.5 ? 'A' : 'B');
      this.flappyGame()?.flap();
    }
  }

  onKeyUp(event: KeyboardEvent): void {
    if (
      event.key === 'ArrowUp' ||
      event.key === 'ArrowDown' ||
      event.key === 'ArrowLeft' ||
      event.key === 'ArrowRight' ||
      event.key === 'w' ||
      event.key === 'a' ||
      event.key === 's' ||
      event.key === 'd' ||
      event.key === 'W' ||
      event.key === 'A' ||
      event.key === 'S' ||
      event.key === 'D'
    ) {
      this.stickDir.set(null);
    }
    if (event.key === ' ') {
      this.faceDown.set(null);
    }
  }

  private writeDataset(key: string, value: string): void {
    this.document.documentElement.setAttribute(`data-${key}`, value);
  }

  private syncFavicon(theme: Theme): void {
    const icon = this.document.querySelector('link[rel="icon"]');
    icon?.setAttribute('href', FAVICON_BY_THEME[theme]);
    icon?.setAttribute('type', 'image/x-icon');
  }

  onTap(event?: PointerEvent): void {
    if (event?.target instanceof Element && event.target.closest('.dev-level-override')) {
      return;
    }
    this.enterFullscreen();
  }

  private enterFullscreen(): boolean {
    const root = this.document.documentElement;
    if (
      this.layout() !== 'small' ||
      !this.touchScreen() ||
      this.document.fullscreenElement ||
      typeof root.requestFullscreen !== 'function'
    ) {
      return false;
    }
    root
      .requestFullscreen({ navigationUI: 'hide' })
      .then(() => this.lockLandscape())
      .catch(() => undefined);
    return true;
  }

  private touchScreen(): boolean {
    return this.matchesMedia('(pointer: coarse)');
  }

  private matchesMedia(query: string): boolean {
    const view = this.document.defaultView;
    return typeof view?.matchMedia === 'function' && view.matchMedia(query).matches;
  }

  private lockLandscape(): Promise<void> {
    const orientation = this.document.defaultView?.screen.orientation;
    if (typeof orientation?.lock !== 'function') {
      return Promise.resolve();
    }
    return orientation.lock('landscape');
  }

  private placePauseDialog(): void {
    const dialog = this.pauseDialog()?.nativeElement;
    const screen = this.screenWell()?.nativeElement;
    const view = this.document.defaultView;
    if (!dialog?.open || !screen || !view) {
      return;
    }
    const rect = screen.getBoundingClientRect();
    const style = view.getComputedStyle(screen);
    dialog.style.position = 'fixed';
    dialog.style.inset = 'auto';
    dialog.style.left = `${String(rect.left)}px`;
    dialog.style.top = `${String(rect.top)}px`;
    dialog.style.width = `${String(rect.width)}px`;
    dialog.style.height = `${String(rect.height)}px`;
    dialog.style.borderRadius = style.borderRadius;
    dialog.style.setProperty('corner-shape', style.getPropertyValue('corner-shape'));
  }

  private syncLayout(): void {
    const view = this.document.defaultView;
    if (!view) {
      return;
    }
    const next = resolveLayout(view.innerWidth, view.innerHeight);
    const previous = this.layout();
    this.layout.set(next);
    this.writeDataset('layout', next);
    this.writeDataset('theme', this.theme());
    this.writeDataset('phase', this.run.playing() ? 'play' : 'idle');
    this.writeDataset('minigame', this.run.minigame());
    if (previous !== next && (this.run.playing() || this.run.paused())) {
      this.run.dispatch({ type: 'layoutChange' });
    }
  }
}
