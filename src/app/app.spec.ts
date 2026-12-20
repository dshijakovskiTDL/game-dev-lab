import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { CLIPBOARD_MESSAGE, COPY_SUCCESS, SNAKE_LOSS, STANDBY_LINE } from './copy/copy';
import { CUTOFF_HOLD_MS, INTRO_MS } from './run/run';
import { RunStore } from './run/run-store';

async function setup() {
  await TestBed.configureTestingModule({
    imports: [App],
  }).compileComponents();
  const fixture = TestBed.createComponent(App);
  fixture.detectChanges();
  await fixture.whenStable();
  return { fixture, run: TestBed.inject(RunStore), root: fixture.nativeElement as HTMLElement };
}

function text(root: HTMLElement): string {
  return root.textContent;
}

function screen(root: HTMLElement): HTMLElement {
  const well = root.querySelector<HTMLElement>('.screen');
  if (!well) {
    throw new Error('screen missing');
  }
  return well;
}

function press(key: string): void {
  document.activeElement?.dispatchEvent(new KeyboardEvent('keydown', { key, bubbles: true }));
}

describe('screen wiring', () => {
  it('opens on the start screen', async () => {
    const { root } = await setup();
    expect(text(root)).toContain('GameDevLab');
    expect(text(root)).toContain("Daniel couldn't decide on a game");
  });

  it('Start opens the Junior level intro', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'start' });
    fixture.detectChanges();
    expect(run.phase()).toBe('intro');
    expect(text(root)).toContain('Snake');
    expect(text(root)).toContain('Eat 5 apples to survive');
  });

  it('waits out the level intro countdown even when Start is pressed', async () => {
    const { fixture, run } = await setup();
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'start' });
    fixture.detectChanges();
    expect(run.phase()).toBe('intro');
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    fixture.detectChanges();
    expect(run.phase()).toBe('play');
  });

  it('opens the pause menu from play and focuses Continue', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'pause' });
    fixture.detectChanges();
    await fixture.whenStable();
    const dialog = root.querySelector('dialog');
    expect(dialog?.open).toBe(true);
    expect(text(root)).toContain('Continue');
    expect(text(root)).toContain('Give Daniel an A');
    expect(document.activeElement?.textContent).toContain('Continue');
  });

  it('moves through pause menu options with ArrowDown and ArrowUp without wrapping', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'pause' });
    fixture.detectChanges();
    await fixture.whenStable();

    const buttons = [...root.querySelectorAll<HTMLButtonElement>('dialog ul button')];
    expect(buttons.map((b) => b.tabIndex)).toEqual([0, -1, -1, -1]);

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

  it('shows the loss screen with the heading focused and Restart prompt', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'lost' }, { lossLine: SNAKE_LOSS });
    fixture.detectChanges();
    expect(text(root)).toContain(SNAKE_LOSS);
    expect(text(root)).toContain('Restart');
    expect(document.activeElement?.textContent).toContain(SNAKE_LOSS);
  });

  it('waits on the level-complete screen until the player continues to the next intro', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    fixture.detectChanges();
    expect(text(root)).toContain('Snake complete!');
    run.dispatch({ type: 'tick', ms: 5000 });
    fixture.detectChanges();
    expect(run.phase()).toBe('complete');
    run.dispatch({ type: 'start' });
    fixture.detectChanges();
    expect(run.phase()).toBe('intro');
    expect(run.level()).toBe(2);
  });

  it('Start over on the passed screen returns to the start screen', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'attempt', accuracy: 100 });
    run.dispatch({ type: 'start' });
    fixture.detectChanges();
    expect(text(root)).toContain("That's all folks! GameDevLab out.");
    run.dispatch({ type: 'startOver' });
    fixture.detectChanges();
    expect(run.phase()).toBe('start');
  });

  it('leaves the cutoff screen with no way out', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    for (let i = 0; i < 5; i += 1) {
      run.dispatch({ type: 'attempt', accuracy: 40 });
    }
    run.dispatch({ type: 'tick', ms: CUTOFF_HOLD_MS });
    fixture.detectChanges();
    expect(text(root)).toContain("Alright, that's enough distractions for today,");
    expect(root.querySelector('.story')?.textContent).not.toContain('Start Over');
    expect(root.querySelector('.story-prompts')).toBeNull();
    run.dispatch({ type: 'startOver' });
    expect(run.phase()).toBe('cutoff');
  });

  it('Give Daniel an A copies the settled message and shows the confirmation card', async () => {
    const writeText = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(navigator, 'clipboard', {
      configurable: true,
      value: { writeText },
    });
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'pause' });
    fixture.detectChanges();
    await fixture.componentInstance.giveA();
    fixture.detectChanges();
    expect(writeText).toHaveBeenCalledWith(CLIPBOARD_MESSAGE);
    expect(text(root)).toContain('Copied');
    expect(text(root)).toContain(COPY_SUCCESS);
    expect(document.documentElement.hasAttribute('data-confirm-open')).toBe(true);
  });

  it('the pause menu on a small screen switches the theme', async () => {
    const { fixture, run, root } = await setup();
    fixture.componentInstance.layout.set('small');
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'pause' });
    fixture.detectChanges();
    const picker = root.querySelector('dialog fieldset');
    expect(picker?.textContent).toContain('Theme');
    const lagoon = picker?.querySelector<HTMLInputElement>('input[value="lagoon"]');
    lagoon?.click();
    fixture.detectChanges();
    expect(document.documentElement.dataset['theme']).toBe('lagoon');
    expect(lagoon?.checked).toBe(true);
  });

  function keyOn(target: Element | null | undefined, key: string): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target?.dispatchEvent(event);
    return event;
  }

  it('arrow keys move focus across theme swatches without selecting, Enter selects', async () => {
    const { fixture, run, root } = await setup();
    fixture.componentInstance.layout.set('small');
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'pause' });
    fixture.detectChanges();
    const radios = [
      ...root.querySelectorAll<HTMLInputElement>('dialog fieldset input[type="radio"]'),
    ];
    radios[0]?.focus();

    const right = keyOn(radios[0], 'ArrowRight');
    fixture.detectChanges();
    expect(right.defaultPrevented).toBe(true);
    expect(document.activeElement).toBe(radios[1]);
    expect(fixture.componentInstance.theme()).toBe('cherry');

    keyOn(radios[1], 'ArrowDown');
    keyOn(radios[2], 'ArrowRight');
    expect(document.activeElement).toBe(radios[2]);

    keyOn(radios[2], 'ArrowLeft');
    keyOn(radios[1], 'ArrowUp');
    keyOn(radios[0], 'ArrowLeft');
    expect(document.activeElement).toBe(radios[0]);
    expect(fixture.componentInstance.theme()).toBe('cherry');

    keyOn(radios[0], 'ArrowRight');
    const enter = keyOn(radios[1], 'Enter');
    fixture.detectChanges();
    expect(enter.defaultPrevented).toBe(true);
    expect(fixture.componentInstance.theme()).toBe('bubble');
    expect(radios[1]?.checked).toBe(true);
  });

  it('arrow keys on the cabinet theme switcher move focus without selecting', async () => {
    const { fixture, root } = await setup();
    const radios = [...root.querySelectorAll<HTMLInputElement>('.d-themes input[type="radio"]')];
    radios[0]?.focus();
    keyOn(radios[0], 'ArrowRight');
    fixture.detectChanges();
    expect(document.activeElement).toBe(radios[1]);
    expect(fixture.componentInstance.theme()).toBe('cherry');
    keyOn(radios[1], 'Enter');
    fixture.detectChanges();
    expect(fixture.componentInstance.theme()).toBe('bubble');
  });

  it('the pause menu in the cabinet leaves theme to the cabinet switcher', async () => {
    const { fixture, run, root } = await setup();
    fixture.componentInstance.layout.set('cabinet');
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'pause' });
    fixture.detectChanges();
    expect(root.querySelector('dialog fieldset')).toBeNull();
  });

  it('uses the Cherry favicon by default and swaps it with the theme', async () => {
    const link = document.createElement('link');
    link.setAttribute('rel', 'icon');
    link.setAttribute('href', 'favicon-cherry.ico');
    document.head.append(link);
    const { fixture } = await setup();
    expect(document.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe(
      'favicon-cherry.ico',
    );
    fixture.componentInstance.setTheme('bubble');
    fixture.detectChanges();
    expect(document.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe(
      'favicon-bubble.ico',
    );
    fixture.componentInstance.setTheme('lagoon');
    fixture.detectChanges();
    expect(document.querySelector('link[rel="icon"]')?.getAttribute('href')).toBe(
      'favicon-lagoon.ico',
    );
    link.remove();
  });

  const realMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

  function stubPointer(coarse: boolean): void {
    Object.defineProperty(window, 'matchMedia', {
      configurable: true,
      value: (query: string) => ({
        matches: query === '(pointer: coarse)' && coarse,
        media: query,
      }),
    });
  }

  function restoreMatchMedia(): void {
    if (realMatchMedia) {
      Object.defineProperty(window, 'matchMedia', realMatchMedia);
    } else {
      Reflect.deleteProperty(window, 'matchMedia');
    }
  }

  it('the first tap on a small touch screen goes fullscreen before Start', async () => {
    stubPointer(true);
    const requestFullscreen = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(document.documentElement, 'requestFullscreen', {
      configurable: true,
      value: requestFullscreen,
    });
    const { fixture, run } = await setup();
    fixture.componentInstance.layout.set('small');
    fixture.componentInstance.confirm();
    expect(requestFullscreen).toHaveBeenCalledWith({ navigationUI: 'hide' });
    expect(run.phase()).toBe('start');
    fixture.componentInstance.confirm();
    expect(run.phase()).toBe('intro');
    Reflect.deleteProperty(document.documentElement, 'requestFullscreen');
    restoreMatchMedia();
  });

  it('never asks for fullscreen in a small window driven by a mouse', async () => {
    stubPointer(false);
    const requestFullscreen = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(document.documentElement, 'requestFullscreen', {
      configurable: true,
      value: requestFullscreen,
    });
    const { fixture, run } = await setup();
    fixture.componentInstance.layout.set('small');
    fixture.componentInstance.onTap();
    fixture.componentInstance.confirm();
    expect(requestFullscreen).not.toHaveBeenCalled();
    expect(run.phase()).toBe('intro');
    Reflect.deleteProperty(document.documentElement, 'requestFullscreen');
    restoreMatchMedia();
  });

  it('never asks for fullscreen in the cabinet', async () => {
    const requestFullscreen = vi.fn().mockResolvedValue(undefined);
    Object.defineProperty(document.documentElement, 'requestFullscreen', {
      configurable: true,
      value: requestFullscreen,
    });
    const { fixture, run } = await setup();
    fixture.componentInstance.layout.set('cabinet');
    fixture.componentInstance.onTap();
    fixture.componentInstance.confirm();
    expect(requestFullscreen).not.toHaveBeenCalled();
    expect(run.phase()).toBe('intro');
    Reflect.deleteProperty(document.documentElement, 'requestFullscreen');
  });

  it('clears the initial boot loading state once layout is resolved', async () => {
    document.documentElement.setAttribute('data-boot', 'loading');
    await setup();
    expect(document.documentElement.hasAttribute('data-boot')).toBe(false);
  });

  it('opens a fresh start screen after remount', async () => {
    const first = await setup();
    first.run.dispatch({ type: 'start' });
    first.fixture.destroy();
    TestBed.resetTestingModule();
    const second = await setup();
    expect(second.run.phase()).toBe('start');
    expect(text(second.root)).toContain("Daniel couldn't decide on a game");
  });

  it('mounts Flappy Potato on Intermediate play and hides the jump prompt after Space', async () => {
    const { fixture, root, run } = await setup();
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    await fixture.whenStable();
    screen(root).focus();
    fixture.detectChanges();

    expect(run.minigame()).toBe('flappy');
    expect(run.phase()).toBe('play');
    const wait = root.querySelector('.flappy-wait');
    expect(wait?.textContent.trim()).toBe('Press SPACE to jump');
    expect(wait?.hasAttribute('hidden')).toBe(false);

    press(' ');
    fixture.detectChanges();
    expect(wait?.hasAttribute('hidden')).toBe(true);
  });

  it('mounts Circle Drawer on Senior play, reports invalid strokes, and tracks best accuracy', async () => {
    const { fixture, root, run } = await setup();
    run.dispatch({ type: 'start', level: 3 });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    await fixture.whenStable();
    screen(root).focus();
    fixture.detectChanges();

    expect(run.minigame()).toBe('circle');
    expect(run.phase()).toBe('play');
    expect(root.querySelector('app-circle-minigame')).not.toBeNull();
    expect(root.querySelector('.circle-hud')?.textContent.trim()).toBe('Draw on the screen');

    fixture.componentInstance.onCircleInvalid('That stroke is too short.');
    fixture.detectChanges();
    expect(run.state().attempts).toBe(0);
    expect(root.querySelector('.miss-line')?.textContent.trim()).toBe('That stroke is too short.');

    fixture.componentInstance.onCircleAttempt({
      accuracy: 74,
      missLine: 'Getting warmer. Still lumpy.',
    });
    fixture.detectChanges();
    expect(run.state().attempts).toBe(1);
    expect(run.progress()).toBeCloseTo(0.74, 5);
    expect(root.querySelector('.miss-line')?.textContent.trim()).toBe(
      'Getting warmer. Still lumpy.',
    );
  });
});

