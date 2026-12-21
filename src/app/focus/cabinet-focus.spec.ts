import { TestBed } from '@angular/core/testing';
import type { LayoutKind } from '../layout/layout';
import { LayoutStore } from '../layout/layout-store';
import { INTRO_MS } from '../run/run';
import { RunStore } from '../run/run-store';
import { CabinetFocus } from './cabinet-focus';

function makeHarness(initialLayout: LayoutKind = 'cabinet', startPlaying = false) {
  TestBed.resetTestingModule();
  const layoutStore = TestBed.inject(LayoutStore);
  const run = TestBed.inject(RunStore);
  layoutStore.layout.set(initialLayout);
  if (startPlaying) {
    run.dispatch({ type: 'confirm' });
    run.dispatch({ type: 'tick', ms: INTRO_MS });
  }

  const root = document.createElement('div');
  const screen = document.createElement('div');
  screen.tabIndex = 0;
  const heading = document.createElement('h1');
  heading.tabIndex = -1;
  const outside = document.createElement('button');
  screen.append(heading);
  root.append(screen, outside);
  document.body.append(root);

  const focus = TestBed.inject(CabinetFocus);
  focus.registerScreen(() => screen);
  focus.registerHeading(() => heading);

  return {
    layout: layoutStore.layout,
    run,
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
    const h = makeHarness('cabinet', true);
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
    const h = makeHarness('cabinet', true);
    h.outside.focus();
    expect(h.focus.acceptsKeys()).toBe(false);

    h.screen.focus();
    expect(h.focus.acceptsKeys()).toBe(true);

    h.outside.focus();
    h.run.dispatch({ type: 'pause' });
    expect(h.focus.acceptsKeys()).toBe(true);

    h.run.dispatch({ type: 'continue' });
    h.layout.set('small');
    expect(h.focus.acceptsKeys()).toBe(true);
    h.cleanup();
  });
});
