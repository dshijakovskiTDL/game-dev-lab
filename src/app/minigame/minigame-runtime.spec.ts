import { Component, ElementRef, signal, viewChild } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { ThemeStore } from '../theme/theme-store';
import { CELEBRATE_MS, MAX_FRAME_MS, MinigameRuntime, type FrameResult } from './minigame-runtime';

@Component({
  template: `<div><canvas #canvas></canvas></div>`,
})
class RuntimeHost {
  readonly frozen = signal(true);
  readonly steps: number[] = [];
  readonly celebrating: boolean[] = [];
  draws = 0;
  result: FrameResult = 'continue';
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  readonly runtime = new MinigameRuntime({
    canvas: () => this.canvas().nativeElement,
    frozen: () => this.frozen(),
    step: (dt) => {
      this.steps.push(dt);
      return this.result;
    },
    draw: () => {
      this.draws += 1;
    },
    resized: () => undefined,
    celebratingChange: (celebrating) => {
      this.celebrating.push(celebrating);
    },
  });
}

describe('MinigameRuntime', () => {
  let frames: Map<number, FrameRequestCallback>;
  let nextFrame: number;

  function runFrame(ts: number): void {
    const pending = [...frames.values()];
    frames.clear();
    for (const callback of pending) {
      callback(ts);
    }
  }

  async function setup(): Promise<{ host: RuntimeHost; settle: () => Promise<void> }> {
    const fixture = TestBed.createComponent(RuntimeHost);
    const settle = async (): Promise<void> => {
      fixture.detectChanges();
      await fixture.whenStable();
    };
    await settle();
    return { host: fixture.componentInstance, settle };
  }

  beforeEach(() => {
    frames = new Map();
    nextFrame = 1;
    vi.stubGlobal('requestAnimationFrame', (callback: FrameRequestCallback) => {
      const id = nextFrame;
      nextFrame += 1;
      frames.set(id, callback);
      return id;
    });
    vi.stubGlobal('cancelAnimationFrame', (id: number) => {
      frames.delete(id);
    });
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.useRealTimers();
  });

  it('runs the frame loop only while unfrozen, capping each step', async () => {
    const { host, settle } = await setup();
    expect(frames.size).toBe(0);

    host.frozen.set(false);
    await settle();
    runFrame(1000);
    runFrame(1016);
    runFrame(2000);
    expect(host.steps).toEqual([0, 16, MAX_FRAME_MS]);
    expect(host.runtime.live).toBe(true);

    host.frozen.set(true);
    await settle();
    expect(frames.size).toBe(0);
    expect(host.runtime.live).toBe(false);

    host.frozen.set(false);
    await settle();
    runFrame(5000);
    expect(host.steps.at(-1)).toBe(0);
  });

  it('stops the loop when a step returns stop', async () => {
    const { host, settle } = await setup();
    host.result = 'stop';
    host.frozen.set(false);
    await settle();
    runFrame(1000);
    expect(host.steps).toHaveLength(1);
    expect(frames.size).toBe(0);
  });

  it('holds a win, then reports it and lets the loop resume', async () => {
    const { host } = await setup();
    vi.useFakeTimers();
    const done = vi.fn();
    host.runtime.celebrate(done);
    expect(host.celebrating).toEqual([true]);
    expect(host.runtime.celebrating).toBe(true);

    vi.advanceTimersByTime(CELEBRATE_MS - 1);
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(host.celebrating).toEqual([true, false]);
    expect(done).toHaveBeenCalledOnce();
  });

  it('redraws a frozen minigame when the theme changes', async () => {
    const { host, settle } = await setup();
    const before = host.draws;
    TestBed.inject(ThemeStore).set('lagoon');
    await settle();
    expect(host.draws).toBe(before + 1);
    expect(host.steps).toEqual([]);
    localStorage.clear();
  });

  it('drops a pending celebration when the minigame is destroyed', async () => {
    const fixture = TestBed.createComponent(RuntimeHost);
    fixture.detectChanges();
    await fixture.whenStable();
    vi.useFakeTimers();
    const done = vi.fn();
    fixture.componentInstance.runtime.celebrate(done);
    fixture.destroy();
    vi.advanceTimersByTime(CELEBRATE_MS);
    expect(done).not.toHaveBeenCalled();
  });
});