describe('screen focus on the cabinet', () => {
  it('focuses the screen on load so Enter starts the run', async () => {
    const { fixture, run, root } = await setup();
    expect(document.activeElement).toBe(screen(root));
    press('Enter');
    fixture.detectChanges();
    expect(run.phase()).toBe('intro');
  });

  it('keeps the screen focused into play and goes on standby when focus leaves', async () => {
    const { fixture, run, root } = await setup();
    press('Enter');
    fixture.detectChanges();
    await fixture.whenStable();
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).toBe(screen(root));
    expect(fixture.componentInstance.frozen()).toBe(false);
    expect(root.querySelector('.standby-line')).toBeNull();

    root.querySelector<HTMLInputElement>('input[value="bubble"]')?.focus();
    fixture.detectChanges();
    expect(run.phase()).toBe('play');
    expect(fixture.componentInstance.frozen()).toBe(true);
    expect(root.querySelector('.standby-line')?.textContent.trim()).toBe(STANDBY_LINE);
    expect(root.querySelector('dialog')?.open).toBe(false);

    screen(root).focus();
    fixture.detectChanges();
    expect(fixture.componentInstance.frozen()).toBe(false);
    expect(root.querySelector('.standby-line')).toBeNull();
  });

  it('holds the level intro countdown on standby until focus returns', async () => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
    try {
      const { fixture, run, root } = await setup();
      press('Enter');
      fixture.detectChanges();
      await fixture.whenStable();
      root.querySelector<HTMLInputElement>('input[value="bubble"]')?.focus();
      fixture.detectChanges();

      vi.advanceTimersByTime(2000);
      fixture.detectChanges();
      expect(run.state().remainingMs).toBe(INTRO_MS);
      expect(root.querySelector('.standby-line')?.textContent.trim()).toBe(STANDBY_LINE);
      expect(root.querySelector('.story-copy h1')?.textContent.trim()).toBe('Snake');

      screen(root).focus();
      vi.advanceTimersByTime(1000);
      fixture.detectChanges();
      expect(run.state().remainingMs).toBe(INTRO_MS - 1000);
      expect(root.querySelector('.standby-line')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });

  it('shows standby over the loss screen but never over the cutoff screen', async () => {
    const { fixture, run, root } = await setup();
    const theme = root.querySelector<HTMLInputElement>('input[value="bubble"]');
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'lost' }, { lossLine: SNAKE_LOSS });
    fixture.detectChanges();
    await fixture.whenStable();
    expect(screen(root).classList.contains('is-standby')).toBe(false);
    theme?.focus();
    fixture.detectChanges();
    expect(root.querySelector('.standby-line')).not.toBeNull();
    expect(screen(root).classList.contains('is-standby')).toBe(true);
    expect(root.querySelector('.blink')).not.toBeNull();

    run.dispatch({ type: 'restart' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    for (let i = 0; i < 5; i += 1) {
      run.dispatch({ type: 'attempt', accuracy: 40 });
    }
    run.dispatch({ type: 'tick', ms: CUTOFF_HOLD_MS });
    fixture.detectChanges();
    await fixture.whenStable();
    theme?.focus();
    fixture.detectChanges();
    expect(run.phase()).toBe('cutoff');
    expect(root.querySelector('.standby-line')).toBeNull();
  });

  it('ignores game keys pressed outside the screen', async () => {
    const { fixture, run, root } = await setup();
    root.querySelector<HTMLButtonElement>('.d-transport button')?.focus();
    press('Enter');
    press(' ');
    fixture.detectChanges();
    expect(run.phase()).toBe('start');
  });

  it('returns focus to the screen on Continue', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'pause' });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentInstance.resume();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).toBe(screen(root));
  });

  describe('play/pause switch', () => {
    async function playing() {
      const ctx = await setup();
      ctx.run.dispatch({ type: 'start' });
      ctx.run.dispatch({ type: 'tick', ms: INTRO_MS });
      ctx.fixture.detectChanges();
      await ctx.fixture.whenStable();
      screen(ctx.root).focus();
      ctx.fixture.detectChanges();
      const play = ctx.root.querySelector<HTMLButtonElement>('button[aria-label="Play"]');
      const pause = ctx.root.querySelector<HTMLButtonElement>('button[aria-label="Pause"]');
      if (!play || !pause) {
        throw new Error('switch missing');
      }
      return { ...ctx, play, pause };
    }

    async function settle(fixture: Awaited<ReturnType<typeof setup>>['fixture']) {
      fixture.detectChanges();
      await fixture.whenStable();
      fixture.detectChanges();
    }

    it('pressing either switch button does not move focus off the screen', async () => {
      const { root, play, pause } = await playing();
      for (const button of [play, pause]) {
        const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
        button.dispatchEvent(press);
        expect(press.defaultPrevented).toBe(true);
      }
      expect(document.activeElement).toBe(screen(root));
    });

    it('Pause while playing opens the pause menu and focuses Continue', async () => {
      const { fixture, run, root, pause } = await playing();
      pause.click();
      expect(fixture.componentInstance.standby()).toBe(false);
      await settle(fixture);
      expect(run.phase()).toBe('pause');
      expect(root.querySelector('dialog')?.open).toBe(true);
      expect(document.activeElement?.textContent).toContain('Continue');
    });

    it('Play while paused continues and focuses the screen', async () => {
      const { fixture, run, root, play, pause } = await playing();
      pause.click();
      await settle(fixture);
      play.click();
      expect(fixture.componentInstance.standby()).toBe(false);
      await settle(fixture);
      expect(run.phase()).toBe('play');
      expect(root.querySelector('dialog')?.open).toBe(false);
      expect(document.activeElement).toBe(screen(root));
      expect(fixture.componentInstance.standby()).toBe(false);
    });

    it('Pause while paused closes the pause menu onto standby', async () => {
      const { fixture, run, root, pause } = await playing();
      pause.click();
      await settle(fixture);
      pause.click();
      await settle(fixture);
      expect(run.phase()).toBe('play');
      expect(root.querySelector('dialog')?.open).toBe(false);
      expect(document.activeElement).toBe(pause);
      expect(fixture.componentInstance.standby()).toBe(true);
    });

    it('Play while playing goes on standby', async () => {
      const { fixture, run, play } = await playing();
      play.click();
      await settle(fixture);
      expect(run.phase()).toBe('play');
      expect(document.activeElement).toBe(play);
      expect(fixture.componentInstance.standby()).toBe(true);
    });
  });

  it('keeps the control panel out of the tab order and the accessibility tree', async () => {
    const { root } = await setup();
    const panel = root.querySelector('.d-panel');
    expect(panel?.getAttribute('aria-hidden')).toBe('true');
    expect(panel?.querySelector('button, [tabindex]')).toBeNull();
  });
});
