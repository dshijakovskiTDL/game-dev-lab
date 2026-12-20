import { signal } from '@angular/core';
import type { LayoutKind } from '../layout/layout';
import type { RunPhase } from '../run/run';
import { CabinetFocus } from './cabinet-focus';

function makeHarness(initialLayout: LayoutKind = 'cabinet', initialRunPhase: RunPhase = 'start') {
  const layout = signal<LayoutKind>(initialLayout);
  const phase = signal<RunPhase>(initialRunPhase);
  const root = document.createElement('div');
  const screen = document.createElement('div');
  screen.tabIndex = 0;
  const heading = document.createElement('h1');
  heading.tabIndex = -1;
  const outside = document.createElement('button');
  screen.append(heading);
  root.append(screen, outside);
  document.body.append(root);

  const focus = new CabinetFocus({
    document,
    layout,
    phase,
    screen: () => screen,
    heading: () => heading,
  });

  return {
    layout,
    phase,
    screen,
    heading,
    outside,
    focus,
    cleanup: () => {
      root.remove();
    },
  };
}

describe('CabinetFocus', () => {
  it('focuses the screen on cabinet boot and the heading on small screens', () => {
    const cabinet = makeHarness('cabinet');
    cabinet.focus.focusInitial();
    expect(document.activeElement).toBe(cabinet.screen);
    cabinet.cleanup();

    const small = makeHarness('small');
    small.focus.focusInitial();
    expect(document.activeElement).toBe(small.heading);
    small.cleanup();
  });

  it('enters standby on cabinet play when the screen does not have focus', () => {
    const h = makeHarness('cabinet', 'play');
    expect(h.focus.standby()).toBe(true);

    h.focus.onScreenFocusIn();
    expect(h.focus.standby()).toBe(false);

    h.focus.onScreenFocusOut(new FocusEvent('focusout', { relatedTarget: h.heading }));
    expect(h.focus.standby()).toBe(false);

    h.focus.onScreenFocusOut(new FocusEvent('focusout', { relatedTarget: h.outside }));
    expect(h.focus.standby()).toBe(true);

    h.layout.set('small');
    expect(h.focus.standby()).toBe(false);
    h.cleanup();
  });

  it('gates keyboard input to screen focus on cabinet except while paused', () => {
    const h = makeHarness('cabinet', 'play');
    h.outside.focus();
    expect(h.focus.acceptsKeys()).toBe(false);

    h.screen.focus();
    expect(h.focus.acceptsKeys()).toBe(true);

    h.outside.focus();
    h.phase.set('pause');
    expect(h.focus.acceptsKeys()).toBe(true);

    h.phase.set('play');
    h.layout.set('small');
    expect(h.focus.acceptsKeys()).toBe(true);
    h.cleanup();
  });

  it('refocuses the screen when resuming from pause unless resuming to standby', async () => {
    const h = makeHarness('cabinet', 'pause');
    h.outside.focus();

    h.focus.prepareResume(true);
    expect(document.activeElement).toBe(h.screen);
    h.phase.set('play');
    h.focus.onPhaseChange('play');
    await Promise.resolve();
    expect(document.activeElement).toBe(h.screen);

    h.phase.set('pause');
    h.focus.onPhaseChange('pause');
    h.outside.focus();
    h.focus.prepareResume(false);
    expect(document.activeElement).toBe(h.outside);
    h.phase.set('play');
    h.focus.onPhaseChange('play');
    await Promise.resolve();
    expect(document.activeElement).toBe(h.outside);
    h.cleanup();
  });

  it('focuses the heading when transitioning to a non-play, non-pause phase', async () => {
    const h = makeHarness('cabinet', 'play');
    h.screen.focus();
    h.phase.set('loss');
    h.focus.onPhaseChange('loss');
    await Promise.resolve();
    expect(document.activeElement).toBe(h.heading);
    h.cleanup();
  });
});
