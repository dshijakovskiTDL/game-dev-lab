import { isDirection, swipeDirection, type Direction } from './input';

export class DpadGesture {
  private pointerId: number | null = null;
  private origin: { x: number; y: number } | null = null;
  private pressedDir: Direction | null = null;
  private swipedDir: Direction | null = null;

  start(event: PointerEvent): void {
    this.pointerId = event.pointerId;
    this.origin = { x: event.clientX, y: event.clientY };
    this.swipedDir = null;
    const button =
      event.target instanceof HTMLElement ? event.target.closest<HTMLElement>('[data-dir]') : null;
    const rawDir = button?.dataset['dir'];
    this.pressedDir = isDirection(rawDir) ? rawDir : null;
    const target = event.currentTarget;
    if (target instanceof HTMLElement && typeof target.setPointerCapture === 'function') {
      target.setPointerCapture(event.pointerId);
    }
  }

  /** Returns a direction when the swipe starts or turns; null while it keeps going the same way. */
  move(event: PointerEvent): Direction | null {
    if (this.pointerId !== event.pointerId || !this.origin) {
      return null;
    }
    const dir = swipeDirection(event.clientX - this.origin.x, event.clientY - this.origin.y);
    if (!dir) {
      return null;
    }
    this.origin = { x: event.clientX, y: event.clientY };
    if (dir === this.swipedDir) {
      return null;
    }
    this.swipedDir = dir;
    return dir;
  }

  /** A tap (pointerup without a swipe) on a direction button reports that direction. */
  end(event: PointerEvent, playing: boolean): { active: boolean; tappedDir: Direction | null } {
    if (this.pointerId !== event.pointerId) {
      return { active: false, tappedDir: null };
    }
    const tappedDir =
      event.type === 'pointerup' && !this.swipedDir && playing ? this.pressedDir : null;
    this.pointerId = null;
    this.origin = null;
    this.pressedDir = null;
    this.swipedDir = null;
    return { active: true, tappedDir };
  }
}
