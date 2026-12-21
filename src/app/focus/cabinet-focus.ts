import { DOCUMENT } from '@angular/common';
import { computed, inject, Injectable, signal } from '@angular/core';
import { LayoutStore } from '../layout/layout-store';
import type { RunPhase } from '../run/run';
import { RunStore } from '../run/run-store';

@Injectable({ providedIn: 'root' })
export class CabinetFocus {
  private readonly document = inject(DOCUMENT);
  private readonly layout = inject(LayoutStore).layout;
  private readonly phase = inject(RunStore).phase;
  private screenGetter: () => HTMLElement | undefined = () => undefined;
  private headingGetter: () => HTMLElement | undefined = () => undefined;
  private readonly screenFocused = signal(false);
  private lastPhase: RunPhase = this.phase();
  private skipScreenFocusOnResume = false;

  readonly standby = computed(
    () => this.layout() === 'cabinet' && this.phase() === 'play' && !this.screenFocused(),
  );

  registerScreen(getter: () => HTMLElement | undefined): void {
    this.screenGetter = getter;
  }

  registerHeading(getter: () => HTMLElement | undefined): void {
    this.headingGetter = getter;
  }

  acceptsKeys(): boolean {
    if (this.layout() !== 'cabinet' || this.phase() === 'pause') {
      return true;
    }
    return this.screenHasFocus();
  }

  focusInitial(): void {
    if (this.layout() === 'cabinet') {
      this.screenGetter()?.focus();
    } else {
      this.headingGetter()?.focus();
    }
  }

  onScreenFocusIn(): void {
    this.screenFocused.set(true);
  }

  onScreenFocusOut(event: FocusEvent): void {
    const next = event.relatedTarget;
    if (next instanceof Node && this.screenGetter()?.contains(next)) {
      return;
    }
    this.screenFocused.set(false);
  }

  prepareResume(focusScreen: boolean): void {
    if (!focusScreen) {
      this.skipScreenFocusOnResume = true;
      return;
    }
    if (this.layout() === 'cabinet') {
      this.screenGetter()?.focus();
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
        this.headingGetter()?.focus();
      } else if (refocusScreen && this.layout() === 'cabinet') {
        this.screenGetter()?.focus();
      }
    });
  }

  private screenHasFocus(): boolean {
    const active = this.document.activeElement;
    return !!active && !!this.screenGetter()?.contains(active);
  }
}
