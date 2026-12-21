import {
  afterNextRender,
  Component,
  computed,
  ElementRef,
  input,
  output,
  signal,
  viewChild,
} from '@angular/core';
import { FLAPPY_LOSS } from '../../copy/copy';
import type { LayoutKind } from '../../layout/layout';
import { Minigame, type MinigameInput } from '../minigame';
import { MinigameRuntime, type CanvasSize, type FrameResult } from '../minigame-runtime';
import {
  createFlappyState,
  flapFlappy,
  FLAPPY_GOAL,
  flappyProgress,
  flappyWingsUp,
  POTATO_SPRITE,
  stepFlappy,
  type FlappyState,
} from './flappy';

@Component({
  selector: 'app-flappy-minigame',
  providers: [{ provide: Minigame, useExisting: FlappyMinigame }],
  template: `
    <canvas
      #canvas
      class="play-canvas flappy-canvas"
      role="img"
      aria-label="Flappy Potato, 0 of 5 pipes"
    ></canvas>
    <p class="flappy-wait" [hidden]="!showWaitPrompt()">{{ waitPrompt() }}</p>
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
      image-rendering: pixelated;
      touch-action: manipulation;
    }
  `,
})
export class FlappyMinigame extends Minigame {
  readonly layout = input.required<LayoutKind>();
  readonly frozen = input(true);

  readonly celebratingChange = output<boolean>();

  private readonly waiting = signal(true);
  readonly showWaitPrompt = computed(() => this.waiting() && !this.frozen());
  readonly waitPrompt = computed(() =>
    this.layout() === 'small' ? 'Press ANYWHERE to jump' : 'Press SPACE to jump',
  );

  private readonly canvas = viewChild.required<ElementRef<HTMLCanvasElement>>('canvas');
  private state: FlappyState | null = null;
  private sprites: { down: HTMLImageElement | null; up: HTMLImageElement | null } = {
    down: null,
    up: null,
  };
  private readonly runtime = new MinigameRuntime({
    canvas: () => this.canvas().nativeElement,
    frozen: () => this.frozen(),
    step: (dt) => this.step(dt),
    draw: () => {
      this.draw();
    },
    resized: (_host, size) => {
      this.resized(size);
    },
    celebratingChange: (celebrating) => {
      this.celebratingChange.emit(celebrating);
    },
  });

  constructor() {
    super();
    afterNextRender(() => {
      this.loadSprite('potato-wings-down.png', 'down');
      this.loadSprite('potato-wings-up.png', 'up');
    });
  }

  override handle(input: MinigameInput): void {
    if (input.kind === 'action' || input.kind === 'tap') {
      this.flap();
    }
  }

  flap(): void {
    if (!this.state || !this.runtime.live) {
      return;
    }
    flapFlappy(this.state, this.runtime.reducedMotion);
    this.waiting.set(false);
    this.draw();
  }

  private loadSprite(src: string, key: 'down' | 'up'): void {
    const view = this.canvas().nativeElement.ownerDocument.defaultView;
    if (!view || typeof view.Image !== 'function') {
      return;
    }
    const img = new view.Image();
    img.decoding = 'async';
    img.src = src;
    img.addEventListener('load', () => {
      this.sprites[key] = img;
      this.draw();
    });
  }

  private resized({ width, height }: CanvasSize): void {
    if (!this.state) {
      this.state = createFlappyState(width, height);
      this.waiting.set(true);
      this.event.emit({ type: 'progress', value: 0 });
    } else if (
      Math.abs(this.state.metrics.cssW - width) > 1 ||
      Math.abs(this.state.metrics.cssH - height) > 1
    ) {
      const pipes = this.state.pipes;
      this.state = createFlappyState(width, height);
      this.state.pipes = pipes;
      this.waiting.set(true);
    }
    this.draw();
  }

  private step(dt: number): FrameResult {
    if (!this.state) {
      return 'stop';
    }
    const result = stepFlappy(this.state, dt, this.runtime.reducedMotion);
    if (result.kind === 'loss') {
      const lossLine = FLAPPY_LOSS[result.reason];
      this.runtime.holdLoss(
        () => {
          this.draw();
        },
        () => {
          this.event.emit({ type: 'lost', lossLine });
        },
      );
      this.draw();
      return 'stop';
    }
    if (result.kind === 'passed') {
      this.event.emit({ type: 'progress', value: flappyProgress(this.state) });
    } else if (result.kind === 'won') {
      this.event.emit({ type: 'progress', value: 1 });
      this.draw();
      this.runtime.celebrate(() => {
        this.event.emit({ type: 'goal' });
      });
      return 'stop';
    }
    this.draw();
    return 'continue';
  }

