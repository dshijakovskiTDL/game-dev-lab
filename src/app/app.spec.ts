import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { App } from './app';
import { SNAKE_LOSS, STANDBY_LINE } from './copy/copy';
import { SnakeMinigame } from './minigame/snake/snake-minigame';
import { CUTOFF_HOLD_MS, INTRO_MS } from './run/run';
import { RunStore } from './run/run-store';

async function setup() {
  localStorage.clear();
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

  it('lines the screen scanlines up with the Snake grid and passes Snake its apple blockers', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    fixture.detectChanges();
    const snake = fixture.debugElement.query(By.directive(SnakeMinigame))
      .componentInstance as SnakeMinigame;
    expect(snake.scanlineHost()).toBe(screen(root));
    expect(snake.appleBlockers()).toContain(root.querySelector('.d-hud'));

    snake.scanlineChange.emit({ period: 7.5, offset: 3 });
    fixture.detectChanges();
    expect(screen(root).style.getPropertyValue('--scan-period')).toBe('7.5px');
    expect(screen(root).style.getPropertyValue('--scan-offset')).toBe('3px');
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

  it('shows the loss screen with the heading focused and Restart prompt', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'lost', lossLine: SNAKE_LOSS });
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
    run.dispatch({ type: 'tick', ms: INTRO_MS });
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

  it('a small-screen pause menu theme choice sets the theme for the whole app', async () => {
    const { fixture, run, root } = await setup();
    fixture.componentInstance.layout.set('small');
    run.dispatch({ type: 'start' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'pause' });
    fixture.detectChanges();
    const lagoon = root.querySelector<HTMLInputElement>('dialog fieldset input[value="lagoon"]');
    lagoon?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.theme()).toBe('lagoon');
    expect(document.documentElement.dataset['theme']).toBe('lagoon');
  });

  function keyOn(target: Element | null | undefined, key: string): KeyboardEvent {
    const event = new KeyboardEvent('keydown', { key, bubbles: true, cancelable: true });
    target?.dispatchEvent(event);
    return event;
  }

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

  it('wraps the cabinet and screen in a single main landmark', async () => {
    const { root } = await setup();
    const mains = root.querySelectorAll('main');
    expect(mains.length).toBe(1);
    expect(mains[0]?.classList.contains('cab')).toBe(true);
    expect(mains[0]?.contains(screen(root))).toBe(true);
  });

  it('updates document.title per minigame and resets to GameDevLab on start and end screens', async () => {
    const { fixture, run } = await setup();
    expect(document.title).toBe('GameDevLab');

    run.dispatch({ type: 'start', level: 1 });
    fixture.detectChanges();
    expect(document.title).toBe('Snake | GameDevLab');

    run.dispatch({ type: 'tick', ms: INTRO_MS });
    fixture.detectChanges();
    expect(document.title).toBe('Snake | GameDevLab');

    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'start' });
    fixture.detectChanges();
    expect(document.title).toBe('Flappy Potato | GameDevLab');

    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'start' });
    fixture.detectChanges();
    expect(document.title).toBe('Circle Drawer | GameDevLab');

    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'attempt', accuracy: 100 });
    run.dispatch({ type: 'start' });
    fixture.detectChanges();
    expect(document.title).toBe('GameDevLab');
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

  it('does not show standby on non-play screens when focus leaves', async () => {
    const { fixture, run, root } = await setup();
    const theme = root.querySelector<HTMLInputElement>('input[value="bubble"]');

    // start
    theme?.focus();
    fixture.detectChanges();
    expect(run.phase()).toBe('start');
    expect(root.querySelector('.standby-line')).toBeNull();

    // intro
    run.dispatch({ type: 'start' });
    fixture.detectChanges();
    await fixture.whenStable();
    theme?.focus();
    fixture.detectChanges();
    expect(run.phase()).toBe('intro');
    expect(root.querySelector('.standby-line')).toBeNull();

    // loss
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'lost', lossLine: SNAKE_LOSS });
    fixture.detectChanges();
    await fixture.whenStable();
    theme?.focus();
    fixture.detectChanges();
    expect(run.phase()).toBe('loss');
    expect(root.querySelector('.standby-line')).toBeNull();

    // complete
    run.dispatch({ type: 'restart' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    fixture.detectChanges();
    await fixture.whenStable();
    theme?.focus();
    fixture.detectChanges();
    expect(run.phase()).toBe('complete');
    expect(root.querySelector('.standby-line')).toBeNull();

    // cutoff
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
