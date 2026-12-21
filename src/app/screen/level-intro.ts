import { NgOptimizedImage } from '@angular/common';
import { Component, computed, ElementRef, inject, viewChild } from '@angular/core';
import { LEVEL_GOALS } from '../copy/copy';
import { LayoutStore } from '../layout/layout-store';
import { RunStore } from '../run/run-store';

@Component({
  selector: 'app-level-intro',
  imports: [NgOptimizedImage],
  styles: ':host { display: contents; }',
  template: `
    <div class="story-copy">
      <h1 tabindex="-1" #heading>{{ run.minigameName() }}</h1>
      <p>{{ goal() }}</p>
      <p class="count">{{ run.introCount() }}</p>
      @if (run.minigame() === 'snake' && layout() === 'cabinet') {
        <p class="hint">
          <span class="hint-text">Use</span>
          <img ngSrc="arrow-keys-pixelated.svg" alt="Arrow keys" width="140" height="92" />
          <span class="hint-text">or</span>
          <img ngSrc="wasd-keys-pixelated.svg" alt="WASD keys" width="140" height="92" />
          <span class="hint-text">to move</span>
        </p>
      } @else if (run.minigame() === 'snake') {
        <p class="hint">
          <span class="hint-text">Use</span>
          <img ngSrc="circular-dpad-pixelated.svg" alt="D-pad" width="104" height="104" />
          <span class="hint-text">to move</span>
        </p>
      } @else if (run.minigame() === 'flappy') {
        <p class="hint">
          <span class="hint-text">{{
            layout() === 'small' ? 'Press ANYWHERE to jump' : 'Press SPACE to jump'
          }}</span>
        </p>
      } @else {
        <p class="hint"><span class="hint-text">Draw on the screen</span></p>
      }
    </div>
  `,
})
export class LevelIntro {
  readonly run = inject(RunStore);
  readonly layout = inject(LayoutStore).layout;
  readonly goal = computed(() => LEVEL_GOALS[this.run.minigame()]);
  readonly heading = viewChild<ElementRef<HTMLElement>>('heading');
}
