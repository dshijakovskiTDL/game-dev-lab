import { TestBed, type ComponentFixture } from '@angular/core/testing';
import { CLIPBOARD_MESSAGE, COPY_SUCCESS } from '../copy/copy';
import type { LayoutKind } from '../layout/layout';
import type { Theme } from '../theme/theme';
import { PauseMenu } from './pause-menu';

async function setup(options: { open?: boolean; layout?: LayoutKind; theme?: Theme } = {}) {
  await TestBed.configureTestingModule({ imports: [PauseMenu] }).compileComponents();
  const fixture: ComponentFixture<PauseMenu> = TestBed.createComponent(PauseMenu);
  fixture.componentRef.setInput('open', options.open ?? true);
  fixture.componentRef.setInput('layout', options.layout ?? 'cabinet');
  fixture.componentRef.setInput('theme', options.theme ?? 'cherry');
  await settle(fixture);
  return { fixture, root: fixture.nativeElement as HTMLElement };
}

async function settle(fixture: ComponentFixture<PauseMenu>): Promise<void> {
  fixture.detectChanges();
  await fixture.whenStable();
  fixture.detectChanges();
}

function press(key: string): void {
  document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

function keyOn(target: Element | null | undefined, key: string): KeyboardEvent {
  const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
  target?.dispatchEvent(event);
  return event;
}

function optionButtons(root: HTMLElement): HTMLButtonElement[] {
  return [...root.querySelectorAll<HTMLButtonElement>('dialog ul button')];
}

function optionNamed(root: HTMLElement, label: string): HTMLButtonElement {
  const button = optionButtons(root).find((b) => b.textContent.trim() === label);
  if (!button) {
    throw new Error(`${label} missing`);
  }
  return button;
}

function swatches(root: HTMLElement): HTMLInputElement[] {
  return [...root.querySelectorAll<HTMLInputElement>('dialog fieldset input[type="radio"]')];
}

describe('PauseMenu', () => {
  it('opens its dialog and focuses Continue when open becomes true', async () => {
    const { root } = await setup();
    expect(root.querySelector('dialog')?.open).toBe(true);
    expect(document.activeElement).toBe(optionNamed(root, 'Continue'));
  });

  it('shows the four options with only Continue in the tab order at first', async () => {
    const { root } = await setup();
    expect(optionButtons(root).map((b) => b.textContent.trim())).toEqual([
      'Continue',
      'Restart',
      'Start Over',
      'Give Daniel an A',
    ]);
    expect(optionButtons(root).map((b) => b.tabIndex)).toEqual([0, -1, -1, -1]);
  });

  it('moves through options with ArrowDown and ArrowUp without wrapping', async () => {
    const { fixture, root } = await setup();
    const buttons = optionButtons(root);

    press('ArrowUp');
    fixture.detectChanges();
    expect(document.activeElement).toBe(buttons[0]);

    press('ArrowDown');
    fixture.detectChanges();
    expect(document.activeElement).toBe(buttons[1]);
    expect(buttons.map((b) => b.tabIndex)).toEqual([-1, 0, -1, -1]);

    press('ArrowDown');
    fixture.detectChanges();
    expect(document.activeElement).toBe(buttons[2]);

    press('ArrowDown');
    fixture.detectChanges();
    expect(document.activeElement).toBe(buttons[3]);

    press('ArrowDown');
    fixture.detectChanges();
    expect(document.activeElement).toBe(buttons[3]);

    press('ArrowUp');
    fixture.detectChanges();
    expect(document.activeElement).toBe(buttons[2]);
  });

  it('emits continued, restarted and startedOver from their options', async () => {
    const { fixture, root } = await setup();
    const continued = vi.fn();
    const restarted = vi.fn();
    const startedOver = vi.fn();
    fixture.componentInstance.continued.subscribe(continued);
    fixture.componentInstance.restarted.subscribe(restarted);
    fixture.componentInstance.startedOver.subscribe(startedOver);

    optionNamed(root, 'Continue').click();
    optionNamed(root, 'Restart').click();
    optionNamed(root, 'Start Over').click();

    expect(continued).toHaveBeenCalledTimes(1);
    expect(restarted).toHaveBeenCalledTimes(1);
    expect(startedOver).toHaveBeenCalledTimes(1);
  });

  it('Give Daniel an A copies the settled message and shows the confirmation card', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const { fixture, root } = await setup();
    optionNamed(root, 'Give Daniel an A').click();
    await settle(fixture);
    expect(writeText).toHaveBeenCalledWith(CLIPBOARD_MESSAGE);
    expect(root.textContent).toContain('Copied');
    expect(root.textContent).toContain(COPY_SUCCESS);
    expect(document.documentElement.hasAttribute('data-confirm-open')).toBe(true);
  });

  it('drops the confirmation card once the menu closes', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const { fixture, root } = await setup();
    optionNamed(root, 'Give Daniel an A').click();
    await settle(fixture);
    fixture.componentRef.setInput('open', false);
    await settle(fixture);
    expect(root.querySelector('dialog')?.open).toBe(false);
    expect(document.documentElement.hasAttribute('data-confirm-open')).toBe(false);

    fixture.componentRef.setInput('open', true);
    await settle(fixture);
    expect(root.textContent).toContain('Paused');
    expect(root.textContent).not.toContain('Copied');
  });

  it('on a small screen the swatches emit themeChange when chosen', async () => {
    const { fixture, root } = await setup({ layout: 'small' });
    const themeChange = vi.fn();
    fixture.componentInstance.themeChange.subscribe(themeChange);
    const picker = root.querySelector('dialog fieldset');
    expect(picker?.textContent).toContain('Theme');
    swatches(root)
      .find((input) => input.value === 'lagoon')
      ?.click();
    expect(themeChange).toHaveBeenCalledWith('lagoon');
  });

  it('arrow keys move focus across swatches without selecting, Enter selects', async () => {
    const { fixture, root } = await setup({ layout: 'small' });
    const themeChange = vi.fn();
    fixture.componentInstance.themeChange.subscribe(themeChange);
    const radios = swatches(root);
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
    expect(themeChange).not.toHaveBeenCalled();

    keyOn(radios[0], 'ArrowRight');
    const enter = keyOn(radios[1], 'Enter');
    expect(enter.defaultPrevented).toBe(true);
    expect(themeChange).toHaveBeenCalledTimes(1);
    expect(themeChange).toHaveBeenCalledWith('bubble');
  });

  it('in the cabinet it shows no swatches, leaving theme to the cabinet switcher', async () => {
    const { root } = await setup({ layout: 'cabinet' });
    expect(root.querySelector('dialog fieldset')).toBeNull();
  });

  it('a close the player causes emits continued', async () => {
    const { fixture, root } = await setup();
    const continued = vi.fn();
    fixture.componentInstance.continued.subscribe(continued);
    root.querySelector('dialog')?.dispatchEvent(new Event('close'));
    expect(continued).toHaveBeenCalledTimes(1);
  });

  it('a close the menu causes itself does not emit continued', async () => {
    const { fixture, root } = await setup();
    const continued = vi.fn();
    fixture.componentInstance.continued.subscribe(continued);
    fixture.componentRef.setInput('open', false);
    await settle(fixture);
    root.querySelector('dialog')?.dispatchEvent(new Event('close'));
    expect(continued).not.toHaveBeenCalled();
  });
});
