import { DpadGesture } from './dpad-gesture';

function pointer(
  type: string,
  init: { x?: number; y?: number; id?: number; target?: EventTarget } = {},
): PointerEvent {
  const event = new MouseEvent(type, { clientX: init.x ?? 0, clientY: init.y ?? 0 });
  Object.defineProperty(event, 'pointerId', { value: init.id ?? 1 });
  if (init.target) {
    Object.defineProperty(event, 'target', { value: init.target });
  }
  return event as PointerEvent;
}

function button(dir: string): HTMLElement {
  const el = document.createElement('button');
  el.dataset['dir'] = dir;
  return el;
}

describe('DpadGesture', () => {
  it('reports a tap on a direction button when the pointer lifts without swiping', () => {
    const gesture = new DpadGesture();
    gesture.start(pointer('pointerdown', { target: button('left') }));
    expect(gesture.end(pointer('pointerup'), true)).toEqual({ active: true, tappedDir: 'left' });
  });

  it('does not report a tap outside play, or when the gesture is cancelled', () => {
    const gesture = new DpadGesture();
    gesture.start(pointer('pointerdown', { target: button('up') }));
    expect(gesture.end(pointer('pointerup'), false).tappedDir).toBeNull();

    gesture.start(pointer('pointerdown', { target: button('up') }));
    expect(gesture.end(pointer('pointercancel'), true)).toEqual({
      active: true,
      tappedDir: null,
    });
  });

  it('reports a swipe once it passes the threshold, then only when it turns', () => {
    const gesture = new DpadGesture();
    gesture.start(pointer('pointerdown', { x: 100, y: 100 }));
    expect(gesture.move(pointer('pointermove', { x: 110, y: 100 }))).toBeNull();
    expect(gesture.move(pointer('pointermove', { x: 130, y: 100 }))).toBe('right');
    expect(gesture.move(pointer('pointermove', { x: 160, y: 100 }))).toBeNull();
    expect(gesture.move(pointer('pointermove', { x: 160, y: 130 }))).toBe('down');
    expect(gesture.move(pointer('pointermove', { x: 130, y: 130 }))).toBe('left');
  });

  it('a swipe is not also a tap', () => {
    const gesture = new DpadGesture();
    gesture.start(pointer('pointerdown', { x: 0, y: 0, target: button('up') }));
    gesture.move(pointer('pointermove', { x: 0, y: -30 }));
    expect(gesture.end(pointer('pointerup', { x: 0, y: -30 }), true).tappedDir).toBeNull();
  });

  it('ignores a second pointer', () => {
    const gesture = new DpadGesture();
    gesture.start(pointer('pointerdown', { id: 1, x: 0, y: 0 }));
    expect(gesture.move(pointer('pointermove', { id: 2, x: 50, y: 0 }))).toBeNull();
    expect(gesture.end(pointer('pointerup', { id: 2 }), true)).toEqual({
      active: false,
      tappedDir: null,
    });
  });

  it('starts each gesture fresh, so the same direction swipes again', () => {
    const gesture = new DpadGesture();
    gesture.start(pointer('pointerdown', { x: 0, y: 0 }));
    expect(gesture.move(pointer('pointermove', { x: 30, y: 0 }))).toBe('right');
    gesture.end(pointer('pointerup'), true);
    gesture.start(pointer('pointerdown', { x: 0, y: 0 }));
    expect(gesture.move(pointer('pointermove', { x: 30, y: 0 }))).toBe('right');
  });
});
