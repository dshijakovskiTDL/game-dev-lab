import { isDirection, swipeDirection, type Direction } from './input';

export class DpadGesture {
  private pointerId: number | null = null;
  private origin: { x: number; y: number } | null = null;
  private pressedDir: Direction | null = null;
  private swiped = false;

  start(event: PointerEvent): void {
    this.pointerId = event.pointerId;
    this.origin = { x: event.clientX, y: event.clientY };
    this.swiped = false;
    const button =
      event.target instanceof HTMLElement ? event.target.closest<HTMLElement>('[data-dir]') : null;
    const rawDir = button?.dataset['dir'];
    this.pressedDir = isDirection(rawDir) ? rawDir : null;
    const target = event.currentTarget;
    if (target instanceof HTMLElement && typeof target.setPointerCapture === 'function') {
      target.setPointerCapture(event.pointerId);
    }
  }

  move(event: PointerEvent, currentDir: string | null): Direction | null {
    if (this.pointerId !== event.pointerId || !this.origin) {
      return null;
    }
    const dir = swipeDirection(event.clientX - this.origin.x, event.clientY - this.origin.y);
    if (!dir) {
      return null;
    }
    const firstSwipe = !this.swiped;
    this.swiped = true;
    this.origin = { x: event.clientX, y: event.clientY };
    return firstSwipe || dir !== currentDir ? dir : null;
  }

  end(event: PointerEvent, playing: boolean): { active: boolean; tappedDir: Direction | null } {
    if (this.pointerId !== event.pointerId) {
      return { active: false, tappedDir: null };
    }
    const tappedDir =
      event.type === 'pointerup' && !this.swiped && playing ? this.pressedDir : null;
    this.pointerId = null;
    this.origin = null;
    this.pressedDir = null;
    this.swiped = false;
    return { active: true, tappedDir };
  }
}
