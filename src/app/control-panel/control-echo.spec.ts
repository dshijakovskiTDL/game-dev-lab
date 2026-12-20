import { Component, signal } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ControlEcho, WIGGLE_MS } from './control-echo';

@Component({ template: '' })
class EchoHost {
  readonly idle = signal(true);
  readonly echo = new ControlEcho({ canWiggle: () => this.idle() });
}

describe('ControlEcho', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  function setup() {
    const fixture = TestBed.createComponent(EchoHost);
    return { fixture, host: fixture.componentInstance, echo: fixture.componentInstance.echo };
  }

  it('holds a key press until the key is released', () => {
    const { echo } = setup();
    echo.pressDir('left');
    vi.advanceTimersByTime(10_000);
    expect(echo.dir()).toBe('left');
    echo.releaseDir();
    expect(echo.dir()).toBeNull();
  });

  it('releases a d-pad tap after its hold', () => {
    const { echo } = setup();
    echo.pressDir('up', 120);
    vi.advanceTimersByTime(119);
    expect(echo.dir()).toBe('up');
    vi.advanceTimersByTime(1);
    expect(echo.dir()).toBeNull();
  });

  it('a new press cancels an earlier hold, so a held key is not cleared early', () => {
    const { echo } = setup();
    echo.pressDir('up', 120);
    echo.pressDir('right');
    vi.advanceTimersByTime(500);
    expect(echo.dir()).toBe('right');
  });

  it('wiggles the joystick only outside play', () => {
    const { host, echo } = setup();
    echo.wiggle(() => 0);
    expect(echo.dir()).toBe('up');
    vi.advanceTimersByTime(WIGGLE_MS);
    expect(echo.dir()).toBeNull();

    host.idle.set(false);
    echo.wiggle(() => 0);
    expect(echo.dir()).toBeNull();
  });

  it('presses A or B and releases it', () => {
    const { echo } = setup();
    echo.pressFace(() => 0.1);
    expect(echo.face()).toBe('A');
    echo.pressFace(() => 0.9);
    expect(echo.face()).toBe('B');
    echo.releaseFace();
    expect(echo.face()).toBeNull();
  });

  it('cancels a pending release when destroyed', () => {
    const { fixture, echo } = setup();
    echo.pressDir('down', 120);
    const clearTimeout = vi.spyOn(window, 'clearTimeout');
    fixture.destroy();
    expect(clearTimeout).toHaveBeenCalled();
    clearTimeout.mockRestore();
  });
});
