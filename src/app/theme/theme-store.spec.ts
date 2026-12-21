import { TestBed } from '@angular/core/testing';
import { DEFAULT_THEME, THEME_STORAGE_KEY, ThemeStore } from './theme-store';

describe('ThemeStore', () => {
  let icon: HTMLLinkElement;

  beforeEach(() => {
    localStorage.clear();
    document.documentElement.removeAttribute('data-theme');
    icon = document.createElement('link');
    icon.rel = 'icon';
    icon.setAttribute('href', 'favicon-cherry.ico');
    document.head.append(icon);
  });

  afterEach(() => {
    icon.remove();
    localStorage.clear();
    vi.restoreAllMocks();
  });

  it('starts on Cherry with the Cherry favicon when nothing is saved', () => {
    const store = TestBed.inject(ThemeStore);
    expect(store.theme()).toBe(DEFAULT_THEME);
    expect(document.documentElement.dataset['theme']).toBe('cherry');
    expect(icon.getAttribute('href')).toBe('favicon-cherry.ico');
  });

  it('shows the theme, swaps the favicon, and saves the choice', () => {
    const store = TestBed.inject(ThemeStore);
    store.set('lagoon');
    expect(store.theme()).toBe('lagoon');
    expect(document.documentElement.dataset['theme']).toBe('lagoon');
    expect(icon.getAttribute('href')).toBe('favicon-lagoon.ico');
    expect(localStorage.getItem(THEME_STORAGE_KEY)).toBe('lagoon');
  });

  it('opens on the saved theme on the next visit', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'bubble');
    const store = TestBed.inject(ThemeStore);
    expect(store.theme()).toBe('bubble');
    expect(document.documentElement.dataset['theme']).toBe('bubble');
    expect(icon.getAttribute('href')).toBe('favicon-bubble.ico');
  });

  it('ignores a saved value that is not a theme', () => {
    localStorage.setItem(THEME_STORAGE_KEY, 'neon');
    expect(TestBed.inject(ThemeStore).theme()).toBe(DEFAULT_THEME);
  });

  it('still switches the theme when site data is blocked', () => {
    vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new DOMException('blocked', 'SecurityError');
    });
    const store = TestBed.inject(ThemeStore);
    expect(store.theme()).toBe(DEFAULT_THEME);
    store.set('bubble');
    expect(store.theme()).toBe('bubble');
    expect(document.documentElement.dataset['theme']).toBe('bubble');
  });

  it('follows a theme chosen in another tab', () => {
    const store = TestBed.inject(ThemeStore);
    window.dispatchEvent(
      new StorageEvent('storage', { key: THEME_STORAGE_KEY, newValue: 'lagoon' }),
    );
    expect(store.theme()).toBe('lagoon');
    expect(document.documentElement.dataset['theme']).toBe('lagoon');
  });

  it('crossfades through a view transition unless motion is reduced', () => {
    const startViewTransition = vi.fn((update: () => void) => {
      update();
      return { ready: Promise.resolve() } as ViewTransition;
    });
    Object.defineProperty(document, 'startViewTransition', {
      configurable: true,
      value: startViewTransition,
    });
    const matches = { value: true };
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (query: string) => ({ matches: matches.value, media: query }),
    });
    const store = TestBed.inject(ThemeStore);

    store.set('bubble');
    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(store.theme()).toBe('bubble');

    matches.value = false;
    store.set('lagoon');
    expect(startViewTransition).toHaveBeenCalledTimes(1);
    expect(store.theme()).toBe('lagoon');

    Reflect.deleteProperty(document, 'startViewTransition');
    Reflect.deleteProperty(window, 'matchMedia');
  });
});
