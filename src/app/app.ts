import { DOCUMENT, NgOptimizedImage } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  signal,
  viewChild,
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
  START_HOOK,
  START_TITLE,
} from './copy/copy';
import { mapKey, swipeDirection, type Direction } from './input/input';
import { resolveLayout, type LayoutKind } from './layout/layout';
import { PlaceholderMinigame } from './minigame/placeholder-minigame';
import { scanlineOffset } from './minigame/snake/snake';
import { SnakeMinigame, type SnakeGrid } from './minigame/snake/snake-minigame';
import { RunStore } from './run/run-store';

type Theme = 'cherry' | 'bubble' | 'lagoon';

const FAVICON_BY_THEME: Record<Theme, string> = {
  cherry: 'favicon-cherry.ico',
  bubble: 'favicon-bubble.ico',
  lagoon: 'favicon-lagoon.ico',
};

@Component({
  imports: [NgOptimizedImage, PlaceholderMinigame, SnakeMinigame],
  selector: 'app-root',
  templateUrl: './app.html',
  styleUrl: './app.css',
  host: {
    '(document:keydown)': 'onKey($event)',
    '(document:keyup)': 'onKeyUp($event)',
    '(document:pointerup)': 'onTap()',
  },
})
export class App {
  private readonly document = inject(DOCUMENT);
  readonly run = inject(RunStore);
  readonly layout = signal<LayoutKind>('cabinet');
  readonly theme = signal<Theme>('cherry');
  readonly stickDir = signal<string | null>(null);
  readonly confirmOpen = signal(false);
  readonly confirmFailed = signal(false);
  readonly driftOn = signal(true);
  readonly faceDown = signal<'A' | 'B' | null>(null);
  readonly snakeFeast = signal(false);
  private readonly snakeScan = signal<{ period: number; offset: number } | null>(null);
  readonly scanPeriod = computed(() => {
    const scan = this.snakeScan();
    return scan && this.snakeOnScreen() ? `${String(scan.period)}px` : null;
  });
  readonly scanOffset = computed(() => {
    const scan = this.snakeScan();
    return scan && this.snakeOnScreen() ? `${String(scan.offset)}px` : null;
  });
  readonly startTitle = START_TITLE;
  readonly startHook = START_HOOK;
  readonly cutoffHeading = CUTOFF_HEADING;
  readonly passedHeading = PASSED_HEADING;
  readonly clipboardMessage = CLIPBOARD_MESSAGE;
  readonly copySuccess = COPY_SUCCESS;
  readonly copyFail = COPY_FAIL;