  private drawPipeSegment(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    fill: string,
    ink: string,
  ): void {
    if (h <= 0 || w <= 0) {
      return;
    }
    ctx.fillStyle = fill;
    ctx.fillRect(x, y, w, h);

    // Retro cylindrical pixel shading: left specular highlights + right shadow bands
    ctx.fillStyle = 'rgb(255 255 255 / 0.28)';
    ctx.fillRect(x + Math.round(w * 0.12), y, Math.max(3, Math.round(w * 0.16)), h);
    ctx.fillStyle = 'rgb(255 255 255 / 0.14)';
    ctx.fillRect(x + Math.round(w * 0.34), y, Math.max(2, Math.round(w * 0.06)), h);

    ctx.fillStyle = 'rgb(0 0 0 / 0.14)';
    ctx.fillRect(x + Math.round(w * 0.68), y, Math.max(3, Math.round(w * 0.12)), h);
    ctx.fillStyle = 'rgb(0 0 0 / 0.26)';
    ctx.fillRect(x + Math.round(w * 0.8), y, w - Math.round(w * 0.8), h);

    ctx.strokeStyle = ink;
    ctx.lineWidth = 2;
    ctx.strokeRect(x + 1, y + 1, Math.max(0, w - 2), Math.max(0, h - 2));
  }

  private draw(): void {
    if (!this.state) {
      return;
    }
    const ctx = this.runtime.beginDraw();
    if (!ctx) {
      return;
    }
    ctx.imageSmoothingEnabled = false;

    const m = this.state.metrics;
    const fg = this.runtime.color('--scene-fg', '#ff8a90');
    const grass = this.runtime.color('--flappy-grass', fg);
    const grassInk = this.runtime.color('--flappy-grass-ink', '#2a0610');

    for (const pipe of this.state.pipesOnScreen) {
      const topH = pipe.gapY - m.gap / 2;
      const botY = pipe.gapY + m.gap / 2;
      const lipX = pipe.x - m.pipeLipOut;
      const lipW = m.pipeW + m.pipeLipOut * 2;
      this.drawPipeSegment(ctx, pipe.x, 0, m.pipeW, topH, fg, grassInk);
      this.drawPipeSegment(ctx, pipe.x, botY, m.pipeW, m.playH - botY, fg, grassInk);
      ctx.fillStyle = 'rgb(0 0 0 / 0.22)';
      ctx.fillRect(pipe.x + 2, topH - m.pipeLipH - 4, m.pipeW - 4, 4);
      ctx.fillRect(pipe.x + 2, botY + m.pipeLipH, m.pipeW - 4, 4);
      this.drawPipeSegment(ctx, lipX, topH - m.pipeLipH, lipW, m.pipeLipH, fg, grassInk);
      this.drawPipeSegment(ctx, lipX, botY, lipW, m.pipeLipH, fg, grassInk);
    }

    ctx.fillStyle = grass;
    ctx.fillRect(0, m.playH, m.cssW, m.groundH);
    ctx.fillStyle = grassInk;
    ctx.fillRect(0, m.playH, m.cssW, 3);

    const reduced = this.runtime.reducedMotion;
    const rot = reduced ? 0 : this.state.rot;
    const wingsUp = flappyWingsUp(this.state, reduced);
    const img = this.sprites[wingsUp ? 'up' : 'down'] ?? this.sprites.down ?? this.sprites.up;
    if (img && this.runtime.pieceShown) {
      ctx.save();
      ctx.translate(m.potatoX, this.state.y);
      ctx.rotate(rot);
      ctx.imageSmoothingEnabled = false;
      ctx.drawImage(
        img,
        -POTATO_SPRITE.pivotX * m.pixel,
        -POTATO_SPRITE.pivotY * m.pixel,
        POTATO_SPRITE.w * m.pixel,
        POTATO_SPRITE.h * m.pixel,
      );
      ctx.restore();
    }

    this.canvas().nativeElement.setAttribute(
      'aria-label',
      `Flappy Potato, ${String(this.state.pipes)} of ${String(FLAPPY_GOAL)} pipes`,
    );
  }
}
