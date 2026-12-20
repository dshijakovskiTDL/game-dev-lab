import {
  afterNextRender,
  Component,
  ElementRef,
  input,
  viewChild,
  type OnDestroy,
} from '@angular/core';
import type { MinigameId } from '../run/run';

@Component({
  selector: 'app-placeholder-minigame',
  template: `<canvas #canvas class="play-canvas" aria-hidden="true"></canvas>`,
  styles: `
    :host {
      display: block;
      inline-size: 100%;
      block-size: 100%;
    }
    canvas {
      display: block;
      inline-size: 100%;
      block-size: 100%;
    }
  `,
})
export class PlaceholderMinigame implements OnDestroy {
  readonly minigame = input.required<MinigameId>();
  readonly frozen = input(true);
  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private frame = 0;
  private running = false;
  private observer: ResizeObserver | null = null;

  constructor() {
    afterNextRender(() => {
      this.resize();
      this.draw();
      if (typeof ResizeObserver !== 'undefined') {
        this.observer = new ResizeObserver(() => {
          this.resize();
          this.draw();
        });
        this.observer.observe(this.canvas().nativeElement);
      }
    });
  }

  start(): void {
    this.running = true;
    this.loop();
  }

  pause(): void {
    this.running = false;
    cancelAnimationFrame(this.frame);
  }

  resume(): void {
    this.start();
  }

  restart(): void {
    this.pause();
    this.draw();
  }

  ngOnDestroy(): void {
    this.pause();
    this.observer?.disconnect();
  }

  private loop = (): void => {
    if (!this.running || this.frozen()) {
      this.draw();
      return;
    }
    this.draw();
    this.frame = requestAnimationFrame(this.loop);
  };

  private resize(): void {
    const canvas = this.canvas().nativeElement;
    const ratio = window.devicePixelRatio || 1;
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    canvas.width = Math.max(1, Math.floor(width * ratio));
    canvas.height = Math.max(1, Math.floor(height * ratio));
  }

  private draw(): void {
    const canvas = this.canvas().nativeElement;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      return;
    }
    const ratio = window.devicePixelRatio || 1;
    ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
    const width = canvas.clientWidth;
    const height = canvas.clientHeight;
    ctx.clearRect(0, 0, width, height);
    ctx.fillStyle = getComputedStyle(canvas).getPropertyValue('--scene-fg') || '#ff8a90';
    if (this.minigame() === 'snake') {
      const size = Math.min(width, height) / 16;
      for (let i = 0; i < 5; i += 1) {
        ctx.fillRect(width * 0.3 + i * size, height * 0.5, size - 2, size - 2);
      }
    } else if (this.minigame() === 'flappy') {
      ctx.beginPath();
      ctx.ellipse(width * 0.28, height * 0.5, 22, 16, 0, 0, Math.PI * 2);
      ctx.fill();
    } else {
      ctx.strokeStyle = ctx.fillStyle;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.arc(width * 0.5, height * 0.5, Math.min(width, height) * 0.22, 0, Math.PI * 2);
      ctx.stroke();
    }
  }
}
