import { TestBed } from '@angular/core/testing';
import { App } from './app';
import { CLIPBOARD_MESSAGE, COPY_SUCCESS, SNAKE_LOSS } from './copy/copy';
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

  it('the first tap on a small screen goes fullscreen before Start', async () => {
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
    fixture.detectChanges();

    expect(run.minigame()).toBe('flappy');
    expect(run.phase()).toBe('play');
    const wait = root.querySelector('.flappy-wait');
    expect(wait?.textContent.trim()).toBe('Press SPACE to jump');
    expect(wait?.hasAttribute('hidden')).toBe(false);

    document.dispatchEvent(new KeyboardEvent('keydown', { key: ' ', bubbles: true }));
    fixture.detectChanges();
    expect(wait?.hasAttribute('hidden')).toBe(true);
  });

  it('mounts Circle Drawer on Senior play, reports invalid strokes, and tracks best accuracy', async () => {
    const { fixture, root, run } = await setup();
    run.dispatch({ type: 'start', level: 3 });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
    await fixture.whenStable();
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
