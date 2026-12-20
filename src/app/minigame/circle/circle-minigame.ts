import { DOCUMENT } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  viewChild,
  type OnDestroy,
} from '@angular/core';
import { CIRCLE_INVALID } from '../../copy/copy';
import { pickMissLine, scoreStroke, type Point } from './circle';

@Component({
  selector: 'app-circle-minigame',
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
export class CircleMinigame implements OnDestroy {
  private readonly document = inject(DOCUMENT);
  readonly frozen = input(true);
  readonly theme = input('cherry');

  readonly attempt = output<{ accuracy: number; missLine: string }>();
  readonly invalidStroke = output<string>();
  readonly strokeStart = output();
  readonly celebratingChange = output<boolean>();

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');

  private readonly drawing = signal(false);
  private readonly lastAccuracy = signal<number | null>(null);
  private readonly bestAccuracy = signal(0);
  private readonly invalidLine = signal('');
  readonly liveAnnouncement = signal('');

  readonly hudText = computed(() => {
    if (this.drawing() || this.invalidLine()) {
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
  private points: Point[] = [];
  private activePointerId: number | null = null;
  private lastMissLine = '';
  private celebrating = false;
  private celebrateTimer = 0;
  private observer: ResizeObserver | null = null;
  private ready = false;

  constructor() {
    afterNextRender(() => {
      this.ready = true;
      this.resize();
      if (typeof ResizeObserver !== 'undefined') {
        const host = this.canvas().nativeElement.parentElement;
        if (host) {
          this.observer = new ResizeObserver(() => {
            this.resize();
          });
          this.observer.observe(host);
        }
      }
    });

    effect(() => {
      this.theme();
      if (this.ready) {
        this.draw();
      }
    });

    effect(() => {
      if (this.frozen() && this.drawing()) {
        this.cancelStroke();
      }
    });
  }

  restart(): void {
    this.clearCelebration();
    this.cancelStroke();
    this.points = [];
    this.lastAccuracy.set(null);
    this.bestAccuracy.set(0);
    this.invalidLine.set('');
    this.lastMissLine = '';
    this.liveAnnouncement.set('');
    this.draw();
  }

  ngOnDestroy(): void {
    this.clearCelebration();
    this.observer?.disconnect();
    this.observer = null;
  }

  onPointerDown(event: PointerEvent): void {
    if (event.button !== 0 || this.frozen() || this.celebrating || this.drawing()) {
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
    this.activePointerId = event.pointerId;
    this.drawing.set(true);
    this.invalidLine.set('');
    this.points = [this.canvasPoint(event, canvas)];
    this.strokeStart.emit();
    this.draw();
  }

  onPointerMove(event: PointerEvent): void {
    if (!this.drawing() || event.pointerId !== this.activePointerId) {
      return;
    }
    const point = this.canvasPoint(event, this.canvas().nativeElement);
    const last = this.points[this.points.length - 1];
    if (last && Math.hypot(point.x - last.x, point.y - last.y) < 0.6) {
      return;
    }
    this.points.push(point);
    this.draw();
  }

  onPointerEnd(event: PointerEvent): void {
    if (!this.drawing() || event.pointerId !== this.activePointerId) {
      return;
    }
    this.finishStroke();
  }

  private cancelStroke(): void {
    this.activePointerId = null;
    this.drawing.set(false);
    this.points = [];
    this.draw();
  }

  private finishStroke(): void {
    this.activePointerId = null;
    this.drawing.set(false);
    const points = this.points;
    if (points.length < 2) {
      this.points = [];
      this.draw();
      return;
    }
    const center: Point = { x: this.cssW / 2, y: this.cssH / 2 };
    const result = scoreStroke(points, center, Math.min(this.cssW, this.cssH));
    if (!result.valid) {
      const line = CIRCLE_INVALID[result.reason];
      this.invalidLine.set(line);
      this.liveAnnouncement.set(line);
      this.invalidStroke.emit(line);
      this.draw();
      return;
    }
    this.invalidLine.set('');
    this.lastAccuracy.set(result.accuracy);
    this.bestAccuracy.set(Math.max(this.bestAccuracy(), result.accuracy));
    this.liveAnnouncement.set(`${String(result.accuracy)}% accuracy`);
    this.draw();

    if (result.accuracy >= 100) {
      this.celebrateWin();
      return;
    }
    const missLine = pickMissLine(result.accuracy, Math.random, this.lastMissLine);
    this.lastMissLine = missLine;
    this.attempt.emit({ accuracy: result.accuracy, missLine });
  }

  private celebrateWin(): void {
    this.celebrating = true;
    this.celebratingChange.emit(true);
    const view = this.document.defaultView;
    const hold = this.reducedMotion() ? 200 : 700;
    this.celebrateTimer =
      view?.setTimeout(() => {
        this.celebrating = false;
        this.celebrateTimer = 0;
        this.celebratingChange.emit(false);
        this.attempt.emit({ accuracy: 100, missLine: '' });
      }, hold) ?? 0;
  }

  private clearCelebration(): void {
    const view = this.document.defaultView;
    if (view && this.celebrateTimer !== 0) {
      view.clearTimeout(this.celebrateTimer);
    }
    this.celebrateTimer = 0;
    if (this.celebrating) {
      this.celebrating = false;
      this.celebratingChange.emit(false);
    }
  }

  private reducedMotion(): boolean {
    const view = this.document.defaultView;
    return view?.matchMedia('(prefers-reduced-motion: reduce)').matches ?? false;
  }

  private canvasPoint(event: PointerEvent, canvas: HTMLCanvasElement): Point {
    const rect = canvas.getBoundingClientRect();
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  }

  private resize(): void {
    const view = this.document.defaultView;
    const canvas = this.canvas().nativeElement;
    const host = canvas.parentElement;
    if (!view || !host) {
      return;
    }
    const cssW = Math.max(1, host.clientWidth);
    const cssH = Math.max(1, host.clientHeight);
    const dpr = view.devicePixelRatio || 1;
    const width = Math.max(1, Math.round(cssW * dpr));
    const height = Math.max(1, Math.round(cssH * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    this.cssW = cssW;
    this.cssH = cssH;
    this.draw();
  }

  private cssColor(name: string, fallback: string): string {
    const view = this.document.defaultView;
    if (!view) {
      return fallback;
    }
    const value = view.getComputedStyle(this.canvas().nativeElement).getPropertyValue(name).trim();
    return value || fallback;
  }

  private draw(): void {
    const view = this.document.defaultView;
    const canvas = this.canvas().nativeElement;
    if (!view) {
      return;
    }
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    const dpr = view.devicePixelRatio || 1;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.clearRect(0, 0, this.cssW, this.cssH);

    const cx = this.cssW / 2;
    const cy = this.cssH / 2;
    const minSide = Math.min(this.cssW, this.cssH);
    const fg = this.cssColor('--scene-fg', '#ff8a90');
    const accent = this.cssColor('--scene-accent', '#ffe14a');

    ctx.fillStyle = accent;
    ctx.beginPath();
    ctx.arc(cx, cy, Math.max(4, minSide * 0.018), 0, Math.PI * 2);
    ctx.fill();

    const first = this.points[0];
    if (first && this.points.length > 0) {
      ctx.lineWidth = Math.max(5, minSide * 0.02);
      ctx.lineJoin = 'round';
      ctx.lineCap = 'round';
      ctx.strokeStyle = fg;
      ctx.beginPath();
      ctx.moveTo(first.x, first.y);
      for (let i = 1; i < this.points.length; i += 1) {
        const pt = this.points[i];
        if (pt) {
          ctx.lineTo(pt.x, pt.y);
        }
      }
      ctx.stroke();
    }
  }
}
