import { DOCUMENT } from '@angular/common';
import { ApplicationRef, inject, Injectable, signal } from '@angular/core';
import { isTheme, type Theme } from './theme';

/** Also read by the inline boot script in `index.html`; keep the two in step. */
export const THEME_STORAGE_KEY = 'gamedevlab-theme';
export const DEFAULT_THEME: Theme = 'cherry';

export function faviconFor(theme: Theme): string {
  return `favicon-${theme}.ico`;
}

/** The cabinet theme: what is shown, the favicon, and the player's saved choice. */
@Injectable({ providedIn: 'root' })
export class ThemeStore {
  private readonly document = inject(DOCUMENT);
  private readonly appRef = inject(ApplicationRef);
  private readonly current = signal<Theme>(this.readSaved() ?? DEFAULT_THEME);
  readonly theme = this.current.asReadonly();

  constructor() {
    this.apply(this.current());
    this.document.defaultView?.addEventListener('storage', (event) => {
      if (event.key === THEME_STORAGE_KEY && event.newValue && isTheme(event.newValue)) {
        this.show(event.newValue);
      }
    });
  }

  /** Switches to `theme` and remembers it for the next visit. */
  set(theme: Theme): void {
    this.save(theme);
    this.show(theme);
  }

  private show(theme: Theme): void {
    if (theme === this.current() || !this.crossfadeAllowed()) {
      this.apply(theme);
      return;
    }
    const transition = this.document.startViewTransition(() => {
      this.apply(theme);
      this.appRef.tick();
    });
    transition.ready.catch(() => {
      // A rapid second theme click skips this transition and rejects `ready`; nothing to do.
    });
  }

  private apply(theme: Theme): void {
    this.current.set(theme);
    const root = this.document.documentElement;
    root.setAttribute('data-theme', theme);
    const icon = this.document.querySelector('link[rel="icon"]');
    icon?.setAttribute('href', faviconFor(theme));
    icon?.setAttribute('type', 'image/x-icon');
  }

  private crossfadeAllowed(): boolean {
    const view = this.document.defaultView;
    return (
      typeof this.document.startViewTransition === 'function' &&
      typeof view?.matchMedia === 'function' &&
      view.matchMedia('(prefers-reduced-motion: no-preference)').matches
    );
  }

  private readSaved(): Theme | null {
    try {
      const saved = this.document.defaultView?.localStorage.getItem(THEME_STORAGE_KEY);
      return saved && isTheme(saved) ? saved : null;
    } catch {
      return null;
    }
  }

  private save(theme: Theme): void {
    try {
      this.document.defaultView?.localStorage.setItem(THEME_STORAGE_KEY, theme);
    } catch {
      // Site data is blocked; the theme still applies for this visit.
    }
  }
}
