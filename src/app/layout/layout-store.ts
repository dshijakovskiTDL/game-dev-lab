import { DOCUMENT } from '@angular/common';
import { inject, Injectable, signal } from '@angular/core';
import { RunStore } from '../run/run-store';
import { resolveLayout, type LayoutKind } from './layout';

@Injectable({ providedIn: 'root' })
export class LayoutStore {
  private readonly document = inject(DOCUMENT);
  private readonly run = inject(RunStore);
  readonly layout = signal<LayoutKind>('cabinet');

  sync(): void {
    const view = this.document.defaultView;
    if (!view) {
      return;
    }
    const next = resolveLayout(view.innerWidth, view.innerHeight);
    const previous = this.layout();
    this.layout.set(next);
    this.document.documentElement.setAttribute('data-layout', next);
    if (previous !== next && (this.run.playing() || this.run.paused())) {
      this.run.dispatch({ type: 'layoutChange' });
    }
  }

  start(): () => void {
    this.sync();
    const view = this.document.defaultView;
    if (!view) {
      return () => undefined;
    }
    const onResize = (): void => {
      this.sync();
    };
    view.addEventListener('resize', onResize);
    return () => {
      view.removeEventListener('resize', onResize);
    };
  }
}
