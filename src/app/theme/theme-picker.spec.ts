import { TestBed } from '@angular/core/testing';
import { ThemePicker } from './theme-picker';
import { ThemeStore } from './theme-store';

async function setup(variant: 'cabinet' | 'pause') {
  localStorage.clear();
  const fixture = TestBed.createComponent(ThemePicker);
  fixture.componentRef.setInput('variant', variant);
  fixture.detectChanges();
  await fixture.whenStable();
  const root = fixture.nativeElement as HTMLElement;
  const radios = [...root.querySelectorAll<HTMLInputElement>('input[type="radio"]')];
  return { fixture, root, radios, store: TestBed.inject(ThemeStore) };
}

function keyOn(target: Element | undefined, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  target?.dispatchEvent(event);
  return event;
}

describe('ThemePicker', () => {
  afterEach(() => {
    localStorage.clear();
  });

  it('checks the current theme and switches when a theme is chosen', async () => {
    const { fixture, radios, store } = await setup('pause');
    expect(radios.map((radio) => radio.value)).toEqual(['cherry', 'lagoon', 'bubble']);
    expect(radios[0]?.checked).toBe(true);
    radios[2]?.click();
    fixture.detectChanges();
    expect(store.theme()).toBe('bubble');
    expect(radios[2]?.checked).toBe(true);
  });

  it('arrow keys move focus without selecting, Enter selects', async () => {
    const { radios, store } = await setup('cabinet');
    radios[0]?.focus();

    const right = keyOn(radios[0], 'ArrowRight');
    expect(right.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(radios[1]);

    keyOn(radios[1], 'ArrowDown');
    keyOn(radios[2], 'ArrowRight');
    expect(document.activeElement).toBe(radios[2]);

    keyOn(radios[2], 'ArrowLeft');
    keyOn(radios[1], 'ArrowUp');
    keyOn(radios[0], 'ArrowLeft');
    expect(document.activeElement).toBe(radios[0]);
    expect(store.theme()).toBe('cherry');

    keyOn(radios[0], 'ArrowRight');
    const enter = keyOn(radios[1], 'Enter');
    expect(enter.defaultPrevented).toBe(true);
    expect(store.theme()).toBe('lagoon');
  });
});
