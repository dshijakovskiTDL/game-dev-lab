import { computed, signal, type Signal } from '@angular/core';
import type { LayoutKind } from '../layout/layout';
import type { RunPhase } from '../run/run';

export interface CabinetFocusDeps {
  document: Document;
  layout: Signal<LayoutKind>;
  phase: Signal<RunPhase>;
  screen: () => HTMLElement | undefined;
  heading: () => HTMLElement | undefined;
}

export class CabinetFocus {
  private readonly screenFocused = signal(false);
  private lastPhase: RunPhase;
  private skipScreenFocusOnResume = false;

  readonly standby = computed(
    () => this.deps.layout() === 'cabinet' && this.deps.phase() === 'play' && !this.screenFocused(),
  );

  constructor(private readonly deps: CabinetFocusDeps) {
    this.lastPhase = deps.phase();
  }

  acceptsKeys(): boolean {
    if (this.deps.layout() !== 'cabinet' || this.deps.phase() === 'pause') {
      return true;
    }
    return this.screenHasFocus();
  }

  focusInitial(): void {
    if (this.deps.layout() === 'cabinet') {
      this.deps.screen()?.focus();
    } else {
      this.deps.heading()?.focus();
    }
  }

  onScreenFocusIn(): void {
    this.screenFocused.set(true);
  }

  onScreenFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.deps.screen()?.contains(next)) {
      return;
    }
    this.screenFocused.set(false);
  }

  prepareResume(focusScreen: boolean): void {
    if (!focusScreen) {
      this.skipScreenFocusOnResume = true;
      return;
    }
    if (this.deps.layout() === 'cabinet') {
      this.deps.screen()?.focus();
    }
  }

  onPhaseChange(phase: RunPhase): void {
    if (phase === this.lastPhase) {
      return;
    }
    const refocusScreen =
      phase === 'play' &&
      ((this.lastPhase === 'pause' && !this.skipScreenFocusOnResume) || this.screenHasFocus());
    this.skipScreenFocusOnResume = false;
    this.lastPhase = phase;
    queueMicrotask(() => {
      if (phase !== 'pause' && phase !== 'play' && phase !== 'cutoffHold') {
        this.deps.heading()?.focus();
      } else if (refocusScreen && this.deps.layout() === 'cabinet') {
        this.deps.screen()?.focus();
      }
    });
  }

  private screenHasFocus(): boolean {
    const active = this.deps.document.activeElement;
    return !!active && !!this.deps.screen()?.contains(active);
  }
}
