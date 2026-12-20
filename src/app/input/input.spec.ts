import { mapKey, mapKeyUp, swipeDirection, type InputContext } from './input';

const playSnake: InputContext = {
  phase: 'play',
  minigame: 'snake',
  layout: 'cabinet',
  paused: false,
};

describe('input mapping', () => {
  it('maps a released key to the control panel press it ends', () => {
    for (const key of ['ArrowUp', 'ArrowLeft', 'w', 'D']) {
      expect(mapKeyUp(key)).toBe('direction');
    }
    expect(mapKeyUp(' ')).toBe('action');
    expect(mapKeyUp('Enter')).toBeNull();
    expect(mapKeyUp('x')).toBeNull();
    expect(mapKeyUp('toString')).toBeNull();
  });
  it('maps WASD and arrows onto direction', () => {
    expect(mapKey('ArrowUp', false, playSnake)).toEqual({ kind: 'direction', dir: 'up' });
    expect(mapKey('w', false, playSnake)).toEqual({ kind: 'direction', dir: 'up' });
    expect(mapKey('A', false, playSnake)).toEqual({ kind: 'direction', dir: 'left' });
    expect(mapKey('ArrowRight', false, playSnake)).toEqual({ kind: 'direction', dir: 'right' });
    expect(mapKey('s', false, playSnake)).toEqual({ kind: 'direction', dir: 'down' });
  });

  it('ignores key repeat', () => {
    expect(mapKey('ArrowLeft', true, playSnake)).toBeNull();
    expect(mapKey(' ', true, { ...playSnake, minigame: 'flappy' })).toBeNull();
  });

  it('maps Space to action only for Flappy Potato play', () => {
    expect(mapKey(' ', false, { ...playSnake, minigame: 'flappy' })).toEqual({ kind: 'action' });
    expect(mapKey(' ', false, playSnake)).toBeNull();
  });

  it('maps Enter and Space to confirm on idle screens, but only Enter on loss screens', () => {
    const start: InputContext = { ...playSnake, phase: 'start' };
    expect(mapKey('Enter', false, start)).toEqual({ kind: 'confirm' });
    expect(mapKey(' ', false, start)).toEqual({ kind: 'confirm' });

    const loss: InputContext = { ...playSnake, phase: 'loss', minigame: 'flappy' };
    expect(mapKey('Enter', false, loss)).toEqual({ kind: 'confirm' });
    expect(mapKey(' ', false, loss)).toBeNull();
  });

  it('ignores Enter and Space during the level intro countdown', () => {
    const intro: InputContext = { ...playSnake, phase: 'intro' };
    expect(mapKey('Enter', false, intro)).toBeNull();
    expect(mapKey(' ', false, intro)).toBeNull();
  });

  it('maps Esc to pause only during play', () => {
    expect(mapKey('Escape', false, playSnake)).toEqual({ kind: 'pause' });
    expect(mapKey('Escape', false, { ...playSnake, phase: 'intro' })).toBeNull();
  });

  it('maps Esc to continue while paused', () => {
    expect(mapKey('Escape', false, { ...playSnake, phase: 'pause', paused: true })).toEqual({
      kind: 'continue',
    });
  });

  it('ignores Circle Drawer keyboard play', () => {
    const circle: InputContext = { ...playSnake, minigame: 'circle' };
    expect(mapKey('ArrowUp', false, circle)).toBeNull();
    expect(mapKey(' ', false, circle)).toBeNull();
  });

  it('maps small-screen pause the same way as Esc', () => {
    expect(mapKey('Escape', false, { ...playSnake, layout: 'small' })).toEqual({ kind: 'pause' });
  });

  it('maps d-pad swipes past the threshold to cardinal directions', () => {
    expect(swipeDirection(4, 3)).toBeNull();
    expect(swipeDirection(20, 4)).toBe('right');
    expect(swipeDirection(-20, -5)).toBe('left');
    expect(swipeDirection(3, -18)).toBe('up');
    expect(swipeDirection(-2, 18)).toBe('down');
  });
});
