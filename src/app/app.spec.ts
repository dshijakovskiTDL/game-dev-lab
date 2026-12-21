import { TestBed } from '@angular/core/testing';
import { By } from '@angular/platform-browser';
import { App } from './app';
import { SNAKE_LOSS, STANDBY_LINE } from './copy/copy';
import { CircleMinigame } from './minigame/circle/circle-minigame';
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
    run.dispatch({ type: 'confirm' });
    fixture.detectChanges();
    expect(run.phase()).toBe('intro');
    expect(text(root)).toContain('Snake');
    expect(text(root)).toContain('Eat 5 apples to survive');
  });

  it('lines the screen scanlines up with the Snake grid and passes Snake its apple blockers', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    fixture.detectChanges();
    const snake = fixture.debugElement.query(By.directive(SnakeMinigame))
      .componentInstance as SnakeMinigame;
    expect(snake.scanlineHost()).toBe(screen(root));
    expect(snake.appleBlockers()).toContain(root.querySelector('.d-hud'));
  });

  it('shows the loss screen with the heading focused and Restart prompt', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'lost', lossLine: SNAKE_LOSS });
    fixture.detectChanges();
    expect(text(root)).toContain(SNAKE_LOSS);
    expect(text(root)).toContain('Restart');
    expect(document.activeElement?.textContent).toContain(SNAKE_LOSS);
  });

  it('shows the level-complete screen, then the next level intro', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    fixture.detectChanges();
    expect(text(root)).toContain('Snake complete!');
    run.dispatch({ type: 'confirm' });
    fixture.detectChanges();
    expect(text(root)).toContain('Pass through 5 sets of pipes');
  });

  it('Start over on the passed screen returns to the start screen', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'attempt', accuracy: 100 });
    run.dispatch({ type: 'confirm' });
    fixture.detectChanges();
    expect(text(root)).toContain("That's all folks! GameDevLab out.");
    run.dispatch({ type: 'startOver' });
    fixture.detectChanges();
    expect(text(root)).toContain("Daniel couldn't decide on a game");
  });

  it('leaves the cutoff screen with no way out', async () => {
    const { fixture, run, root } = await setup();
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    for (let i = 0; i < 5; i += 1) {
      run.dispatch({ type: 'attempt', accuracy: 40 });
    }
    run.dispatch({ type: 'tick', ms: CUTOFF_HOLD_MS });
    fixture.detectChanges();
    expect(text(root)).toContain("Alright, that's enough distractions for today,");
    expect(root.querySelector('.story')?.textContent).not.toContain('Start Over');
    expect(root.querySelector('.story-prompts')).toBeNull();
  });

  it('a small-screen pause menu theme choice sets the theme for the whole app', async () => {
    const { fixture, run, root } = await setup();
    fixture.componentInstance.layout.set('small');
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'pause' });
    fixture.detectChanges();
    const lagoon = root.querySelector<HTMLInputElement>('dialog fieldset input[value="lagoon"]');
    lagoon?.click();
    fixture.detectChanges();
    expect(fixture.componentInstance.theme()).toBe('lagoon');
    expect(document.documentElement.dataset['theme']).toBe('lagoon');
  });

  describe('fullscreen', () => {
    const realMatchMedia = Object.getOwnPropertyDescriptor(window, 'matchMedia');

    function stubDevice(pointer: 'coarse' | 'fine') {
      Object.defineProperty(window, 'matchMedia', {
        configurable: true,
        value: (query: string) => ({
          matches: query === '(pointer: coarse)' && pointer === 'coarse',
          media: query,
        }),
      });
      const requestFullscreen = vi.fn().mockResolvedValue(undefined);
      Object.defineProperty(document.documentElement, 'requestFullscreen', {
        configurable: true,
        value: requestFullscreen,
      });
      return requestFullscreen;
    }

    afterEach(() => {
      Reflect.deleteProperty(document.documentElement, 'requestFullscreen');
      if (realMatchMedia) {
        Object.defineProperty(window, 'matchMedia', realMatchMedia);
      } else {
        Reflect.deleteProperty(window, 'matchMedia');
      }
    });

    it('the first tap on a small touch screen goes fullscreen before Start', async () => {
      const requestFullscreen = stubDevice('coarse');
      const { fixture, run } = await setup();
      fixture.componentInstance.layout.set('small');
      fixture.componentInstance.commands.confirm();
      expect(requestFullscreen).toHaveBeenCalledWith({ navigationUI: 'hide' });
      expect(run.phase()).toBe('start');
      fixture.componentInstance.commands.confirm();
      expect(run.phase()).toBe('intro');
    });

    it('never asks for fullscreen in a small window driven by a mouse', async () => {
      const requestFullscreen = stubDevice('fine');
      const { fixture, run } = await setup();
      fixture.componentInstance.layout.set('small');
      fixture.componentInstance.onTap();
      fixture.componentInstance.commands.confirm();
      expect(requestFullscreen).not.toHaveBeenCalled();
      expect(run.phase()).toBe('intro');
    });

    it('never asks for fullscreen in the cabinet, even on a touch screen', async () => {
      const requestFullscreen = stubDevice('coarse');
      const { fixture, run } = await setup();
      fixture.componentInstance.layout.set('cabinet');
      fixture.componentInstance.onTap();
      fixture.componentInstance.commands.confirm();
      expect(requestFullscreen).not.toHaveBeenCalled();
      expect(run.phase()).toBe('intro');
    });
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
    expect(mains[0]?.contains(screen(root))).toBe(true);
  });

  it('updates document.title per minigame and resets to GameDevLab on start and end screens', async () => {
    const { fixture, run } = await setup();
    expect(document.title).toBe('GameDevLab');

    run.dispatch({ type: 'confirm', level: 1 });
    fixture.detectChanges();
    expect(document.title).toBe('Snake | GameDevLab');

    run.dispatch({ type: 'tick', ms: INTRO_MS });
    fixture.detectChanges();
    expect(document.title).toBe('Snake | GameDevLab');

    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'confirm' });
    fixture.detectChanges();
    expect(document.title).toBe('Flappy Potato | GameDevLab');

    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'confirm' });
    fixture.detectChanges();
    expect(document.title).toBe('Circle Drawer | GameDevLab');

    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'attempt', accuracy: 100 });
    run.dispatch({ type: 'confirm' });
    fixture.detectChanges();
    expect(document.title).toBe('GameDevLab');
  });

  it('mounts Flappy Potato on Intermediate play and hides the jump prompt after Space', async () => {
    const { fixture, root, run } = await setup();
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'confirm' });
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

  it('mounts Circle Drawer on Senior play and shows its invalid and miss lines and accuracy', async () => {
    const { fixture, root, run } = await setup();
    run.dispatch({ type: 'confirm', level: 3 });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    await fixture.whenStable();
    screen(root).focus();
    fixture.detectChanges();

    expect(root.querySelector('.circle-hud')?.textContent.trim()).toBe('Draw on the screen');
    const circle = fixture.debugElement.query(By.directive(CircleMinigame))
      .componentInstance as CircleMinigame;

    circle.event.emit({ type: 'invalidStroke', invalidLine: 'That stroke is too short.' });
    fixture.detectChanges();
    expect(root.querySelector('.miss-line')?.textContent.trim()).toBe('That stroke is too short.');

    circle.event.emit({ type: 'attempt', accuracy: 74, missLine: 'Getting warmer. Still lumpy.' });
    fixture.detectChanges();
    expect(root.querySelector('progress')?.value).toBeCloseTo(0.74, 5);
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
    expect(
      (
        fixture.debugElement.query(By.directive(SnakeMinigame)).componentInstance as SnakeMinigame
      ).frozen(),
    ).toBe(false);
    expect(root.querySelector('.standby-line')).toBeNull();

    root.querySelector<HTMLInputElement>('input[value="bubble"]')?.focus();
    fixture.detectChanges();
    expect(run.phase()).toBe('play');
    expect(
      (
        fixture.debugElement.query(By.directive(SnakeMinigame)).componentInstance as SnakeMinigame
      ).frozen(),
    ).toBe(true);
    expect(root.querySelector('.standby-line')?.textContent.trim()).toBe(STANDBY_LINE);
    expect(root.querySelector('dialog')?.open).toBe(false);

    screen(root).focus();
    fixture.detectChanges();
    expect(
      (
        fixture.debugElement.query(By.directive(SnakeMinigame)).componentInstance as SnakeMinigame
      ).frozen(),
    ).toBe(false);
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
    run.dispatch({ type: 'confirm' });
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
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'goal' });
    run.dispatch({ type: 'confirm' });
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
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    run.dispatch({ type: 'pause' });
    fixture.detectChanges();
    await fixture.whenStable();
    fixture.componentInstance.commands.resume();
    fixture.detectChanges();
    await fixture.whenStable();
    expect(document.activeElement).toBe(screen(root));
  });

  describe('play/pause switch', () => {
    async function playing() {
      const ctx = await setup();
      ctx.run.dispatch({ type: 'confirm' });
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

    it('pressing either switch button does not take focus from the screen', async () => {
      const { play, pause } = await playing();
      for (const button of [play, pause]) {
        const press = new MouseEvent('mousedown', { bubbles: true, cancelable: true });
        button.dispatchEvent(press);
        expect(press.defaultPrevented).toBe(true);
      }
    });

    it('Pause while playing opens the pause menu and focuses Continue', async () => {
      const { fixture, run, root, pause } = await playing();
      pause.click();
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
      await settle(fixture);
      expect(run.phase()).toBe('play');
      expect(root.querySelector('dialog')?.open).toBe(false);
      expect(document.activeElement).toBe(screen(root));
      expect(root.querySelector('.standby-line')).toBeNull();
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
      expect(root.querySelector('.standby-line')).not.toBeNull();
    });

    it('Play while playing goes on standby', async () => {
      const { fixture, run, root, play } = await playing();
      play.click();
      await settle(fixture);
      expect(run.phase()).toBe('play');
      expect(document.activeElement).toBe(play);
      expect(root.querySelector('.standby-line')).not.toBeNull();
    });
  });

  it('keeps the control panel out of the tab order and the accessibility tree', async () => {
    const { root } = await setup();
    const panel = root.querySelector('.d-panel');
    expect(panel?.getAttribute('aria-hidden')).toBe('true');
    expect(panel?.querySelector('button, [tabindex]')).toBeNull();
  });
});
