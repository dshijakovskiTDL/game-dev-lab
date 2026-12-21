import {
  Component,
  computed,
  effect,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { CIRCLE_INVALID } from '../../copy/copy';
import { Minigame } from '../minigame';
import { MinigameRuntime } from '../minigame-runtime';
import { pickMissLine, scoreStroke, type Point } from './circle';
import { createStroke, reduceStroke, type StrokeState } from './circle-stroke';

@Component({
  selector: 'app-circle-minigame',
  providers: [{ provide: Minigame, useExisting: CircleMinigame }],
  template: `
    <canvas
      #canvas
      class="play-canvas circle-canvas"
      role="img"
      [attr.aria-label]="ariaLabel()"
      (pointerdown)="onPointerDown($event)"
      (pointermove)="onPointerMove($event)"
      (pointerup)="onPointerEnd($event)"
      (pointercancel)="onPointerEnd($event)"
    ></canvas>
    <div class="circle-hud" [hidden]="!hudText()">
      <span class="circle-hud-draw">{{ hudText() }}</span>
    </div>
    <p class="visually-hidden" aria-live="polite" aria-atomic="true">{{ liveAnnouncement() }}</p>
  `,
  styles: `
    :host {
      position: absolute;
      inset: 0;
      display: block;
    }
    canvas {
      display: block;
      inline-size: 100%;
      block-size: 100%;
      background: transparent;
      touch-action: none;
      cursor: crosshair;
    }
  `,
})
export class CircleMinigame extends Minigame {
  readonly frozen = input(true);
  readonly lastAccuracy = input<number | null>(null);
  readonly bestAccuracy = input(0);
  readonly invalidLine = input('');
  readonly missLine = input('');

  readonly celebratingChange = output<boolean>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private readonly stroke = signal<StrokeState>(createStroke());
  readonly liveAnnouncement = signal('');

  readonly hudText = computed(() => {
    if (this.stroke().kind === 'drawing' || this.invalidLine()) {
      return '';
    }
    const last = this.lastAccuracy();
    if (last !== null) {
      return `${String(last)}%  ·  best ${String(this.bestAccuracy())}%`;
    }
    if (!this.frozen()) {
      return 'Draw on the screen';
    }
    return '';
  });

  readonly ariaLabel = computed(() => {
    const invalid = this.invalidLine();
    if (invalid) {
      return `Circle Drawer play area. ${invalid}`;
    }
    const last = this.lastAccuracy();
    if (last === null) {
      return 'Circle Drawer play area. Draw a circle around the center point.';
    }
    return `Circle Drawer attempt at ${String(last)}% accuracy. Best ${String(this.bestAccuracy())}%.`;
  });

  private cssW = 320;
  private cssH = 320;
  private readonly runtime = new MinigameRuntime({
    canvas: () => this.canvas().nativeElement,
    frozen: () => this.frozen(),
    draw: () => {
      this.draw();
    },
    resized: (_host, size) => {
      this.cssW = size.width;
      this.cssH = size.height;
      this.draw();
    },
    celebratingChange: (celebrating) => {
      this.celebratingChange.emit(celebrating);
    },
  });

  constructor() {
    super();
    effect(() => {
      if (this.frozen() && this.stroke().kind === 'drawing') {
        this.stroke.set(reduceStroke(this.stroke(), { type: 'cancel' }).state);
        this.draw();
      }
    });
  }

  override handle(): void {
    // Circle Drawer reads pointer gestures directly on its canvas.
  }

  onPointerDown(event: PointerEvent): void {
    if (
      event.button !== 0 ||
      this.frozen() ||
      this.runtime.celebrating ||
      this.stroke().kind === 'drawing'
    ) {
      return;
    }
    event.preventDefault();
    const canvas = this.canvas().nativeElement;
    if (typeof canvas.setPointerCapture === 'function') {
      try {
        canvas.setPointerCapture(event.pointerId);
      } catch {
        // Ignore capture failures for synthetic pointer events in tests.
      }
    }
    const next = reduceStroke(this.stroke(), {
      type: 'down',
      pointerId: event.pointerId,
      point: this.canvasPoint(event, canvas),
    });
    this.stroke.set(next.state);
    this.event.emit({ type: 'strokeStart' });
    this.draw();
  }

  onPointerMove(event: PointerEvent): void {
    const prev = this.stroke();
    const next = reduceStroke(prev, {
      type: 'move',
      pointerId: event.pointerId,
      point: this.canvasPoint(event, this.canvas().nativeElement),
    });
    if (next.state === prev) {
      return;
    }
    this.stroke.set(next.state);
    this.draw();
  }

  onPointerEnd(event: PointerEvent): void {
    const prev = this.stroke();
    const next = reduceStroke(prev, { type: 'up', pointerId: event.pointerId });
    if (next.state === prev) {
      return;
    }
    this.stroke.set(next.state);
    if (!next.completed) {
      this.draw();
      return;
    }
    this.scoreCompleted(next.completed);
  }

  private scoreCompleted(points: readonly Point[]): void {
    const center: Point = { x: this.cssW / 2, y: this.cssH / 2 };
    const result = scoreStroke(points, center, Math.min(this.cssW, this.cssH));
    if (!result.valid) {
      const line = CIRCLE_INVALID[result.reason];
      this.liveAnnouncement.set(line);
      this.event.emit({ type: 'invalidStroke', invalidLine: line });
      this.draw();
      return;
    }
    this.liveAnnouncement.set(`${String(result.accuracy)}% accuracy`);
    this.draw();

    if (result.accuracy >= 100) {
      this.runtime.celebrate(() => {
        this.event.emit({ type: 'attempt', accuracy: 100, missLine: '' });
      });
      return;
    }
    const missLine = pickMissLine(result.accuracy, Math.random, this.missLine());
    this.event.emit({ type: 'attempt', accuracy: result.accuracy, missLine });
  }

  private canvasPoint(event: PointerEvent, canvas: HTMLCanvasElement): Point {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  private draw(): void {
    const ctx = this.runtime.beginDraw();
    if (!ctx) {
      return;
    }

    const cx = this.cssW / 2;
    const cy = this.cssH / 2;
    const minSide = Math.min(this.cssW, this.cssH);
    const fg = this.runtime.color('--scene-fg', '#ff8a90');
    const accent = this.runtime.color('--scene-accent', '#ffe14a');

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(4, minSide * 0.018), 0, Math.PI * 2);
    ctx.fill();

    const points = this.stroke().points;
    const first = points[0];
    if (first && points.length > 0) {
      ctx.lineWidth = Math.max(5, minSide * 0.02);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = fg;
      ctx.beginPath();
      ctx.moveTo(first.x, first.y);
      for (let i = 1; i < points.length; i += 1) {
        const pt = points[i];
        if (pt) {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();
    }
  }
}
