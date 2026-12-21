import { DOCUMENT } from '@angular/common';
import { inject, Injectable, isDevMode, signal } from '@angular/core';
import { CabinetFocus } from '../focus/cabinet-focus';
import { LayoutStore } from '../layout/layout-store';
import type { LevelNumber } from './run';
import { RunStore } from './run-store';

@Injectable({ providedIn: 'root' })
export class PlayerCommands {
  private readonly document = inject(DOCUMENT);
  private readonly run = inject(RunStore);
  private readonly layout = inject(LayoutStore).layout;
  private readonly cabinetFocus = inject(CabinetFocus);

  readonly devMode = isDevMode();
  readonly devStartLevel = signal<LevelNumber>(1);
  private startTapWentFullscreen = false;

  confirm(): void {
    const phase = this.run.phase();
    if (phase === 'start' && !this.startTapWentFullscreen && this.enterFullscreen()) {
      this.startTapWentFullscreen = true;
      return;
    }
    this.run.dispatch({
      type: 'confirm',
      level: phase === 'start' && this.devMode ? this.devStartLevel() : undefined,
    });
  }

  pause(): void {
    this.run.dispatch({ type: 'pause' });
  }

  resume(focusScreen = true): void {
    this.cabinetFocus.prepareResume(focusScreen);
    this.run.dispatch({ type: 'continue' });
  }

  restart(): void {
    this.run.dispatch({ type: 'restart' });
  }

  startOver(): void {
    this.run.dispatch({ type: 'startOver' });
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

  readDevLevelParam(): void {
    if (!this.devMode) {
      return;
    }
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

  enterFullscreen(): boolean {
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
    const view = this.document.defaultView;
    return typeof view?.matchMedia === 'function' && view.matchMedia('(pointer: coarse)').matches;
  }

  private lockLandscape(): Promise<void> {
    const orientation = this.document.defaultView?.screen.orientation;
    if (typeof orientation?.lock !== 'function') {
      return Promise.resolve();
    }
    return orientation.lock('landscape');
  }
}