  private readonly pauseDialog = viewChild<ElementRef<HTMLDialogElement>>('pauseDialog');
  private readonly screenWell = viewChild<ElementRef<HTMLElement>>('screenWell');
  private readonly snakeGame = viewChild<SnakeMinigame>('snakeGame');
  private readonly playfield = viewChild<ElementRef<HTMLElement>>('playfield');
  private readonly heading = viewChild<ElementRef<HTMLElement>>('screenHeading');
  private readonly continueButton = viewChild<ElementRef<HTMLButtonElement>>('continueButton');
  private readonly confirmButton = viewChild<ElementRef<HTMLButtonElement>>('confirmButton');
  private readonly restartButton = viewChild<ElementRef<HTMLButtonElement>>('restartButton');
  private lastPhase = this.run.phase();
  private lastConfirmOpen = false;
  private startTapWentFullscreen = false;
  private padPointerId: number | null = null;
  private padOrigin: { x: number; y: number } | null = null;
  private padPressedDir: Direction | null = null;
  private padSwiped = false;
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
      this.syncLayout();
      this.document.documentElement.removeAttribute('data-boot');
      this.document.defaultView?.addEventListener('resize', () => {
        this.syncLayout();
        this.placePauseDialog();
      });
      const reduce = this.document.defaultView?.matchMedia(
        '(prefers-reduced-motion: reduce)',
      ).matches;
      this.driftOn.set(!reduce);
      const tick = this.document.defaultView?.setInterval(() => {
        const phase = this.run.phase();
        const remaining = this.run.state().remainingMs;
        if (phase === 'intro' || phase === 'complete' || (phase === 'play' && remaining > 0)) {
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
          if (typeof dialog.showModal === 'function') {
            dialog.showModal();
          } else {
            dialog.setAttribute('open', '');
          }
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
            queueMicrotask(() => this.continueButton()?.nativeElement.focus());
          }
        }
      }
      this.lastConfirmOpen = this.confirmOpen();
      if (phase !== this.lastPhase) {
        this.lastPhase = phase;
        queueMicrotask(() => {
          if (phase === 'loss') {
            this.restartButton()?.nativeElement.focus();
          } else if (phase !== 'pause' && phase !== 'play') {
            this.heading()?.nativeElement.focus();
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
    this.run.dispatch({ type: 'start' });
  }

  pause(): void {
    this.run.dispatch({ type: 'pause' });
  }

  resume(): void {
    this.confirmOpen.set(false);
    this.run.dispatch({ type: 'continue' });
  }

  onPlaySwitch(): void {
    if (this.run.paused()) {
      this.resume();
      return;
    }
    if (this.run.phase() === 'start') {
      this.confirm();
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
    this.theme.set(theme);
    this.writeDataset('theme', theme);
    this.syncFavicon(theme);
  }

  toggleDrift(): void {
    this.driftOn.update((on) => !on);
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
    this.document.defaultView?.clearTimeout(this.idleTimer);
    const timer = this.document.defaultView?.setTimeout(() => {
      this.clearPad();
    }, 180);
    this.idleTimer = timer ?? 0;
  }

  onPadPointerDown(event: PointerEvent): void {
    if (!this.run.playing()) {
      return;
    }
    this.padPointerId = event.pointerId;
    this.padOrigin = { x: event.clientX, y: event.clientY };
    this.padSwiped = false;
    const button =
      event.target instanceof HTMLElement ? event.target.closest<HTMLElement>('[data-dir]') : null;
    const rawDir = button?.dataset['dir'];
    this.padPressedDir =
      rawDir === 'up' || rawDir === 'down' || rawDir === 'left' || rawDir === 'right'
        ? rawDir
        : null;
    const target = event.currentTarget;
    if (target instanceof HTMLElement && typeof target.setPointerCapture === 'function') {
      target.setPointerCapture(event.pointerId);
    }
  }

  onPadPointerMove(event: PointerEvent): void {
    if (this.padPointerId !== event.pointerId || !this.padOrigin || !this.run.playing()) {
      return;
    }
    const dir = swipeDirection(
      event.clientX - this.padOrigin.x,
      event.clientY - this.padOrigin.y,
      18,
    );
    if (!dir) {
      return;
    }
    const firstSwipe = !this.padSwiped;
    this.padSwiped = true;
    this.padOrigin = { x: event.clientX, y: event.clientY };
    if (firstSwipe || dir !== this.stickDir()) {
      this.onPad(dir);
    }
  }

  onPadPointerEnd(event: PointerEvent): void {
    if (this.padPointerId !== event.pointerId) {
      return;
    }
    const tappedDir =
      event.type === 'pointerup' && !this.padSwiped && this.run.playing()
        ? this.padPressedDir
        : null;
    this.padPointerId = null;
    this.padOrigin = null;
    this.padPressedDir = null;
    this.padSwiped = false;
    if (tappedDir) {
      this.onPad(tappedDir);
      this.document.defaultView?.clearTimeout(this.idleTimer);
      const timer = this.document.defaultView?.setTimeout(() => {
        this.clearPad();
      }, 120);
      this.idleTimer = timer ?? 0;
    } else {
      this.clearPad();
    }
  }

  onMinigameProgress(value: number): void {
    this.run.dispatch({ type: 'progress', value });
  }

  onSnakeGrid(grid: SnakeGrid): void {
    const screen = this.screenWell()?.nativeElement;
    const field = this.playfield()?.nativeElement;
    if (!screen || !field) {
      return;
    }
    const fieldTop = field.getBoundingClientRect().top;
    const screenTop = screen.getBoundingClientRect().top + screen.clientTop;
    this.snakeScan.set({
      period: grid.period,
      offset: scanlineOffset(fieldTop - screenTop + grid.top, grid.line, grid.period),
    });
  }

  onMinigameWon(): void {
    this.snakeFeast.set(false);
    this.run.dispatch({ type: 'goal' });
  }

  onMinigameLost(lossLine: string): void {
    this.snakeFeast.set(false);
    this.run.dispatch({ type: 'lost' }, { lossLine });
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

  onKey(event: KeyboardEvent): void {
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

  onTap(): void {
    this.enterFullscreen();
  }

  private enterFullscreen(): boolean {
    const root = this.document.documentElement;
    if (
      this.layout() !== 'small' ||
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
