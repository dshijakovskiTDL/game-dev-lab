import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { LOSS_BLINK_MS, LOSS_HOLD_MS, LossHold } from './loss-hold';

describe('LossHold', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['setInterval', 'clearInterval'] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('blinks the piece and reports the loss after the hold', () => {
    const hold = new LossHold(window);
    const done = vi.fn();
    hold.start({ frozen: () => false, blink: true, redraw: () => undefined, done });
    expect(hold.active).toBe(true);
    vi.advanceTimersByTime(LOSS_BLINK_MS);
    expect(hold.shown).toBe(false);
    vi.advanceTimersByTime(LOSS_BLINK_MS);
    expect(hold.shown).toBe(true);
    vi.advanceTimersByTime(LOSS_HOLD_MS - 2 * LOSS_BLINK_MS - 1);
    expect(done).not.toHaveBeenCalled();
    vi.advanceTimersByTime(1);
    expect(done).toHaveBeenCalledOnce();
    expect(hold.active).toBe(false);
    expect(hold.shown).toBe(true);
  });

  it('holds still without blinking when blink is off', () => {
    const hold = new LossHold(window);
    hold.start({ frozen: () => false, blink: false, redraw: () => undefined, done: vi.fn() });
    vi.advanceTimersByTime(LOSS_BLINK_MS);
    expect(hold.shown).toBe(true);
  });

  it('does not count down while frozen', () => {
    const hold = new LossHold(window);
    const done = vi.fn();
    let frozen = true;
    hold.start({ frozen: () => frozen, blink: true, redraw: () => undefined, done });
    vi.advanceTimersByTime(LOSS_HOLD_MS * 3);
    expect(done).not.toHaveBeenCalled();
    frozen = false;
    vi.advanceTimersByTime(LOSS_HOLD_MS);
    expect(done).toHaveBeenCalledOnce();
  });

  it('never reports the loss once stopped', () => {
    const hold = new LossHold(window);
    const done = vi.fn();
    hold.start({ frozen: () => false, blink: true, redraw: () => undefined, done });
    hold.stop();
    vi.advanceTimersByTime(LOSS_HOLD_MS);
    expect(done).not.toHaveBeenCalled();
  });
});
